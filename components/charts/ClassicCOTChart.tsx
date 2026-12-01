import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";
import type { CotRow } from "../../lib/types";
import { CHART_COLORS, CHART_TOOLTIP_STYLE, CHART_AXIS_LABEL } from "../../lib/chartTheme";

const fmt = (v: number) => {
  const a = Math.abs(v), s = v < 0 ? "-" : "";
  return a >= 1e6 ? `${s}${(a / 1e6).toFixed(1)}M` : a >= 1e3 ? `${s}${(a / 1e3).toFixed(0)}K` : String(v);
};

/** Formats YYYYMMDD string to YYYY-MM-DD */
function formatDate(raw: string): string {
  if (!raw) return raw;
  if (raw.length === 8 && !raw.includes("-")) {
    return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
  }
  return raw;
}

const COLORS = {
  commercial:    CHART_COLORS.commercial,
  nonCommercial: CHART_COLORS.mMoney.net,
  nonReportable: CHART_COLORS.nonRept.net,
  zero:          CHART_COLORS.zero,
};

/**
 * Classic 3-way COT breakdown as line series:
 * - Commercial Net  = (prod_merc long - prod_merc short) + (swap long - swap short)
 * - Non-Commercial Net = (m_money long - m_money short) + (other_rept long - other_rept short)
 * - Non-Reportable Net = nonrept long - nonrept short
 */
export default function ClassicCOTChart({ data }: { data: CotRow[] }) {
  const option = useMemo(() => {
    const dates: string[] = [];
    const commercialNet: (number | null)[] = [];
    const nonCommercialNet: (number | null)[] = [];
    const nonReportableNet: (number | null)[] = [];

    for (const r of data) {
      dates.push(formatDate(r.as_of_date_in_form_yyyymmdd));

      // Commercial Net = Prod/Merc net + Swap net
      const pmNet =
        r.prod_merc_positions_long_all != null && r.prod_merc_positions_short_all != null
          ? r.prod_merc_positions_long_all - r.prod_merc_positions_short_all
          : null;
      const swapNet =
        r.swap_positions_long_all != null && r.swap_positions_short_all != null
          ? r.swap_positions_long_all - r.swap_positions_short_all
          : null;
      commercialNet.push(pmNet != null && swapNet != null ? pmNet + swapNet : null);

      // Non-Commercial Net = Managed Money net + Other Reportables net
      const mmNet =
        r.m_money_positions_long_all != null && r.m_money_positions_short_all != null
          ? r.m_money_positions_long_all - r.m_money_positions_short_all
          : null;
      const orNet =
        r.other_rept_positions_long_all != null && r.other_rept_positions_short_all != null
          ? r.other_rept_positions_long_all - r.other_rept_positions_short_all
          : null;
      nonCommercialNet.push(mmNet != null && orNet != null ? mmNet + orNet : null);

      // Non-Reportable Net
      const nrNet =
        r.nonrept_positions_long_all != null && r.nonrept_positions_short_all != null
          ? r.nonrept_positions_long_all - r.nonrept_positions_short_all
          : null;
      nonReportableNet.push(nrNet);
    }

    const dzStart =
      data.length > 0
        ? Math.max(0, Math.round((1 - Math.min(156, data.length) / data.length) * 100))
        : 0;

    return {
      backgroundColor: "transparent",
      legend: {
        data: ["Commercial Net", "Non-Commercial Net", "Non-Reportable Net"],
        textStyle: { color: "#787b86", fontFamily: "Inter, system-ui", fontSize: 10 },
        selectedMode: true,
        top: 0,
        right: 0,
        itemWidth: 14,
        itemHeight: 8,
      },
      tooltip: {
        trigger: "axis",
        ...CHART_TOOLTIP_STYLE,
        formatter: (params: any[]) => {
          let html = `<div style="font-weight:600;margin-bottom:4px">${params[0]?.axisValue}</div>`;
          const colorMap: Record<string, string> = {
            "Commercial Net":     COLORS.commercial,
            "Non-Commercial Net": COLORS.nonCommercial,
            "Non-Reportable Net": COLORS.nonReportable,
          };
          for (const p of params) {
            if (p.value == null) continue;
            html += `<div style="display:flex;justify-content:space-between;gap:20px"><span style="color:#787b86">${p.seriesName}</span><span style="color:${colorMap[p.seriesName]};font-weight:600">${fmt(p.value)}</span></div>`;
          }
          return html;
        },
      },
      grid: { left: 60, right: 20, top: 36, bottom: 85 },
      xAxis: {
        type: "category",
        data: dates,
        axisLine: { lineStyle: { color: "#2a2e39" } },
        axisLabel: { ...CHART_AXIS_LABEL, rotate: 30, interval: "auto" },
        splitLine: { show: false },
      },
      yAxis: {
        type: "value",
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { ...CHART_AXIS_LABEL, formatter: fmt },
        splitLine: { lineStyle: { color: "#2a2e39" } },
      },
      dataZoom: [
        {
          type: "slider",
          start: dzStart,
          end: 100,
          height: 20,
          bottom: 8,
          borderColor: "#2a2e39",
          fillerColor: "rgba(41,98,255,0.12)",
          handleStyle: { color: "#2962ff", borderColor: "#2962ff" },
          textStyle: { color: "#4a5060", fontSize: 9 },
          showDetail: false,
        },
        { type: "inside", start: dzStart, end: 100 },
      ],
      series: [
        {
          name: "Commercial Net",
          type: "line",
          data: commercialNet,
          smooth: 0.3,
          symbol: "none",
          lineStyle: { color: COLORS.commercial, width: 2 },
          markLine: {
            silent: true,
            symbol: "none",
            data: [{ yAxis: 0 }],
            lineStyle: { color: COLORS.zero, type: "dashed", width: 1 },
            label: { show: false },
          },
        },
        {
          name: "Non-Commercial Net",
          type: "line",
          data: nonCommercialNet,
          smooth: 0.3,
          symbol: "none",
          lineStyle: { color: COLORS.nonCommercial, width: 2 },
        },
        {
          name: "Non-Reportable Net",
          type: "line",
          data: nonReportableNet,
          smooth: 0.3,
          symbol: "none",
          lineStyle: { color: COLORS.nonReportable, width: 2 },
        },
      ],
    };
  }, [data]);

  return (
    <ReactECharts
      option={option}
      style={{ height: "300px", width: "100%" }}
      opts={{ renderer: "canvas" }}
    />
  );
}

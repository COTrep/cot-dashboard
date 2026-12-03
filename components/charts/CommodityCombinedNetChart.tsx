import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";
import type { CotRow } from "../../lib/types";
import { formatDate } from "../../utils/format";
import { CHART_COLORS, CHART_TOOLTIP_STYLE, CHART_AXIS_LABEL } from "../../lib/chartTheme";

const fmt = (v: number) => {
  const a = Math.abs(v), s = v < 0 ? "-" : "";
  return a >= 1e6 ? `${s}${(a / 1e6).toFixed(1)}M` : a >= 1e3 ? `${s}${(a / 1e3).toFixed(0)}K` : String(v);
};

const AGG_COLORS = {
  nonCommercials: CHART_COLORS.nonCommercialsNet,
  commercials:    CHART_COLORS.commercialsNet,
};

/** 7 net lines: 5 individual actors + 2 CFTC classic aggregates (Non-Commercials, Commercials). */
export default function CommodityCombinedNetChart({ data, start }: { data: CotRow[]; start?: number }) {
  const option = useMemo(() => {
    const dates        = data.map((r) => formatDate(r.as_of_date_in_form_yyyymmdd));
    const prodMercNet  = data.map((r) =>
      r.prod_merc_positions_long_all != null && r.prod_merc_positions_short_all != null
        ? r.prod_merc_positions_long_all - r.prod_merc_positions_short_all : null);
    const swapNet      = data.map((r) =>
      r.swap_positions_long_all != null && r.swap_positions_short_all != null
        ? r.swap_positions_long_all - r.swap_positions_short_all : null);
    const mMoneyNet    = data.map((r) =>
      r.m_money_positions_long_all != null && r.m_money_positions_short_all != null
        ? r.m_money_positions_long_all - r.m_money_positions_short_all : null);
    const otherReptNet = data.map((r) =>
      r.other_rept_positions_long_all != null && r.other_rept_positions_short_all != null
        ? r.other_rept_positions_long_all - r.other_rept_positions_short_all
        : null
    );
    const nonReptNet   = data.map((r) =>
      r.nonrept_positions_long_all != null && r.nonrept_positions_short_all != null
        ? r.nonrept_positions_long_all - r.nonrept_positions_short_all
        : null
    );

    // CFTC classic aggregates
    // Non-Commercials (classic) = Managed Money + Other Reportables (disaggregated)
    // null pre-2017 when Other Reportables data is absent
    const nonCommercialsNet = data.map((r) => {
      const mm = r.m_money_positions_long_all != null && r.m_money_positions_short_all != null
        ? r.m_money_positions_long_all - r.m_money_positions_short_all : null;
      const or = r.other_rept_positions_long_all != null && r.other_rept_positions_short_all != null
        ? r.other_rept_positions_long_all - r.other_rept_positions_short_all : null;
      return mm != null && or != null ? mm + or : null;
    });
    // Commercials (classic) = Producer/Merchant + Swap Dealers (disaggregated)
    const commercialsNet = data.map((r) => {
      const pm = r.prod_merc_positions_long_all != null && r.prod_merc_positions_short_all != null
        ? r.prod_merc_positions_long_all - r.prod_merc_positions_short_all : null;
      const sw = r.swap_positions_long_all != null && r.swap_positions_short_all != null
        ? r.swap_positions_long_all - r.swap_positions_short_all : null;
      return pm != null && sw != null ? pm + sw : null;
    });

    const dzStart = start ?? (data.length > 0 ? Math.max(0, Math.round((1 - Math.min(156, data.length) / data.length) * 100)) : 0);

    return {
      backgroundColor: "transparent",
      legend: {
        data: [
          "Non-Commercials Net (MM+OtherRept)",
          "Commercials Net (PM+Swap)",
          "Producer/Merchant Net", "Swap Dealers Net", "Managed Money Net", "Other Reportables Net", "Non-Reportable Net",
        ],
        textStyle: { color: "#ffffff", fontFamily: "Inter, system-ui", fontSize: 10 },
        selectedMode: true,
        top: 0, right: 0, itemWidth: 14, itemHeight: 8,
        itemGap: 12,
      },
      tooltip: {
        trigger: "axis",
        ...CHART_TOOLTIP_STYLE,
        formatter: (params: any[]) => {
          let html = `<div style="font-weight:600;margin-bottom:4px">${params[0]?.axisValue}</div>`;
          const colorMap: Record<string, string> = {
            "Non-Commercials Net (MM+OtherRept)": AGG_COLORS.nonCommercials,
            "Commercials Net (PM+Swap)":          AGG_COLORS.commercials,
            "Producer/Merchant Net": CHART_COLORS.prodMercNet,
            "Swap Dealers Net":      CHART_COLORS.swapNet,
            "Managed Money Net":     CHART_COLORS.mMoneyNet,
            "Other Reportables Net": CHART_COLORS.otherReptNet,
            "Non-Reportable Net":    CHART_COLORS.nonReptNet,
          };
          for (const p of params) {
            if (p.value == null) continue;
            html += `<div style="display:flex;justify-content:space-between;gap:20px"><span style="color:#a0a0b0">${p.seriesName}</span><span style="color:${colorMap[p.seriesName]};font-weight:600">${fmt(p.value)}</span></div>`;
          }
          return html;
        },
      },
      grid: { left: 60, right: 20, top: 36, bottom: 85 },
      xAxis: {
        type: "category", data: dates,
        axisLine: { lineStyle: { color: "rgba(255,255,255,0.3)" } },
        axisLabel: { ...CHART_AXIS_LABEL, color: "#ffffff", rotate: 30, interval: "auto" },
        splitLine: { show: false },
      },
      yAxis: {
        type: "value", axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { ...CHART_AXIS_LABEL, color: "#ffffff", formatter: fmt },
        splitLine: { lineStyle: { color: "rgba(255,255,255,0.08)" } },
      },
      dataZoom: [
        { type: "slider", start: dzStart, end: 100, height: 20, bottom: 8, borderColor: "#2a2e39", fillerColor: "rgba(41,98,255,0.12)", handleStyle: { color: "#2962ff", borderColor: "#2962ff" }, textStyle: { color: "#ffffff", fontSize: 9 }, showDetail: false },
        { type: "inside", start: dzStart, end: 100 },
      ],
      series: [
        // — Aggregate (classic CFTC equivalent) lines — prominent with thicker width + symbol on hover
        {
          name: "Non-Commercials Net (MM+OtherRept)", type: "line", data: nonCommercialsNet, smooth: 0.3,
          symbol: "diamond", symbolSize: 6, showSymbol: false,
          lineStyle: { color: AGG_COLORS.nonCommercials, width: 3, type: "solid" },
        },
        {
          name: "Commercials Net (PM+Swap)", type: "line", data: commercialsNet, smooth: 0.3,
          symbol: "circle", symbolSize: 6, showSymbol: false,
          lineStyle: { color: AGG_COLORS.commercials, width: 3, type: "solid" },
          markLine: {
            silent: true, symbol: "none",
            data: [{ yAxis: 0 }],
            lineStyle: { color: "rgba(255,255,255,0.4)", type: "solid", width: 1 },
            label: { show: false },
          },
        },
        // — Individual actor lines —
        {
          name: "Producer/Merchant Net", type: "line", data: prodMercNet, smooth: 0.3, symbol: "none",
          lineStyle: { color: CHART_COLORS.prodMercNet, width: 2 },
        },
        { name: "Swap Dealers Net",       type: "line", data: swapNet,      smooth: 0.3, symbol: "none", lineStyle: { color: CHART_COLORS.swapNet,      width: 2,   type: "dashed" } },
        { name: "Managed Money Net",      type: "line", data: mMoneyNet,    smooth: 0.3, symbol: "none", lineStyle: { color: CHART_COLORS.mMoneyNet,    width: 2.5 } },
        { name: "Other Reportables Net",  type: "line", data: otherReptNet, smooth: 0.3, symbol: "none", lineStyle: { color: CHART_COLORS.otherReptNet, width: 2,   type: "dashed" } },
        { name: "Non-Reportable Net",     type: "line", data: nonReptNet,   smooth: 0.3, symbol: "none", lineStyle: { color: CHART_COLORS.nonReptNet,   width: 2 } },
      ],
    };
  }, [data, start]);
  return <ReactECharts option={option} style={{ height: "300px", width: "100%" }} opts={{ renderer: "canvas" }} />;
}

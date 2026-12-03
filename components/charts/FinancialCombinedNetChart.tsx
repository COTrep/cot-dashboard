import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";
import type { CotFinancialsRow } from "../../lib/types";
import { CHART_COLORS, CHART_TOOLTIP_STYLE, CHART_AXIS_LABEL } from "../../lib/chartTheme";

const fmt = (v: number) => {
  const a = Math.abs(v), s = v < 0 ? "-" : "";
  return a >= 1e6 ? `${s}${(a / 1e6).toFixed(1)}M` : a >= 1e3 ? `${s}${(a / 1e3).toFixed(0)}K` : String(v);
};

const COLORS = {
  dealer:    CHART_COLORS.swapNet,
  assetMgr:  CHART_COLORS.prodMercNet,
  levMoney:  CHART_COLORS.mMoneyNet,
  otherRept: CHART_COLORS.otherReptNet,
  nonrept:   CHART_COLORS.nonReptNet,
};

const SERIES_NAMES = ["Dealer Net", "Asset Manager Net", "Leveraged Funds Net", "Other Reportables Net", "Nonreportable Net"] as const;
const COLOR_MAP: Record<string, string> = {
  "Dealer Net": COLORS.dealer,
  "Asset Manager Net": COLORS.assetMgr,
  "Leveraged Funds Net": COLORS.levMoney,
  "Other Reportables Net": COLORS.otherRept,
  "Nonreportable Net": COLORS.nonrept,
};

/** 5 net lines: Dealer, Asset Manager, Leveraged Funds, Other Reportables, Nonreportable. All visible by default, legend toggleable. */
export default function FinancialCombinedNetChart({ data, start }: { data: CotFinancialsRow[]; start?: number }) {
  const option = useMemo(() => {
    const dates        = data.map((r) => r.as_of_date_in_form_yyyymmdd);
    const dealerNet    = data.map((r) =>
      r.dealer_positions_long_all != null && r.dealer_positions_short_all != null
        ? r.dealer_positions_long_all - r.dealer_positions_short_all : null);
    const assetMgrNet  = data.map((r) =>
      r.asset_mgr_positions_long_all != null && r.asset_mgr_positions_short_all != null
        ? r.asset_mgr_positions_long_all - r.asset_mgr_positions_short_all : null);
    const levMoneyNet  = data.map((r) =>
      r.lev_money_positions_long_all != null && r.lev_money_positions_short_all != null
        ? r.lev_money_positions_long_all - r.lev_money_positions_short_all : null);
    const otherReptNet = data.map((r) =>
      r.other_rept_positions_long_all != null && r.other_rept_positions_short_all != null
        ? r.other_rept_positions_long_all - r.other_rept_positions_short_all : null);
    const nonreptNet   = data.map((r) =>
      r.nonrept_positions_long_all != null && r.nonrept_positions_short_all != null
        ? r.nonrept_positions_long_all - r.nonrept_positions_short_all : null);
    const dzStart = start ?? (data.length > 0 ? Math.max(0, Math.round((1 - Math.min(156, data.length) / data.length) * 100)) : 0);

    return {
      backgroundColor: "transparent",
      legend: {
        data: [...SERIES_NAMES],
        selectedMode: true,
        textStyle: { color: "#787b86", fontFamily: "Inter, system-ui", fontSize: 10 },
        top: 0, right: 0, itemWidth: 14, itemHeight: 8,
      },
      tooltip: {
        trigger: "axis",
        ...CHART_TOOLTIP_STYLE,
        formatter: (params: any[]) => {
          let html = `<div style="font-weight:600;margin-bottom:4px">${params[0]?.axisValue}</div>`;
          for (const p of params) {
            if (p.value == null) continue;
            html += `<div style="display:flex;justify-content:space-between;gap:20px"><span style="color:#787b86">${p.seriesName}</span><span style="color:${COLOR_MAP[p.seriesName]};font-weight:600">${fmt(p.value)}</span></div>`;
          }
          return html;
        },
      },
      grid: { left: 60, right: 20, top: 36, bottom: 85 },
      xAxis: {
        type: "category", data: dates,
        axisLine: { lineStyle: { color: "#2a2e39" } },
        axisLabel: { ...CHART_AXIS_LABEL, rotate: 30, interval: "auto" },
        splitLine: { show: false },
      },
      yAxis: {
        type: "value", axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { ...CHART_AXIS_LABEL, formatter: fmt },
        splitLine: { lineStyle: { color: "#2a2e39" } },
      },
      dataZoom: [
        { type: "slider", start: dzStart, end: 100, height: 20, bottom: 8, borderColor: "#2a2e39", fillerColor: "rgba(41,98,255,0.12)", handleStyle: { color: "#2962ff", borderColor: "#2962ff" }, textStyle: { color: "#4a5060", fontSize: 9 }, showDetail: false },
        { type: "inside", start: dzStart, end: 100 },
      ],
      series: [
        {
          name: "Dealer Net", type: "line", data: dealerNet, smooth: 0.3, symbol: "none",
          lineStyle: { color: COLORS.dealer, width: 2 },
          markLine: {
            silent: true, symbol: "none",
            data: [{ yAxis: 0 }],
            lineStyle: { color: "#2a2e39", type: "dashed", width: 1 },
            label: { show: false },
          },
        },
        { name: "Asset Manager Net",    type: "line", data: assetMgrNet,  smooth: 0.3, symbol: "none", lineStyle: { color: COLORS.assetMgr,  width: 2 } },
        { name: "Leveraged Funds Net",  type: "line", data: levMoneyNet,  smooth: 0.3, symbol: "none", lineStyle: { color: COLORS.levMoney,  width: 2 } },
        { name: "Other Reportables Net",type: "line", data: otherReptNet, smooth: 0.3, symbol: "none", lineStyle: { color: COLORS.otherRept, width: 2 } },
        { name: "Nonreportable Net",    type: "line", data: nonreptNet,   smooth: 0.3, symbol: "none", lineStyle: { color: COLORS.nonrept,   width: 2 } },
      ],
    };
  }, [data, start]);
  return <ReactECharts option={option} style={{ height: "320px", width: "100%" }} opts={{ renderer: "canvas" }} />;
}

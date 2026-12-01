export const CHART_COLORS = {
  long:  "#22c55e",
  short: "#ef4444",
  net:   "#2563eb",
  prodMercNet:       "#eab308",
  swapNet:           "#22c55e",
  mMoneyNet:         "#e2e8f0",
  otherReptNet:      "#f97316",
  nonReptNet:        "#ec4899",
  commercialsNet:    "#ef4444",
  nonCommercialsNet: "#2563eb",
  oi:   "#2563eb",
  zero: "#2a2e39",
} as const;

export const CHART_TOOLTIP_STYLE = {
  backgroundColor: "#1e222d",
  borderColor: "#2a2e39",
  textStyle: { color: "#d1d4dc", fontFamily: "Inter, system-ui", fontSize: 11 },
} as const;

export const CHART_AXIS_LABEL = {
  color: "#4a5060", fontFamily: "Inter, system-ui", fontSize: 10,
} as const;

export const CHART_GRID = {
  left: 60, right: 20, top: 20, bottom: 40,
  containLabel: false,
} as const;

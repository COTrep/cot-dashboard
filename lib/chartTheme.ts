export const CHART_COLORS = {
  prodMerc:  { long: "#3b82f6", short: "#3b82f680", net: "#3b82f6" },
  swap:      { long: "#60a5fa", short: "#60a5fa80", net: "#60a5fa" },
  mMoney:    { long: "#22c55e", short: "#22c55e80", net: "#22c55e" },
  otherRept: { long: "#4ade80", short: "#4ade8080", net: "#4ade80" },
  nonRept:   { long: "#ef4444", short: "#ef444480", net: "#ef4444" },
  oi:        "#94a3b8",
  zero:      "#2a2e39",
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

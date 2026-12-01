export const CHART_COLORS = {
  prodMerc:       { long: "#38bdf8", short: "#38bdf880", net: "#38bdf8" },
  swap:           { long: "#a855f7", short: "#a855f780", net: "#a855f7" },
  mMoney:         { long: "#22c55e", short: "#22c55e80", net: "#22c55e" },
  otherRept:      { long: "#eab308", short: "#eab30880", net: "#eab308" },
  nonRept:        { long: "#ef4444", short: "#ef444480", net: "#ef4444" },
  // Classic/Legacy aggregate categories
  commercial:     "#2563eb",   // Combined Prod/Merc + Swap aggregate
  nonCommercials: "#f97316",   // Combined MM + OtherRept aggregate
  oi:             "#38bdf8",
  zero:           "#2a2e39",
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

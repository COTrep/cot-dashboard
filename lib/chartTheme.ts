export const CHART_COLORS = {
  // Generic (single-actor charts): long=blue, short=red, net=teal
  long:  "#2962ff",
  short: "#ef5350",
  net:   "#26a69a",
  // Per-actor net lines (combined chart) — maximally distinct hues
  prodMercNet:       "#2962ff",   // blue
  swapNet:           "#ff6d00",   // orange
  mMoneyNet:         "#00bcd4",   // cyan
  otherReptNet:      "#e040fb",   // magenta
  nonReptNet:        "#ffeb3b",   // yellow
  commercialsNet:    "#26a69a",   // TV teal
  nonCommercialsNet: "#ef5350",   // TV red
  oi:   "#787b86",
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

/** Per-actor color sets — maximally distinct hues across all actor charts. */
export const ACTOR_COLORS = {
  prodMerc: { long: "#2962ff", short: "#ef5350", net: "#26a69a" },   // blue / TV-red / TV-teal
  swap:     { long: "#ff6d00", short: "#7c4dff", net: "#ffd600" },   // orange / violet / amber
  mMoney:   { long: "#00bcd4", short: "#f50057", net: "#40c4ff" },   // cyan / rose / sky
  otherRept:{ long: "#e040fb", short: "#ff5722", net: "#ce93d8" },   // magenta / deep-orange / lavender
  nonRept:  { long: "#c6ff00", short: "#d50000", net: "#69f0ae" },   // lime / crimson / mint
  // Financial (TFF) — same hue families, appears on a different tab
  dealer:   { long: "#ff6d00", short: "#7c4dff", net: "#ffd600" },
  assetMgr: { long: "#00bcd4", short: "#f50057", net: "#40c4ff" },
  levFunds: { long: "#e040fb", short: "#ff5722", net: "#ce93d8" },
  otherReptFin: { long: "#c6ff00", short: "#d50000", net: "#69f0ae" },
} as const;

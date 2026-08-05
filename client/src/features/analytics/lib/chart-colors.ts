// Categorical slots 1 (blue) and 2 (orange) from the validated default palette —
// see the dataviz skill's palette.md. Fixed roles: blue for task volume, orange
// for focus time, so the same measure always reads as the same color.
export const CHART_COLORS = {
  light: { blue: "#2a78d6", orange: "#eb6834" },
  dark: { blue: "#3987e5", orange: "#d95926" },
} as const

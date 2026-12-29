// [main, detail, accent] colors of the brands, for light and dark backgrounds.
export const palettes = {
  djotta: { name: "Djotta", light: ["#0A1E26", "#1C8FAD", "#4FA9BD"], dark: ["#F4F8FA", "#2FA9C6", "#8ADBEC"] },
  sarkiai: { name: "SarkiAI", light: ["#050608", "#E0355E", "#2E6BE6"], dark: ["#FFFFFF", "#FFD23F", "#2E6BE6"] },
  "sarkiai-enterprise-agent": { name: "Enterprise Agent", light: ["#1B1E24", "#8A6230", "#2E6BE6"], dark: ["#F3F1EC", "#C99557", "#6C9BFF"] },
  amana: { name: "Amana", light: ["#1F2A6B", "#0B7A5E", "#B98408"], dark: ["#F2F4FA", "#8496E8", "#D9A21B"] },
  xedu: { name: "XEdu", light: ["#330BFB", "#8339FB", "#B53FE6"], dark: ["#F1EDFF", "#9A7BFF", "#D08BFF"] },
  fada: { name: "Fada", light: ["#0B3BB0", "#4B3AFA", "#008F80"], dark: ["#EAF3FF", "#4D8DFF", "#05D3BF"] },
};
/** CSS variables of a palette, to set in `style` on a container. */
export function paletteVars(brand, theme = "light") {
  const [a, b, c] = palettes[brand][theme];
  return { color: a, "--dj-2": b, "--dj-3": c };
}

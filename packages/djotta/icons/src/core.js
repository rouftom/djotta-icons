// Dependency-free core: turns an icon into SVG markup.
// A node is [path, width (0 = fill), role, motion]. Roles: 0 main stroke, 1 detail, 2 accent.
// Motion (loaders only): a = fixed attributes, d = attributes of the animated path, m = SVG animation tags.

/** Default colors: the text color of the host app. */
export const COLORS = ["currentColor", "var(--dj-2, currentColor)", "var(--dj-3, currentColor)"];

/** Colors of the three roles, from the options passed to the icon. */
export function colors({ color = "currentColor", secondary, accent } = {}) {
  return [color, secondary ?? `var(--dj-2, ${color})`, accent ?? secondary ?? `var(--dj-3, ${color})`];
}

/** Stroke factor. When absolute, the stroke keeps the same on-screen width whatever the size. */
export function strokeScale({ strokeWidth = 2, size = 24, absoluteStrokeWidth = false } = {}) {
  const px = Number.parseFloat(size) || 24;
  return ((Number(strokeWidth) || 0) / 2) * (absoluteStrokeWidth ? 24 / px : 1);
}

export const roundTo = (n) => Math.round(n * 100) / 100;

const escapeAttr = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const attrString = (o) => Object.entries(o ?? {}).map(([n, v]) => ` ${n === "strokeDasharray" ? "stroke-dasharray" : n}="${v}"`).join("");

/** Returns the full SVG of an icon, ready to write into a page or a file. */
export function toSvg(node, options = {}) {
  const { size = 24, title, className, animated = true } = options;
  const c = colors(options).map(escapeAttr);
  const k = strokeScale(options);
  const body = node
    .map(([d, w, r, x]) => {
      const base = w ? `<path d="${d}" stroke="${c[r]}" stroke-width="${roundTo(w * k)}"` : `<path d="${d}" fill="${c[r]}" fill-rule="evenodd"`;
      if (!x) return `${base}/>`;
      const m = (animated && x.m) || [];
      return `${base}${attrString(x.a)}${animated ? attrString(x.d) : ""}>${m.map(([tag, a]) => `<${tag}${attrString(a)} repeatCount="indefinite"/>`).join("")}</path>`;
    })
    .join("");
  const label = title ? ` role="img" aria-label="${escapeAttr(title)}"` : ' aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${escapeAttr(size)}" height="${escapeAttr(size)}" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"${className ? ` class="${escapeAttr(className)}"` : ""}${label}>${body}</svg>`;
}

import { createElement, forwardRef } from "react";
import { roundTo, colors, strokeScale } from "./core.js";

const hasLabel = (p) => p.title || p["aria-label"] || p["aria-labelledby"] || p.role;

/** Draws an icon node. Every React icon is built from this. */
export function render(node, { size = 24, color, secondary, accent, strokeWidth, absoluteStrokeWidth, title, animated = true, children, ...rest }, ref) {
  const c = colors({ color, secondary, accent });
  const k = strokeScale({ size, strokeWidth, absoluteStrokeWidth });
  return createElement(
    "svg",
    {
      ref,
      xmlns: "http://www.w3.org/2000/svg",
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      ...(hasLabel({ title, ...rest }) ? { role: "img" } : { "aria-hidden": true }),
      ...rest,
    },
    title ? createElement("title", { key: "title" }, title) : null,
    ...node.map(([d, w, r, x], i) =>
      createElement(
        "path",
        { key: i, d, ...(w ? { stroke: c[r], strokeWidth: roundTo(w * k) } : { fill: c[r], fillRule: "evenodd" }), ...x?.a, ...(animated && x?.d) },
        ...((animated && x?.m) || []).map(([tag, a], j) => createElement(tag, { key: j, repeatCount: "indefinite", ...a })),
      ),
    ),
    children,
  );
}

/** Creates a React component from an icon node. */
export function createDjottaIcon(name, node) {
  const Icon = /* @__PURE__ */ forwardRef((props, ref) => render(node, props, ref));
  Icon.displayName = name;
  Icon.node = node;
  return Icon;
}

import { createElement, forwardRef } from "react";
import { render } from "./create.js";
import { Animated } from "./loader.js";
import { nodes } from "./data.js";

/** Icon picked by name. Loads the whole library: reserve it for menus driven by a server or a CMS. */
export const DjIcon = /* @__PURE__ */ forwardRef(({ name, fallback = null, ...props }, ref) =>
  !nodes[name] ? fallback : nodes[name].some((n) => n[3]) ? createElement(Animated, { ...props, node: nodes[name], ref }) : render(nodes[name], props, ref),
);
DjIcon.displayName = "DjIcon";
export const exists = (name) => Object.hasOwn(nodes, name);

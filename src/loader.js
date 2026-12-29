"use client";
import { createElement, forwardRef, useSyncExternalStore } from "react";
import { render } from "./create.js";

const QUERY = "(prefers-reduced-motion: reduce)";
const listen = (f) => { const m = globalThis.matchMedia?.(QUERY); m?.addEventListener?.("change", f); return () => m?.removeEventListener?.("change", f); };
const readMotionPreference = () => globalThis.matchMedia?.(QUERY).matches ?? false;

/** Animated icon. If the device asks for less motion, it breathes gently instead of spinning. */
export const Animated = /* @__PURE__ */ forwardRef(({ node, animated = true, ...props }, ref) => {
  const calm = useSyncExternalStore(listen, readMotionPreference, () => false);
  const breathe = animated && calm ? createElement("animate", { key: "breathe", attributeName: "opacity", values: "1;.45;1", dur: "2.4s", repeatCount: "indefinite" }) : null;
  return render(node, { ...props, animated: animated && !calm, children: breathe ? [breathe, props.children] : props.children }, ref);
});
Animated.displayName = "DjAnimated";

/** Creates a React loader from an animated node. */
export function createDjottaLoader(name, node) {
  const Icon = /* @__PURE__ */ forwardRef((props, ref) => createElement(Animated, { ...props, node, ref }));
  Icon.displayName = name;
  Icon.node = node;
  return Icon;
}

import { createElement } from "react";
import { m, useReducedMotion } from "framer-motion";
import { roundTo, colors, strokeScale } from "./core.js";

const EASE = [0.22, 1, 0.36, 1];
const EFFECTS = {
  trace: null,
  appear: { initial: { opacity: 0, scale: 0.8 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.45, ease: EASE } },
  bounce: { initial: { y: 0 }, animate: { y: [0, -3, 0] }, transition: { duration: 0.55, ease: "easeInOut" } },
  beat: { initial: { scale: 1 }, animate: { scale: [1, 1.12, 1] }, transition: { duration: 0.8, repeat: Infinity, repeatDelay: 0.6, ease: "easeInOut" } },
  spin: { initial: { rotate: 0 }, animate: { rotate: 360 }, transition: { duration: 1.4, repeat: Infinity, ease: "linear" } },
};

/**
 * Animated icon using framer-motion. Place it under <LazyMotion features={domAnimation}> or in an app that uses `motion`.
 * Respects the device "reduce motion" setting.
 */
export function DjAnimated({ icon, effect = "trace", delay = 0, size = 24, color, secondary, accent, strokeWidth, absoluteStrokeWidth, title, ...rest }) {
  const calm = useReducedMotion();
  const c = colors({ color, secondary, accent });
  const k = strokeScale({ size, strokeWidth, absoluteStrokeWidth });
  const e = calm ? null : EFFECTS[effect];
  const drawing = effect === "trace" && !calm;
  return createElement(
    m.svg,
    {
      xmlns: "http://www.w3.org/2000/svg", width: size, height: size, viewBox: "0 0 24 24", fill: "none", strokeLinecap: "round", strokeLinejoin: "round",
      ...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true }),
      ...(e ? { ...e, transition: { ...e.transition, delay } } : {}),
      ...rest,
    },
    icon.node.map(([d, w, r], i) => {
      const t = { duration: 0.6, delay: delay + r * 0.16 + i * 0.03, ease: EASE };
      const p = w ? { d, stroke: c[r], strokeWidth: roundTo(w * k) } : { d, fill: c[r], fillRule: "evenodd" };
      if (!drawing) return createElement("path", { key: i, ...p });
      return createElement(m.path, {
        key: i, ...p,
        initial: w ? { pathLength: 0, opacity: 0 } : { opacity: 0 },
        animate: w ? { pathLength: 1, opacity: 1 } : { opacity: 1 },
        transition: { ...t, opacity: { duration: 0.12, delay: t.delay } },
      });
    }),
  );
}

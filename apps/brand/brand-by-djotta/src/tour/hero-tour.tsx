import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { DjActualiser, DjGrille } from "@djotta/icons";
import { displayName } from "../i18n/index.ts";
import { byId } from "../lib/catalog.ts";
import { EASE, cx } from "../ui/base.tsx";
import { CAPTIONS, captionAt } from "./score.ts";
import { TOTAL, paint, prepare } from "./scenes.ts";

export interface HeroTourProps {
  /** Clock in seconds, read on every frame. */
  time: () => number;
  /** Install command shown at the end. */
  command: string;
  onExplore: () => void;
  onReplay: () => void;
  className?: string;
}
/** Animated icon tour. It fills its container, whatever its size, in width and height. */
export function HeroTour({ time, command, onExplore, onReplay, className }: HeroTourProps) {
  const { t, i18n } = useTranslation();
  const box = useRef<HTMLDivElement>(null), web = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(-1);
  const [finished, setFinished] = useState(false);
  const reducedMotion = !!useReducedMotion();
  const texts = useMemo(() => ({
    label: (id: string) => { const i = byId.get(id); return i ? displayName(i, i18n.language) : id; },
    format: (n: number) => n.toLocaleString(i18n.language),
    terms: { icons: t("tour.icons"), cart: t("tour.cart"), color: t("tour.captions.color") },
  }), [t, i18n.language]);
  useEffect(() => {
    const c = web.current!, b = box.current!, g = c.getContext("2d")!;
    let W = 0, H = 0, latest = -1, image = 0;
    const measure = () => {
      W = b.clientWidth; H = b.clientHeight;
      if (!W || !H) return;
      const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3_700_000 / (W * H)));
      c.width = Math.round(W * d); c.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); latest = -1;
    };
    const o = new ResizeObserver(measure);
    o.observe(b); measure();
    void document.fonts?.load("600 20px Poppins").then(() => { latest = -1; });
    const tick = () => {
      image = requestAnimationFrame(tick);
      const s = time();
      if (s < 7) prepare(40);
      if (s === latest || !W || !H) return;
      latest = s;
      paint({ g, t: s, W, H, reducedMotion, ...texts });
      setStep(captionAt(s)); setFinished(s >= 56);
    };
    tick();
    return () => { cancelAnimationFrame(image); o.disconnect(); };
  }, [time, reducedMotion, texts]);
  const caption = CAPTIONS[step];
  return (
    <div ref={box} className={cx("relative overflow-hidden bg-[#0c4454] [container-type:size]", className)}>
      <canvas ref={web} role="img" aria-label={t("tour.description")} className="absolute inset-0 h-full w-full" />
      <AnimatePresence mode="popLayout">
        {caption?.resetKey && (
          <motion.div key={step} exit={{ opacity: 0, y: "-0.3em", transition: { duration: 0.18 } }} className={cx("pointer-events-none absolute inset-x-[4cqw] flex flex-col items-center text-center", caption.title ? "top-[63cqh]" : caption.pill ? "top-1/2 -mt-[min(5cqw,5.5cqh)]" : caption.ribbon ? "bottom-[15cqh]" : "bottom-[6cqh]")} style={{ color: caption.ink }}>
            <p className={cx("flex flex-wrap justify-center gap-x-[0.26em] font-semibold leading-[1.08] tracking-tight", caption.title ? "text-[min(11cqw,12cqh)] font-bold" : "text-[min(6cqw,6.6cqh)]", caption.pill && "rounded-full px-[0.8em] py-[0.36em]")} style={{ background: caption.pill }}>
              {t(`tour.captions.${caption.resetKey}`, { n: TOTAL.toLocaleString(i18n.language) }).split(" ").map((m, k) => (
                <span key={k} className="overflow-hidden pb-[0.12em]"><motion.span initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.42, delay: k * 0.045, ease: EASE }} className="block">{m}</motion.span></span>
              ))}
            </p>
            {caption.title && !finished && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.85 }} transition={{ delay: 0.5, duration: 0.4 }} className="mt-[0.3em] text-[min(4.4cqw,4.8cqh)] font-medium text-[#7fd3e6]">{t("tour.subtitle", { n: TOTAL.toLocaleString(i18n.language) })}</motion.p>}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {finished && (
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="absolute inset-x-3 top-[78cqh] flex flex-col items-center gap-[min(10px,2cqh)]">
            <code className="max-w-full truncate rounded-lg bg-white/10 px-3 py-1.5 font-mono text-[clamp(11px,3.4cqh,16px)] text-white">{command}</code>
            <div className="flex gap-2 text-[clamp(12px,3.2cqh,15px)] font-semibold">
              <button type="button" onClick={onExplore} className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-white px-3.5 text-[#0c4454] focus-visible:outline-white pointer-coarse:h-11"><DjGrille size={15} />{t("tour.explore")}</button>
              <button type="button" onClick={onReplay} className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/40 px-3.5 text-white hover:bg-white/10 focus-visible:outline-white pointer-coarse:h-11"><DjActualiser size={15} />{t("tour.replay")}</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

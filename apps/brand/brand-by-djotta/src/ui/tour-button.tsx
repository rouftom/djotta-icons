import { createContext, useContext } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { player } from "../tour/sound.ts";
import { cx } from "./base.tsx";

/** Opens the animated tour. Provided by the app. */
export const OpenTour = createContext<() => void>(() => {});

/** Banner button: a gold dot that beats to the jingle, once per beat. */
export function TourButton({ className }: { className?: string }) {
  const { t } = useTranslation();
  const openTour = useContext(OpenTour);
  const reducedMotion = useReducedMotion();
  return (
    <motion.button type="button" aria-label={t("tour.launch")} title={t("tour.launch")} onPointerEnter={() => void player.preload().catch(() => {})} onClick={() => { void player.prepare(); openTour(); }} whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.94 }} className={cx("size-12 place-items-center rounded-full bg-[#ffc24d] text-[#0c4454] focus-visible:outline-white sm:size-14", className)}>
      {!reducedMotion && [0, 1].map((k) => <motion.span key={k} aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-[#ffc24d]" animate={{ scale: [1, 1.55], opacity: [0.7, 0] }} transition={{ duration: 2, repeat: Infinity, delay: k, ease: "easeOut" }} />)}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" className="relative size-7 sm:size-8" aria-hidden="true"><path d="M7.4 6.2L15.4 12L7.4 17.8Z" fill="currentColor" strokeWidth="2.2" /><path d="M18.6 8.4C20.2 10.6 20.2 13.4 18.6 15.6" strokeWidth="2" /></svg>
    </motion.button>
  );
}

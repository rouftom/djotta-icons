import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DjChefferie, DjCoiffePlumes, DjDjenne, DjMasqueElephant, DjBendskin, DjNdop, DjMontCameroun, DjKora, DjCallBox, DjReunification, DjElephant, DjGong, DjNgondo, DjToghu, DjPaysCameroun, DjPalmier, DjRobot, DjMasque } from "@djotta/icons";
import { DjAnime } from "@djotta/icons/motion";
import { useTranslation } from "react-i18next";
import { icons } from "../lib/catalog.ts";
import { EASE } from "./base.tsx";
import { TourButton } from "./tour-button.tsx";

const SERIES = [[DjChefferie, DjMasqueElephant, DjBendskin, DjCoiffePlumes, DjCallBox, DjKora], [DjReunification, DjNdop, DjNgondo, DjElephant, DjRobot, DjToghu], [DjDjenne, DjGong, DjMontCameroun, DjPaysCameroun, DjMasque, DjPalmier]];

/** Opening banner: icons draw themselves in front of the visitor, series after series. */
export function Intro() {
  const { t, i18n } = useTranslation();
  const [series, setSeries] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const m = setInterval(() => { if (!document.hidden) setSeries((x) => (x + 1) % SERIES.length); }, 5200);
    return () => clearInterval(m);
  }, []);
  return (
    <div className="flex h-[calc(100%-8px)] flex-col justify-center gap-3 overflow-hidden rounded-2xl bg-[#0c4454] px-5 text-white sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-8">
      <div className="relative min-w-0">
        <h1 className="pr-14 text-[22px] sm:pr-0 font-semibold leading-[1.12] tracking-tight sm:text-[28px]">{t("intro.title")}</h1>
        <p className="mt-1.5 max-w-[42ch] text-[14px] leading-snug text-[#c9e4ec]">{t("intro.text", { n: icons.length.toLocaleString(i18n.language) })}</p>
        <TourButton className="absolute right-0 top-0 grid sm:hidden" />
      </div>
      <TourButton className="relative hidden shrink-0 sm:grid" />
      </div>
      <div className="relative h-14 w-full sm:h-24 sm:w-[min(40%,400px)]" aria-hidden="true">
        <AnimatePresence>
          <motion.div key={series} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: EASE }} className="absolute inset-0 flex items-center justify-between" style={{ "--dj-2": "#7fd3e6", "--dj-3": "#ffc24d" } as React.CSSProperties}>
            {SERIES[series].map((I, k) => <DjAnime key={k} icon={I} effect="trace" delay={0.15 + k * 0.12} size="100%" className="h-12 w-12 sm:h-16 sm:w-16" />)}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

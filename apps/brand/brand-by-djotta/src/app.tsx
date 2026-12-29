import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, MotionConfig, domMax, motion } from "framer-motion";
import { DjCurseurs, DjFermer, DjGrille, DjLivre, DjMobile, DjRecherche, DjThemeClair, DjThemeSombre } from "@djotta/icons";
import { useTranslation } from "react-i18next";
import { LANGUAGES, type Language } from "./i18n/index.ts";
import { update, useSettings, useIsDark } from "./lib/state.ts";
import { EASE, ToastProvider, Segments, cx } from "./ui/base.tsx";
import { OpenTour } from "./ui/tour-button.tsx";
import { Logo } from "./ui/brand.tsx";
import { Apps } from "./pages/apps.tsx";
import { Guide } from "./pages/guide.tsx";
import { Icons } from "./pages/icons.tsx";

const TourWindow = lazy(() => import("./tour/window.tsx"));

type Page = "icons" | "apps" | "guide";
const PAGES: { v: Page; I: typeof DjGrille }[] = [{ v: "icons", I: DjGrille }, { v: "apps", I: DjMobile }, { v: "guide", I: DjLivre }];
const readPage = (): Page => (PAGES.find((p) => p.v === location.hash.slice(1))?.v ?? "icons");

export function App() {
  const [page, setPage] = useState<Page>(readPage);
  const [text, setText] = useState("");
  const [tour, setTour] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const openTour = useCallback(() => { returnFocus.current = document.activeElement as HTMLElement | null; setTour(true); }, []);
  const closeTour = useCallback(() => { setTour(false); returnFocus.current?.focus({ preventScroll: true }); }, []);
  const [searchFocused, setSearchFocused] = useState(false);
  const { t, i18n } = useTranslation();
  const language: Language = i18n.language === "en" ? "en" : "fr", other: Language = language === "fr" ? "en" : "fr";
  const searching = searchFocused || !!text;
  const field = useRef<HTMLInputElement>(null);
  const { theme } = useSettings();
  const dark = useIsDark();
  useEffect(() => {
    const h = () => setPage(readPage());
    const k = (e: KeyboardEvent) => { if (e.key === "/" && !(e.target instanceof HTMLInputElement)) { e.preventDefault(); go("icons"); field.current?.focus(); } };
    addEventListener("hashchange", h); addEventListener("keydown", k);
    return () => { removeEventListener("hashchange", h); removeEventListener("keydown", k); };
  }, []);
  function go(p: Page) { setPage(p); if (location.hash.slice(1) !== p) history.replaceState(null, "", "#" + p); }
  return (
    <LazyMotion features={domMax}>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <OpenTour value={openTour}>
          <div className="flex h-dvh flex-col">
            <header className="relative flex h-[52px] shrink-0 items-center gap-2 border-b border-line px-3 sm:gap-3">
              <span className="flex shrink-0 items-center gap-2">
                <Logo size={32} />
                <span className="leading-none"><span className="block text-[16px] font-bold leading-none tracking-[0.02em]">Brand</span><span className="mt-[3px] block text-[11px] font-medium leading-none text-muted">By Djotta</span></span>
              </span>
              <Segments id="page" label={t("pages.label")} value={page} onChange={go} options={PAGES.map(({ v, I }) => ({ v, aria: t(`pages.${v}`), l: <><I size={15} /><span className="hidden md:inline">{t(`pages.${v}`)}</span></> }))} />
              <label className={cx("ml-auto flex h-9 items-center sm:relative sm:h-8 sm:w-auto sm:max-w-[300px] sm:flex-1", searching ? "absolute inset-x-3 z-20 rounded-lg bg-background sm:inset-auto sm:z-auto" : "relative w-9 shrink-0 sm:shrink")}>
                <DjRecherche size={16} className="pointer-events-none absolute left-2.5 text-muted" />
                <input ref={field} id="search" type="search" value={text} onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)} onChange={(e) => { setText(e.target.value); if (page !== "icons") go("icons"); }} placeholder={t("search.placeholder")} aria-label={t("search.aria")} className={cx("h-full w-full rounded-lg bg-sunken pl-8 pr-8 text-[14px] outline-none placeholder:text-muted focus:ring-2 focus:ring-[var(--djotta)] pointer-coarse:text-[16px] [&::-webkit-search-cancel-button]:hidden", !searching && "max-sm:cursor-pointer max-sm:pr-0 max-sm:placeholder:text-transparent")} />
                {text ? <button type="button" aria-label={t("search.clear")} onClick={() => { setText(""); field.current?.focus(); }} className="absolute right-1.5 grid size-6 place-items-center rounded text-muted"><DjFermer size={12} /></button> : <kbd className="pointer-events-none absolute right-2 hidden rounded border border-line px-1.5 font-sans text-[12px] text-muted sm:block">/</kbd>}
              </label>
              <button type="button" lang={other} aria-label={t("language.switch")} onClick={() => void i18n.changeLanguage(other)} className="grid size-9 shrink-0 place-items-center rounded-lg bg-sunken text-[13px] font-semibold uppercase sm:hidden">{other}</button>
              <div className="hidden sm:block"><Segments id="language" label={t("language.label")} value={language} onChange={(l) => void i18n.changeLanguage(l)} options={LANGUAGES.map((l) => ({ v: l, l: l.toUpperCase(), aria: { fr: "Français", en: "English" }[l] }))} /></div>
              <button type="button" aria-label={t(dark ? "theme.toLight" : "theme.toDark")} onClick={() => update({ theme: dark ? "light" : "dark" })} className="grid size-9 shrink-0 place-items-center rounded-lg bg-sunken sm:hidden">{dark ? <DjThemeClair size={17} /> : <DjThemeSombre size={17} />}</button>
              <div className="hidden sm:block"><Segments id="theme" label={t("theme.label")} value={theme} onChange={(v) => update({ theme: v })} options={[{ v: "auto", l: <DjCurseurs size={15} />, aria: t("theme.auto") }, { v: "light", l: <DjThemeClair size={15} />, aria: t("theme.light") }, { v: "dark", l: <DjThemeSombre size={15} />, aria: t("theme.dark") }]} /></div>
            </header>
            <main className="min-h-0 flex-1">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={page} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: EASE }} className="h-full">
                  {page === "icons" ? <Icons text={text} /> : page === "apps" ? <Apps dark={dark} /> : <Guide />}
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
          <AnimatePresence>{tour && <Suspense fallback={null}><TourWindow key="tour" onClose={closeTour} onExplore={() => go("icons")} /></Suspense>}</AnimatePresence>
          </OpenTour>
        </ToastProvider>
      </MotionConfig>
    </LazyMotion>
  );
}

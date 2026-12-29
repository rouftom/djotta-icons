import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { useTranslation } from "react-i18next";
import { DjActualiser, DjFermer, DjLectureTriangle, DjMuet, DjVolume2 } from "@djotta/icons";
import { useSettings } from "../lib/state.ts";
import { installCommand } from "../lib/packages.ts";
import { EASE, SPRING, cx } from "../ui/base.tsx";
import { HeroTour } from "./hero-tour.tsx";
import { CUTS, DURATION } from "./score.ts";
import { player } from "./sound.ts";

type Size = "s" | "m" | "l" | "full";
const SIZES: Size[] = ["s", "m", "l", "full"];
const BAR_HEIGHT = 48, STORAGE_KEY = "djotta-tour-size";
type FreeSize = { w: number; h: number };
const readSize = (): Size | FreeSize => { try { const v = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"); if (SIZES.includes(v) || (v && v.w > 0 && v.h > 0)) return v; } catch { /* default size */ } return "m"; };
const subscribeViewport = (f: () => void) => { addEventListener("resize", f); return () => removeEventListener("resize", f); };

function frame(t: Size | FreeSize, vw: number, vh: number) {
  const m = vw < 640 ? 8 : 24;
  if (t === "full") return { w: vw, h: vh, x: 0, y: 0 };
  let w: number, h: number;
  if (t === "s") { w = Math.min(vw < 640 ? 236 : 380, vw - m * 2); h = w * 0.5625 + BAR_HEIGHT; return { w, h, x: vw - w - (vw < 640 ? 8 : 16), y: vh - h - (vw < 640 ? 8 : 16) }; }
  if (t === "m" || t === "l") { w = Math.min(t === "m" ? 820 : 1240, vw - m * 2); h = Math.min((vw < 640 ? w * (t === "m" ? 1.05 : 1.62) : w * 0.5625) + BAR_HEIGHT, vh - m * 2); if (vw >= 640) w = Math.min(w, (h - BAR_HEIGHT) / 0.5625); }
  else { w = Math.min(Math.max(t.w, 260), vw - m * 2); h = Math.min(Math.max(t.h, 220), vh - m * 2); }
  return { w, h, x: (vw - w) / 2, y: (vh - h) / 2 };
}
const IconButton = ({ label, onClick, children, pressed, className }: { label: string; onClick: () => void; children: React.ReactNode; pressed?: boolean; className?: string }) => <button type="button" aria-label={label} title={label} aria-pressed={pressed} onClick={onClick} className={cx("grid size-8 shrink-0 place-items-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-white pointer-coarse:size-10", className)}>{children}</button>;

/** Progress bar: every mark is a scene change. */
function Timeline({ label }: { label: string }) {
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let i = 0;
    const f = () => { i = requestAnimationFrame(f); const c = field.current, t = player.time(); if (c) { c.value = String(t); c.style.setProperty("--p", `${(t / DURATION) * 100}%`); c.setAttribute("aria-valuetext", `${Math.round(t)} s`); } };
    f(); return () => cancelAnimationFrame(i);
  }, []);
  return (
    <div className="relative flex h-8 min-w-0 flex-1 items-center">
      {CUTS.slice(1).map((c) => <span key={c} className="pointer-events-none absolute z-10 h-1.5 w-[2px] bg-[#07272f]" style={{ left: `${(c / DURATION) * 100}%` }} />)}
      <input ref={field} type="range" aria-label={label} min={0} max={DURATION} step={0.05} defaultValue={0} onChange={(e) => player.seek(Number(e.target.value))} className="tour-time w-full" />
    </div>
  );
}

/** Tour window: mini, medium, large, full frame, or any size by dragging the corner. */
export default function TourWindow({ onClose, onExplore }: { onClose: () => void; onExplore: () => void }) {
  const { t } = useTranslation();
  const { packageManager } = useSettings();
  const [size, setSize] = useState<Size | FreeSize>(readSize);
  const vw = useSyncExternalStore(subscribeViewport, () => innerWidth), vh = useSyncExternalStore(subscribeViewport, () => innerHeight);
  useSyncExternalStore(player.subscribe, () => player.version);
  const box = useRef<HTMLDivElement>(null);
  const c = frame(size, vw, vh), mini = size === "s", full = size === "full";
  const w = useMotionValue(c.w), h = useMotionValue(c.h), x = useMotionValue(c.x), y = useMotionValue(c.y);
  const dragging = useRef(false);
  const time = useCallback(() => player.time(), []);
  useEffect(() => {
    const target = frame(size, vw, vh);
    if (dragging.current) { w.set(target.w); h.set(target.h); x.set(target.x); y.set(target.y); return; }
    const a = [animate(w, target.w, SPRING), animate(h, target.h, SPRING), animate(x, target.x, SPRING), animate(y, target.y, SPRING)];
    return () => a.forEach((k) => k.stop());
  }, [size, vw, vh, w, h, x, y]);
  const choose = (v: Size | FreeSize) => { setSize(v); try { localStorage.setItem(STORAGE_KEY, JSON.stringify(v)); } catch { /* size lasts for this visit */ } };
  const close = useCallback(() => { player.stop(); onClose(); }, [onClose]);
  useEffect(() => {
    let alive = true;
    void player.prepare().then(() => { if (alive) player.play(0); });
    box.current?.focus({ preventScroll: true });
    const pauseWhenHidden = () => { if (document.hidden) player.pause(); };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => { alive = false; document.removeEventListener("visibilitychange", pauseWhenHidden); player.stop(); };
  }, []);
  const toggle = () => (player.playing ? player.pause() : player.play());
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement, field = el.matches("input:not([type=range]), textarea");
      if (field || (mini && !box.current?.contains(el))) return;
      if (e.key === "Escape") close();
      else if (e.key === " " && !el.closest("button")) { e.preventDefault(); toggle(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); player.seek(player.time() + (e.key === "ArrowRight" ? 2 : -2)); }
      else if (e.key === "m") player.setMuted(!player.muted);
      else if (e.key === "f") choose(full ? "m" : "full");
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });
  function startResize(e: React.PointerEvent<HTMLButtonElement>) {
    e.preventDefault();
    const b = e.currentTarget, x0 = e.clientX, y0 = e.clientY, d = { w: w.get(), h: h.get() }, s = mini ? -1 : 2;
    b.setPointerCapture(e.pointerId); dragging.current = true;
    let v: FreeSize = d;
    const move = (m: PointerEvent) => { v = { w: Math.round(d.w + (m.clientX - x0) * s), h: Math.round(d.h + (m.clientY - y0) * s) }; setSize(v); };
    const release = () => { b.removeEventListener("pointermove", move); b.removeEventListener("pointerup", release); b.removeEventListener("pointercancel", release); dragging.current = false; if (v !== d) choose(v); };
    b.addEventListener("pointermove", move); b.addEventListener("pointerup", release); b.addEventListener("pointercancel", release);
  }
  const narrow = c.w < 440;
  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: mini ? 0 : 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={close} className={cx("fixed inset-0 z-50 bg-[#04161b]/70", mini && "pointer-events-none")} />
      <motion.div
        ref={box} role="dialog" aria-modal={!mini} aria-label={t("tour.name")} tabIndex={-1}
        initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.3, ease: EASE }}
        style={{ width: w, height: h, x, y }}
        className={cx("fixed left-0 top-0 z-50 flex flex-col overflow-hidden bg-[#07272f] text-white shadow-[0_24px_70px_rgb(0_0_0/.45)] outline-none", full ? "rounded-none" : "rounded-2xl")}
      >
        <div className="relative min-h-0 flex-1" onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) toggle(); }}>
          <HeroTour time={time} command={installCommand(packageManager, "@djotta/icons")} onExplore={() => { close(); onExplore(); }} onReplay={() => player.play(0)} className="h-full w-full" />
        </div>
        <div className={cx("flex shrink-0 items-center gap-1 pl-2", full || mini ? "pr-2" : "pr-5")} style={{ height: BAR_HEIGHT }}>
          <IconButton label={t(player.playing ? "tour.pause" : "tour.play")} onClick={toggle}>{player.playing ? <BarePause /> : <DjLectureTriangle size={18} />}</IconButton>
          {!narrow && <IconButton label={t("tour.replay")} onClick={() => player.play(0)}><DjActualiser size={17} /></IconButton>}
          <Timeline label={t("tour.progress")} />
          <IconButton label={t(player.muted ? "tour.sound" : "tour.mute")} pressed={player.muted} onClick={() => player.setMuted(!player.muted)}>{player.muted || !player.audible ? <DjMuet size={18} /> : <DjVolume2 size={18} />}</IconButton>
          {narrow ? (
            <IconButton label={t("tour.sizes.next")} onClick={() => choose(typeof size === "string" ? SIZES[(SIZES.indexOf(size) + 1) % 4] : "m")}><LayoutGlyph n={typeof size === "string" ? SIZES.indexOf(size) : 1} /></IconButton>
          ) : (
            <div role="group" aria-label={t("tour.sizes.label")} className="flex rounded-lg bg-white/10 p-0.5">
              {SIZES.map((v, k) => (
                <button key={v} type="button" aria-label={t(`tour.sizes.${v}`)} title={t(`tour.sizes.${v}`)} aria-pressed={size === v} onClick={() => choose(v)} className={cx("relative grid h-7 w-8 place-items-center rounded-md focus-visible:outline-white pointer-coarse:h-9 pointer-coarse:w-10", size === v ? "text-white" : "text-white/60 hover:text-white")}>
                  {size === v && <motion.span layoutId="tour-size" transition={SPRING} className="absolute inset-0 rounded-md bg-white/20" />}
                  <LayoutGlyph n={k} />
                </button>
              ))}
            </div>
          )}
          <IconButton label={t("tour.close")} onClick={close}><DjFermer size={16} /></IconButton>
        </div>
        {!full && <button type="button" tabIndex={-1} aria-hidden="true" title={t("tour.sizes.free")} onPointerDown={startResize} className={cx("absolute grid size-6 touch-none place-items-center text-white/70 hover:text-white", mini ? "left-0 top-0 cursor-nwse-resize" : "bottom-0 right-0 cursor-nwse-resize")}><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={mini ? "rotate-180" : ""}><path d="M9 1L1 9M9 5.5L5.5 9" /></svg></button>}
      </motion.div>
    </>
  );
}
const BarePause = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true"><path d="M8 5.5V18.5M16 5.5V18.5" /></svg>;
/** Small screen, more or less filled, depending on the size. */
const LayoutGlyph = ({ n }: { n: number }) => { const [x, y, w, h] = [[12.5, 11.5, 7, 5], [8, 9, 11.5, 7.5], [5.2, 7.2, 14, 9.6], [3, 5, 18, 14]][n]; return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="relative" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" /><rect x={x} y={y} width={w} height={h} rx="1.2" fill="currentColor" stroke="none" /></svg>; };

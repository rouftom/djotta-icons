import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DjChevronBas, DjCopier, DjValider } from "@djotta/icons";
import { useTranslation } from "react-i18next";
import { copyText } from "../lib/files.ts";

export const EASE = [0.22, 1, 0.36, 1] as const;
export const SPRING = { type: "spring", stiffness: 420, damping: 36, mass: 0.8 } as const;
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const Toast = createContext<(t: string) => void>(() => {});
export const useToast = () => useContext(Toast);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const showToast = useCallback((x: string) => { setMessage(x); clearTimeout(timer.current); timer.current = setTimeout(() => setMessage(null), 1900); }, []);
  return (
    <Toast.Provider value={showToast}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center">
        <AnimatePresence>
          {message && (
            <motion.p key={message} initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.28, ease: EASE }} className="flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 text-[13px] font-medium text-background shadow-lg">
              <DjValider size={14} strokeWidth={2.6} /> {message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </Toast.Provider>
  );
}

/** Compact exclusive choice, with a pill that slides from one option to the other. */
export function Segments<T extends string>({ id, value, options, onChange, label, wide }: { id: string; value: T; options: { v: T; l: ReactNode; aria?: string }[]; onChange: (v: T) => void; label: string; wide?: boolean }) {
  return (
    <div role="group" aria-label={label} className={cx("flex rounded-lg bg-sunken p-0.5", wide && "w-full")}>
      {options.map(({ v, l, aria }) => (
        <button key={v} type="button" aria-pressed={v === value} aria-label={aria} onClick={() => onChange(v)} className={cx("relative flex h-7 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-[13px] font-medium transition-colors pointer-coarse:h-9", wide ? "px-1" : "px-2.5", v === value ? "text-ink" : "text-muted hover:text-ink")}>
          {v === value && <motion.span layoutId={`seg-${id}`} transition={SPRING} className="absolute inset-0 rounded-md bg-surface shadow-[0_1px_2px_rgb(0_0_0/.14)] dark:bg-line" />}
          <span className="relative flex items-center gap-1.5">{l}</span>
        </button>
      ))}
    </div>
  );
}
export function Slider({ id, label, value, unit = "", min, max, step, onChange }: { id: string; label: string; value: number; unit?: string; min: number; max: number; step: number; onChange: (n: number) => void }) {
  const { i18n } = useTranslation();
  return (
    <label htmlFor={id} className="flex items-center gap-2 text-[13px] text-muted">
      <span className="whitespace-nowrap">{label}</span>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-7 w-20 accent-[var(--djotta)]" />
      <output className="w-9 tabular-nums text-ink">{value.toLocaleString(i18n.language)}{unit}</output>
    </label>
  );
}
export function Code({ text, caption }: { text: string; caption?: string }) {
  const { t } = useTranslation();
  const [done, setDone] = useState(false);
  useEffect(() => { if (done) { const m = setTimeout(() => setDone(false), 1400); return () => clearTimeout(m); } }, [done]);
  return (
    <div className="group relative rounded-lg bg-sunken">
      {caption && <p className="px-3 pt-2 text-[13px] text-muted">{caption}</p>}
      <pre className="overflow-x-auto px-3 py-2.5 pr-10 font-mono text-[12.5px] leading-relaxed"><code>{text}</code></pre>
      <button type="button" aria-label={t("code.copy")} onClick={async () => setDone(await copyText(text))} className="absolute right-1 top-1 grid size-8 place-items-center rounded-md bg-sunken text-muted hover:text-ink">
        <motion.span key={String(done)} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.2 }}>{done ? <DjValider size={15} strokeWidth={2.6} /> : <DjCopier size={15} />}</motion.span>
      </button>
    </div>
  );
}

/** Compact option list: click, arrows, Enter, Escape. */
export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const uid = useId();
  useEffect(() => {
    if (!open) return;
    const onOutside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", onOutside);
    return () => removeEventListener("pointerdown", onOutside);
  }, [open]);
  const openList = () => { setActive(options.indexOf(value)); setOpen(true); };
  const select = (v: T) => { onChange(v); setOpen(false); };
  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape" || e.key === "Tab") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); return open ? setActive((x) => (x + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length) : openList(); }
    if ((e.key === "Enter" || e.key === " ") && open) { e.preventDefault(); select(options[active]); }
  }
  return (
    <div ref={box} className="relative">
      <button type="button" role="combobox" aria-label={label} aria-expanded={open} aria-haspopup="listbox" aria-controls={uid} aria-activedescendant={open ? `${uid}-${active}` : undefined} onClick={() => (open ? setOpen(false) : openList())} onKeyDown={onKeyDown} className="flex h-7 items-center gap-1.5 rounded-md border border-line bg-surface pl-2.5 pr-1.5 font-mono text-[12.5px] font-medium hover:border-muted pointer-coarse:h-9">
        {value}
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2, ease: EASE }} className="text-muted"><DjChevronBas size={12} strokeWidth={2.6} /></motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul id={uid} role="listbox" aria-label={label} initial={{ opacity: 0, y: -4, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16, ease: EASE }} className="absolute right-0 top-full z-30 mt-1 min-w-[104px] origin-top-right rounded-lg border border-line bg-surface p-1 shadow-[0_8px_24px_rgb(0_0_0/.14)]">
            {options.map((c, k) => (
              <li key={c} id={`${uid}-${k}`} role="option" aria-selected={c === value} onPointerEnter={() => setActive(k)} onClick={() => select(c)} className={cx("flex h-7 cursor-pointer items-center justify-between gap-3 rounded-md px-2 font-mono text-[12.5px] pointer-coarse:h-10", k === active && "bg-sunken", c === value && "font-semibold")}>
                {c}{c === value && <DjValider size={13} strokeWidth={2.8} />}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

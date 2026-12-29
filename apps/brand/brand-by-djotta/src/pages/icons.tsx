import { useCallback, useDeferredValue, useMemo, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { DjGrille, DjTelecharger, DjActualiser } from "@djotta/icons";
import { DjIcon } from "@djotta/icons/dynamic";
import { palettes, type Brand } from "@djotta/icons/palettes";
import { toSvg } from "@djotta/icons/core";
import { EMBLEMS, GROUPS, search, icons, nodes, byCategory } from "../lib/catalog.ts";
import { DEFAULTS, update, tintStyle, getTints, useSettings, useIsDark, type Palette } from "../lib/state.ts";
import { saveFile, zip } from "../lib/files.ts";
import { EASE, Slider, SPRING, cx, useToast } from "../ui/base.tsx";
import { Details } from "../ui/details.tsx";
import { Grid } from "../ui/grid.tsx";

const mediaQuery = matchMedia("(min-width: 768px)");
const useIsWide = () => useSyncExternalStore((f) => { mediaQuery.addEventListener("change", f); return () => mediaQuery.removeEventListener("change", f); }, () => mediaQuery.matches);

export function Icons({ text }: { text: string }) {
  const r = useSettings(), dark = useIsDark(), showToast = useToast();
  const wide = useIsWide();
  const { t: tr, i18n } = useTranslation();
  const [category, setCategory] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const q = useDeferredValue(text);
  const items = useMemo(() => search(q, category, r.actions || !!q), [q, category, r.actions]);
  const tints = getTints(r.palette, r.color, dark);
  const toggle = useCallback((id: string) => setSelected((c) => (c === id ? null : id)), []);
  async function downloadAll() {
    const c = tints ?? (dark ? ["#ffffff", "#ffffff", "#ffffff"] : ["#0a1a20", "#0a1a20", "#0a1a20"]);
    showToast(await saveFile(`djotta-icons${category ? "-" + EMBLEMS[category] : ""}.zip`, zip(items.map((i) => [`${i.id}.svg`, toSvg(nodes[i.id], { color: c[0], secondary: c[1], accent: c[2], strokeWidth: r.stroke })]))));
  }
  const renderCategory = (c: string | null, label: string, n: number, icon: React.ReactNode) => (
    <button key={c ?? "all"} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={cx("relative flex h-7 shrink-0 items-center gap-2 rounded-md px-2 text-left text-[13px] transition-colors pointer-coarse:h-9 lg:w-full", category === c ? "font-medium text-ink" : "text-muted hover:text-ink")}>
      {category === c && <motion.span layoutId="category" transition={SPRING} className="absolute inset-0 rounded-md bg-sunken" />}
      <span className="relative flex min-w-0 flex-1 items-center gap-2">{icon}<span className="truncate">{label}</span></span>
      <span className="relative tabular-nums text-[12px] text-muted">{n.toLocaleString(i18n.language)}</span>
    </button>
  );
  return (
    <div className="flex h-full flex-col lg:flex-row">
      <nav aria-label={tr("icons.categories")} className="scroll-pane flex shrink-0 gap-1 overflow-x-auto border-b border-line px-2 py-1.5 lg:block lg:w-[230px] lg:overflow-y-auto lg:border-b-0 lg:border-r lg:py-2 lg:pr-0.5">
        {renderCategory(null, tr("icons.all"), icons.length, <DjGrille size={16} />)}
        {GROUPS.map((g) => (
          <div key={g.name} className="contents lg:block">
            <h2 className="hidden px-2 pb-1 pt-3 text-[12px] font-medium text-muted lg:block">{tr(`groups.${g.name}`)}</h2>
            {g.categories.map((c) => renderCategory(c, tr(`categories.${c}`), byCategory.get(c)!.length, <DjIcon name={EMBLEMS[c]} size={16} className="shrink-0" />))}
          </div>
        ))}
      </nav>
      <section className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="no-scrollbar flex h-11 shrink-0 items-center gap-3 overflow-x-auto border-b border-line px-3">
          <div role="group" aria-label={tr("icons.colors")} className="flex items-center gap-1">
            {(["host", ...Object.keys(palettes)] as Palette[]).map((p) => {
              const c = p === "host" ? null : palettes[p as Brand][dark ? "dark" : "light"];
              return (
                <button key={p} type="button" aria-pressed={r.palette === p} aria-label={p === "host" ? tr("icons.host") : palettes[p as Brand].name} title={p === "host" ? tr("icons.hostDefault") : palettes[p as Brand].name} onClick={() => update({ palette: p })} className="relative grid size-7 shrink-0 place-items-center rounded-full pointer-coarse:size-9">
                  {r.palette === p && <motion.span layoutId="pal" transition={SPRING} className="absolute inset-0 rounded-full ring-2 ring-ink" />}
                  <span className="size-5 rounded-full" style={{ background: c ? `conic-gradient(${c[0]} 0 33%, ${c[1]} 0 66%, ${c[2]} 0)` : r.color || "var(--ink)" }} />
                </button>
              );
            })}
          </div>
          <AnimatePresence initial={false}>
            {r.palette === "host" && (
              <motion.label key="c" initial={{ width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="flex shrink-0 items-center gap-1.5 overflow-hidden whitespace-nowrap text-[13px] text-muted">
                {tr("icons.appText")}
                <input type="color" id="color" value={r.color || (dark ? "#eef4f6" : "#0a1a20")} onChange={(e) => update({ color: e.target.value })} className="size-7 rounded-md border border-line bg-surface p-0.5" />
              </motion.label>
            )}
          </AnimatePresence>
          <Slider id="size" label={tr("icons.size")} value={r.size} min={16} max={64} step={4} onChange={(size) => update({ size })} />
          <Slider id="stroke" label={tr("icons.stroke")} value={r.stroke} min={1} max={2.6} step={0.1} onChange={(n) => update({ stroke: Math.round(n * 10) / 10 })} />
          <label className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] text-muted"><input id="actions" type="checkbox" checked={r.actions} onChange={(e) => update({ actions: e.target.checked })} className="size-4 accent-[var(--djotta)]" />{tr("icons.variants")}</label>
          <span className="flex-1" />
          <button type="button" title={tr("icons.reset")} aria-label={tr("icons.reset")} onClick={() => update({ ...DEFAULTS, theme: r.theme, packageManager: r.packageManager })} className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-sunken hover:text-ink"><DjActualiser size={16} /></button>
          <button type="button" onClick={downloadAll} disabled={!items.length} className="flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-ink px-2.5 text-[13px] font-medium text-background disabled:opacity-40 pointer-coarse:h-9"><DjTelecharger size={14} />{tr("icons.zip", { n: items.length.toLocaleString(i18n.language) })}</button>
        </div>
        <div className="flex min-h-0 flex-1">
          <div className="min-w-0 flex-1">
            {items.length ? (
              <motion.div key={`${category}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} className="h-full">
                <Grid resetKey={`${category}|${q}`} items={items} grouped={!category && !q} options={selected} size={r.size} stroke={r.stroke} style={tintStyle(tints)} onSelect={toggle} />
              </motion.div>
            ) : (
              <div className="grid h-full place-content-center justify-items-center gap-2 p-6 text-center text-muted"><DjIcon name="masque" size={44} /><p className="text-[14px]">{category ? tr("icons.emptyIn", { q, category: tr(`categories.${category}`) }) : tr("icons.empty", { q })}</p>{category && <button type="button" onClick={() => setCategory(null)} className="h-8 rounded-md border border-line px-3 text-[13px] text-ink">{tr("icons.everywhere")}</button>}</div>
            )}
          </div>
          <AnimatePresence initial={false}>
            {selected && wide && (
              <motion.aside key="details" aria-label={tr("icons.details")} initial={{ width: 0, opacity: 0 }} animate={{ width: 292, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.34, ease: EASE }} className="shrink-0 overflow-hidden border-l border-line">
                <div className="h-full w-[292px]"><Details id={selected} onSelect={setSelected} onClose={() => setSelected(null)} /></div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </section>
      <AnimatePresence>
        {selected && !wide && (
          <motion.div key="sheet" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.38, ease: EASE }} drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(_, i) => (i.offset.y > 90 || i.velocity.y > 500) && setSelected(null)} className="fixed inset-x-0 bottom-0 z-40 h-[66dvh] rounded-t-2xl border-t border-line bg-surface shadow-[0_-12px_40px_rgb(0_0_0/.22)]">
            <span className="mx-auto mt-2 block h-1 w-10 rounded-full bg-line" />
            <div className="h-[calc(100%-12px)]"><Details id={selected} onSelect={setSelected} onClose={() => setSelected(null)} /></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DjIcon } from "@djotta/icons/dynamic";
import { ORDER, byCategory, type IconMeta } from "../lib/catalog.ts";
import { useTranslation } from "react-i18next";
import { displayName } from "../i18n/index.ts";
import { cx } from "./base.tsx";
import { Intro } from "./intro.tsx";

type Row = { t: "intro"; h: number } | { t: "title"; h: number; label: string; n: number } | { t: "icons"; h: number; items: IconMeta[] };

const Cell = memo(function Cell({ i, label, active, size, stroke, onSelect }: { i: IconMeta; label: string; active: boolean; size: number; stroke: number; onSelect: (id: string) => void }) {
  return (
    <button type="button" data-id={i.id} aria-pressed={active} aria-label={label} title={label} onClick={() => onSelect(i.id)} className={cx("group flex min-w-0 items-center justify-center rounded-lg transition-colors duration-150", active ? "bg-sunken ring-1 ring-ink" : "hover:bg-sunken")}>
      <DjIcon name={i.id} size={size} strokeWidth={stroke} className="shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.14]" />
    </button>
  );
});

/** Virtualized grid: only the visibleCount rows exist in the page, even with 2 000 icons. */
export function Grid({ items, grouped, options, size, stroke, style, onSelect, resetKey }: { items: IconMeta[]; grouped: boolean; options: string | null; size: number; stroke: number; style: React.CSSProperties; onSelect: (id: string) => void; resetKey: string }) {
  const box = useRef<HTMLDivElement>(null);
  const { t, i18n } = useTranslation();
  const [view, setView] = useState({ w: 800, h: 700, y: 0 });
  useLayoutEffect(() => {
    const e = box.current!;
    const measure = () => setView((v) => ({ ...v, w: e.clientWidth, h: e.clientHeight }));
    const o = new ResizeObserver(measure);
    o.observe(e); measure();
    return () => o.disconnect();
  }, []);
  useEffect(() => { box.current?.scrollTo({ top: 0 }); setView((v) => ({ ...v, y: 0 })); }, [resetKey]);
  const margin = 12;
  const col = Math.max(3, Math.floor((view.w - margin * 2) / Math.max(52, size + 28)));
  const { rows, offsets, total } = useMemo(() => {
    const L: Row[] = [];
    const hc = Math.max(52, size + 28);
    const pushRows = (items: IconMeta[]) => { for (let k = 0; k < items.length; k += col) L.push({ t: "icons", h: hc, items: items.slice(k, k + col) }); };
    if (grouped) {
      L.push({ t: "intro", h: view.w < 560 ? 214 : 156 });
      const visible = new Set(items);
      for (const c of ORDER) { const it = byCategory.get(c)!.filter((i) => visible.has(i)); if (it.length) { L.push({ t: "title", h: 40, label: c, n: it.length }); pushRows(it); } }
    } else pushRows(items);
    const T: number[] = []; let y = 8;
    for (const l of L) { T.push(y); y += l.h; }
    return { rows: L, offsets: T, total: y + 24 };
  }, [items, grouped, col, size, view.w]);
  const first = useMemo(() => { let a = 0, b = offsets.length - 1; const y = view.y - 240; while (a < b) { const m = (a + b + 1) >> 1; if (offsets[m] <= y) a = m; else b = m - 1; } return a; }, [offsets, view.y]);
  const visibleRows: number[] = [];
  for (let k = first; k < rows.length && offsets[k] < view.y + view.h + 240; k++) visibleRows.push(k);

  function onKeyDown(e: React.KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: col, ArrowUp: -col }[e.key];
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-id]");
    if (!step || !b) return;
    e.preventDefault();
    const buttons = [...box.current!.querySelectorAll<HTMLButtonElement>("button[data-id]")];
    buttons[Math.max(0, Math.min(buttons.length - 1, buttons.indexOf(b) + step))]?.focus();
  }
  return (
    <div ref={box} onScroll={(e) => { const y = e.currentTarget.scrollTop; setView((v) => (Math.abs(v.y - y) > 24 || y === 0 ? { ...v, y } : v)); }} onKeyDown={onKeyDown} className="h-full overflow-y-auto overflow-x-hidden overscroll-contain">
      <div className="relative" style={{ height: total, ...style }}>
        {visibleRows.map((k) => {
          const l = rows[k];
          const pos = { position: "absolute", top: offsets[k], left: margin, right: margin, height: l.h } as const;
          if (l.t === "intro") return <div key="intro" style={pos}><Intro /></div>;
          if (l.t === "title") return <h2 key={l.label} style={pos} className="flex items-end gap-2 px-1 pb-2 text-[15px] font-semibold text-ink">{t(`categories.${l.label}`)}<span className="text-[13px] font-normal tabular-nums text-muted">{l.n}</span></h2>;
          return <div key={l.items[0].id} style={{ ...pos, display: "grid", gridTemplateColumns: `repeat(${col}, minmax(0, 1fr))`, gap: 2 }}>{l.items.map((i) => <Cell key={i.id} i={i} label={displayName(i, i18n.language)} active={options === i.id} size={size} stroke={stroke} onSelect={onSelect} />)}</div>;
        })}
      </div>
    </div>
  );
}

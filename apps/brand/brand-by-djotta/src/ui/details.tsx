import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DjFermer, DjTelecharger } from "@djotta/icons";
import { DjIcon } from "@djotta/icons/dynamic";
import { DjAnime, type Effect } from "@djotta/icons/motion";
import { toSvg } from "@djotta/icons/core";
import { useTranslation } from "react-i18next";
import { displayName } from "../i18n/index.ts";
import { icons, nodes, byId } from "../lib/catalog.ts";
import { copyText, toPng, saveFile } from "../lib/files.ts";
import { tintStyle, getTints, useSettings, useIsDark } from "../lib/state.ts";
import { Code, EASE, Segments, cx, useToast } from "./base.tsx";

const EFFECTS = ["trace", "bounce", "beat", "spin"] as const satisfies readonly Effect[];

export function Details({ id, onSelect, onClose }: { id: string; onSelect: (id: string) => void; onClose: () => void }) {
  const r = useSettings(), dark = useIsDark(), showToast = useToast();
  const { t: tr, i18n } = useTranslation();
  const label = (x: (typeof icons)[number]) => displayName(x, i18n.language);
  const [tab, setTab] = useState<"react" | "svg" | "html">("react");
  const [effect, setEffect] = useState<Effect>("trace");
  const [replay, setReplay] = useState(0);
  const i = byId.get(id)!;
  const tints = getTints(r.palette, r.color, dark);
  const options = { ...(tints && { color: tints[0], secondary: tints[1], accent: tints[2] }), strokeWidth: r.stroke };
  const svg = toSvg(nodes[id], options);
  const props = [r.stroke !== 2 && `strokeWidth={${r.stroke}}`].filter(Boolean).join(" ");
  const code = { react: `import { ${i.component} } from "@djotta/icons";\n\n<${i.component} size={24}${props ? " " + props : ""} />`, svg, html: `<dj-icon name="${id}" size="24"></dj-icon>` }[tab];
  const root = i.base ?? id, loader = i.category === "Loaders";
  const family = icons.filter((x) => x.base === root || x.id === root).filter((x) => x.id !== id);
  const neighbours = family.length ? family : icons.filter((x) => x.category === i.category && x.id !== id).slice(0, 14);
  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="flex items-start gap-2 px-3 pb-2 pt-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] font-semibold leading-tight">{label(i)}</h2>
          <button type="button" onClick={async () => (await copyText(id)) && showToast(tr("toast.nameCopied"))} className="max-w-full truncate font-mono text-[12.5px] text-muted hover:text-ink">{id}</button>
        </div>
        <button type="button" aria-label={tr("details.close")} onClick={onClose} className="grid size-8 place-items-center rounded-lg text-muted hover:bg-sunken hover:text-ink"><DjFermer size={15} /></button>
      </div>
      <div className="px-3" style={tintStyle(tints)}>
        <button type="button" onClick={() => setReplay(replay + 1)} aria-label={tr("details.replay")} className="grid h-44 w-full place-items-center overflow-hidden rounded-xl bg-sunken bg-[linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] bg-[size:12px_12px] bg-center">
          {loader ? <DjIcon key={`${id}-${replay}`} name={id} size={132} strokeWidth={r.stroke} /> : <DjAnime key={`${id}-${effect}-${replay}`} icon={{ node: nodes[id] }} effect={effect} size={132} strokeWidth={r.stroke} />}
        </button>
        <div className="mt-2 flex items-end justify-between px-1">
          {[16, 20, 24, 32, 48].map((z) => <span key={z} className="flex flex-col items-center gap-1"><DjIcon name={id} size={z} strokeWidth={r.stroke} /><span className="text-[12px] tabular-nums text-muted">{z}</span></span>)}
        </div>
      </div>
      <div className="space-y-2.5 p-3">
        {loader ? <p className="text-[13px] leading-snug text-muted">{tr("details.loader")}</p> : <Segments id="effect" label={tr("details.animation")} wide value={effect} options={EFFECTS.map((v) => ({ v, l: tr(`effects.${v}`) }))} onChange={(v) => { setEffect(v); setReplay((x) => x + 1); }} />}
        <Segments id="code" label="Code" wide value={tab} options={[{ v: "react", l: "React" }, { v: "svg", l: "SVG" }, { v: "html", l: "HTML" }]} onChange={setTab} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16, ease: EASE }} className="[&_pre]:max-h-32"><Code text={code} /></motion.div>
        </AnimatePresence>
        <div className="grid grid-cols-2 gap-2">
          {(["SVG", "PNG"] as const).map((f) => (
            <button key={f} type="button" onClick={async () => showToast(await saveFile(f === "SVG" ? `${id}.svg` : `${id}-512.png`, f === "SVG" ? new Blob([toSvg(nodes[id], { ...options, color: tints?.[0] ?? (dark ? "#ffffff" : "#0a1a20"), secondary: tints?.[1], accent: tints?.[2] })], { type: "image/svg+xml" }) : await toPng(toSvg(nodes[id], { ...options, color: tints?.[0] ?? (dark ? "#ffffff" : "#0a1a20"), size: 512, animated: false }))))} className={cx("flex h-9 items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium", f === "SVG" ? "bg-ink text-background" : "border border-line hover:bg-sunken")}>
              <DjTelecharger size={15} /> {f}
            </button>
          ))}
        </div>
        <div>
          <h3 className="mb-1 text-[13px] font-medium">{tr(family.length ? "details.family" : "details.category")}</h3>
          <div className="grid grid-cols-7 gap-0.5" style={tintStyle(tints)}>
            {neighbours.map((v) => <button key={v.id} type="button" title={label(v)} aria-label={label(v)} onClick={() => onSelect(v.id)} className="grid aspect-square place-items-center rounded-md hover:bg-sunken"><DjIcon name={v.id} size={20} strokeWidth={r.stroke} /></button>)}
          </div>
        </div>
      </div>
    </div>
  );
}

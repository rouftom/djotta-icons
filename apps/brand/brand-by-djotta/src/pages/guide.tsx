import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Trans, useTranslation } from "react-i18next";
import { update, useSettings } from "../lib/state.ts";
import { PACKAGE_MANAGERS, installCommand } from "../lib/packages.ts";
import { DjCadeau, DjChefferie, DjEnvoyer, DjLoaderAnneau, DjLoaderBalafon, DjLoaderBendskin, DjLoaderCauris, DjLoaderEtincelles, DjLoaderPirogue, DjLoaderToile, DjPaiementMobile, DjPanierAjouter, DjRobot, DjSupprimer } from "@djotta/icons";
import { Code, SPRING, Select, cx } from "../ui/base.tsx";

/** Ink and background pairs, to show that the icons follow the text color. */
const HOSTS = [["#0a1a20", "#ffffff"], ["#17788f", "#ffffff"], ["#b3261e", "#ffffff"], ["#ffffff", "#5b21e6"], ["#ffd23f", "#1b1404"], ["#0b7a5e", "#e9f7f2"]] as const;

function Section({ title, text, children }: { title: string; text: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-3 border-t border-line py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div><h2 className="text-[17px] font-semibold leading-snug">{title}</h2><div className="mt-1.5 max-w-[52ch] space-y-2 text-[14px] leading-relaxed text-muted">{text}</div></div>
      <div className="min-w-0 space-y-2.5">{children}</div>
    </section>
  );
}
const C = ({ children }: { children?: ReactNode }) => <code className="rounded bg-sunken px-1 py-0.5 font-mono text-[12.5px] text-ink">{children}</code>;

export function Guide() {
  const [host, setHost] = useState(1);
  const { t } = useTranslation();
  const { packageManager } = useSettings();
  const [ink, background] = HOSTS[host];
  const trio = host === 1 ? { "--dj-2": "#e0355e", "--dj-3": "#d9a21b" } : {};
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1040px] px-4 pb-14 pt-5">
        <h1 className="text-[24px] font-semibold leading-tight tracking-tight">{t("guide.title")}</h1>
        <p className="mb-6 mt-1 max-w-[64ch] text-[14px] text-muted"><Trans i18nKey="guide.text" components={{ c: <C /> }} /></p>
        <Section title={t("guide.install")} text={<p>{t("guide.installText")}</p>}>
          <div className="flex items-center justify-between gap-3"><span className="text-[13px] text-muted">{t("guide.packageManager")}</span><Select label={t("guide.packageManager")} value={packageManager} options={PACKAGE_MANAGERS} onChange={(p) => update({ packageManager: p })} /></div>
          <Code text={installCommand(packageManager, "@djotta/icons")} caption={t("guide.published")} />
        </Section>
        <Section title={t("guide.color")} text={<><p>{t("guide.colorText")}</p><p>{t("guide.colorTry")}</p></>}>
          <div className="rounded-xl border border-line p-3">
            <div className="mb-3 flex gap-1.5">{HOSTS.map(([a, b], k) => <button key={k} type="button" aria-pressed={host === k} aria-label={t("guide.colors", { n: k + 1 })} onClick={() => setHost(k)} className="relative grid size-8 place-items-center rounded-full">{host === k && <motion.span layoutId="host" transition={SPRING} className="absolute inset-0 rounded-full ring-2 ring-ink" />}<span className="size-6 rounded-full border border-line" style={{ background: `linear-gradient(135deg, ${b} 50%, ${a} 50%)` }} /></button>)}</div>
            <motion.div animate={{ backgroundColor: background, color: ink }} transition={{ duration: 0.35 }} className="flex flex-wrap items-center gap-2 rounded-lg p-3">
              {([[DjRobot, t("guide.chat")], [DjPanierAjouter, t("guide.add")], [DjEnvoyer, t("guide.send")], [DjSupprimer, t("guide.delete")]] as const).map(([I, n]) => <span key={n} className="flex h-8 items-center gap-1.5 rounded-md border border-current px-2.5 text-[13px] font-medium"><I size={17} />{n}</span>)}
            </motion.div>
          </div>
          <Code text={`import { DjRobot } from "@djotta/icons";\n\n<button className="text-sky-700">\n  <DjRobot size={17} /> ${t("guide.chat")}\n</button>`} />
        </Section>
        <Section title={t("guide.trio")} text={<p><Trans i18nKey="guide.trioText" components={{ c: <C /> }} /></p>}>
          <div className="flex items-center gap-5 rounded-xl border border-line p-3" style={{ "--dj-2": "#1c8fad", "--dj-3": "#e0355e", ...trio } as React.CSSProperties}><DjChefferie size={48} /><DjPaiementMobile size={48} /><DjCadeau size={48} /></div>
          <Code text={`.menu { --dj-2: #1c8fad; --dj-3: #e0355e; }`} />
          <Code text={`import "@djotta/icons/palettes.css";\n\n<nav className="dj-sarkiai">…</nav>`} />
        </Section>
        <Section title={t("guide.animate")} text={<p>{t("guide.animateText")}</p>}>
          <Code text={`import { LazyMotion, domAnimation } from "framer-motion";\nimport { DjAnime } from "@djotta/icons/motion";\n\n<LazyMotion features={domAnimation}>\n  <DjAnime icon={DjRobot} effect="trace" size={48} />\n</LazyMotion>`} />
        </Section>
        <Section title={t("guide.loaders")} text={<p><Trans i18nKey="guide.loadersText" components={{ c: <C /> }} /></p>}>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-line p-3" style={trio as React.CSSProperties}>{[DjLoaderAnneau, DjLoaderToile, DjLoaderBalafon, DjLoaderPirogue, DjLoaderCauris, DjLoaderEtincelles, DjLoaderBendskin].map((I, k) => <I key={k} size={36} />)}</div>
          <Code text={`import { DjLoaderToile } from "@djotta/icons";\n\n<DjLoaderToile size={32} title="${t("guide.loading")}" />`} />
        </Section>
        <Section title={t("guide.noReact")} text={<p>{t("guide.noReactText")}</p>}>
          <Code text={`<script type="module">import "@djotta/icons/element";</script>\n<dj-icon name="kora" size="32"></dj-icon>`} />
          <Code text={`import robot from "@djotta/icons/svg/robot.svg";`} />
        </Section>
        <Section title={t("guide.rules")} text={<p>{t("guide.rulesText")}</p>}>
          <ul className={cx("grid gap-x-6 gap-y-1.5 text-[14px] sm:grid-cols-2")}>
            {(t("guide.items", { returnObjects: true }) as string[]).map((x) => <li key={x} className="border-b border-line py-1.5">{x}</li>)}
          </ul>
        </Section>
      </div>
    </div>
  );
}

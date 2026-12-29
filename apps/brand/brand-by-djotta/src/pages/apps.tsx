import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import * as I from "@djotta/icons";
import type { DjottaIcon } from "@djotta/icons";
import { DjAnime } from "@djotta/icons/motion";
import { paletteVars, type Brand } from "@djotta/icons/palettes";
import { EASE, SPRING, Segments, cx } from "../ui/base.tsx";

type Block =
  | { t: "hero"; icon: DjottaIcon; title: string; text: string }
  | { t: "tiles"; items: [DjottaIcon, string][] }
  | { t: "list"; items: [DjottaIcon, string, string][] }
  | { t: "bubbles"; items: [boolean, string][] };
interface App { brand: Brand; name: string; role: string; logo: [string, string]; tools: [DjottaIcon, string][]; tabs: { icon: DjottaIcon; name: string; blocks: Block[] }[]; button: [string, string] }

const APPS: App[] = [
  {
    brand: "sarkiai", name: "SarkiAI", role: "Assistant", logo: ["sarki-light.svg", "sarki-dark.svg"], tools: [[I.DjHistorique, "Historique"], [I.DjReglages, "Réglages"]], button: ["#2E6BE6", "#ffffff"],
    tabs: [
      { icon: I.DjBulle, name: "Discuter", blocks: [{ t: "bubbles", items: [[true, "Traduis « bonne route » en fulfulde."], [false, "Je prépare la phrase et sa prononciation."]] }, { t: "tiles", items: [[I.DjVoix, "Parler"], [I.DjPhoto, "Photo"], [I.DjDocument, "Fichier"], [I.DjBaguette, "Créer"]] }] },
      { icon: I.DjLangues, name: "Langues", blocks: [{ t: "hero", icon: I.DjLettreEng, title: "Nos langues", text: "Écrire avec ɓ, ɗ, ŋ, ɛ et ɔ" }, { t: "list", items: [[I.DjConteur, "Fulfulde", "Nord"], [I.DjNgondo, "Duala", "Littoral"], [I.DjMvet, "Éton", "Centre"]] }] },
      { icon: I.DjCredits, name: "Crédits", blocks: [{ t: "hero", icon: I.DjPieceXaf, title: "Recharger", text: "Dès 250 FCFA" }, { t: "list", items: [[I.DjPaiementMobile, "Paiement mobile", "Orange, MTN"], [I.DjRecuXaf, "Mes reçus", "Voir"]] }] },
    ],
  },
  {
    brand: "sarkiai-enterprise-agent", name: "Enterprise Agent", role: "Logistique", logo: ["sarki-light.svg", "sarki-dark.svg"], tools: [[I.DjNotification, "Alertes"], [I.DjGroupe, "Équipe"]], button: ["#8A6230", "#ffffff"],
    tabs: [
      { icon: I.DjGraphiqueBarres, name: "Suivi", blocks: [{ t: "hero", icon: I.DjPort, title: "Port", text: "2 camions attendent leur bon" }, { t: "list", items: [[I.DjCamionValider, "Camion 14", "Sorti"], [I.DjCamionProgrammer, "Camion 21", "En attente"], [I.DjCamionAlerter, "Camion 08", "À relancer"]] }] },
      { icon: I.DjFlux, name: "Flux", blocks: [{ t: "list", items: [[I.DjEnveloppeIa, "Tri des mails", "Actif"], [I.DjFactureValider, "Contrôle factures", "Actif"], [I.DjContratProgrammer, "Relances contrats", "8 h"]] }, { t: "tiles", items: [[I.DjAjouter, "Créer"], [I.DjModule, "Modules"], [I.DjCleAcces, "Accès"], [I.DjTerminal, "Journal"]] }] },
      { icon: I.DjAgent, name: "Agents", blocks: [{ t: "list", items: [[I.DjPersonneHotesse, "Accueil client", "En ligne"], [I.DjPersonneLivreur, "Livraison", "En ligne"], [I.DjPersonneDeveloppeur, "Support", "Pause"]] }] },
    ],
  },
  {
    brand: "amana", name: "Amana", role: "Assurance", logo: ["amana-light.svg", "amana-dark.svg"], tools: [[I.DjAppel, "Appeler"], [I.DjProfil, "Profil"]], button: ["#1F2A6B", "#ffffff"],
    tabs: [
      { icon: I.DjAccueil, name: "Accueil", blocks: [{ t: "hero", icon: I.DjVoitureValider, title: "Toyota, 12 mois", text: "Attestation valide" }, { t: "tiles", items: [[I.DjVoiture, "Auto"], [I.DjBendskin, "Moto"], [I.DjSanteCoeur, "Santé"], [I.DjMaison, "Maison"]] }] },
      { icon: I.DjAttestation, name: "Contrats", blocks: [{ t: "list", items: [[I.DjAttestation, "Attestation auto", "Valide"], [I.DjMotoProgrammer, "Moto", "Bientôt"], [I.DjFamille, "Famille", "Devis"]] }] },
      { icon: I.DjSinistre, name: "Sinistre", blocks: [{ t: "hero", icon: I.DjSinistre, title: "Déclarer", text: "Trois photos suffisent" }, { t: "list", items: [[I.DjPhotoAjouter, "Ajouter des photos", "0 / 3"], [I.DjLieu, "Lieu de l’accident", "Choisir"], [I.DjSignature, "Signer", "À la fin"]] }] },
    ],
  },
  {
    brand: "xedu", name: "XEdu", role: "Jean École", logo: ["xedu.webp", "xedu.webp"], tools: [[I.DjRecherche, "Chercher"], [I.DjFavori, "Favoris"]], button: ["#5B21E6", "#ffffff"],
    tabs: [
      { icon: I.DjBoussole, name: "Orientation", blocks: [{ t: "hero", icon: I.DjChemin, title: "Après le Probatoire C", text: "Quatre parcours pour vous" }, { t: "list", items: [[I.DjCode, "Informatique", "Fort"], [I.DjStethoscope, "Médecine", "Moyen"], [I.DjEquerre, "Génie civil", "Fort"]] }] },
      { icon: I.DjLivre, name: "Cours", blocks: [{ t: "tiles", items: [[I.DjFormule, "Maths"], [I.DjFiole, "Chimie"], [I.DjGlobe, "Géo"], [I.DjAdn, "SVT"]] }, { t: "list", items: [[I.DjLivreValider, "Les fonctions", "Fini"], [I.DjLivreProgrammer, "Les limites", "Ce soir"]] }] },
      { icon: I.DjDiplome, name: "Bilan", blocks: [{ t: "hero", icon: I.DjTrophee, title: "7 jours de suite", text: "Continuez comme ça" }, { t: "tiles", items: [[I.DjProgression6, "Maths"], [I.DjProgression4, "Français"], [I.DjProgression8, "SVT"], [I.DjProgression3, "Anglais"]] }] },
    ],
  },
  {
    brand: "fada", name: "Fada", role: "Chaînes et direct", logo: ["fada.webp", "fada.webp"], tools: [[I.DjRecherche, "Chercher"], [I.DjTelevisionAntenne, "Diffuser"]], button: ["#0F57E6", "#ffffff"],
    tabs: [
      { icon: I.DjDirect, name: "Direct", blocks: [{ t: "hero", icon: I.DjBalafon, title: "Concert de balafon", text: "En direct maintenant" }, { t: "tiles", items: [[I.DjTele, "Chaînes"], [I.DjRadio, "Radio"], [I.DjFootball, "Sport"], [I.DjClap, "Films"]] }] },
      { icon: I.DjGuide, name: "Programme", blocks: [{ t: "list", items: [[I.DjJournal, "Le journal", "20 h"], [I.DjVeillee, "Contes du soir", "21 h"], [I.DjDanse, "Danses du Ngondo", "22 h"]] }] },
      { icon: I.DjNote, name: "Musique", blocks: [{ t: "hero", icon: I.DjGuitare, title: "Makossa du soir", text: "24 titres" }, { t: "tiles", items: [[I.DjPistePrecedente, "Avant"], [I.DjPause, "Pause"], [I.DjPisteSuivante, "Après"], [I.DjAleatoire, "Mélange"]] }] },
    ],
  },
  {
    brand: "djotta", name: "VCard By Djotta", role: "Carte NFC", logo: ["djotta-light.svg", "djotta-dark.svg"], tools: [[I.DjPartager, "Partager"], [I.DjModifier, "Modifier"]], button: ["#17788F", "#ffffff"],
    tabs: [
      { icon: I.DjCarte, name: "Ma carte", blocks: [{ t: "hero", icon: I.DjNfc, title: "Approchez un téléphone", text: "La fiche s’ouvre toute seule" }, { t: "tiles", items: [[I.DjQrCode, "QR code"], [I.DjAppel, "Appel"], [I.DjEnveloppe, "E-mail"], [I.DjLieu, "Bureau"]] }] },
      { icon: I.DjGraphiqueLigne, name: "Visites", blocks: [{ t: "list", items: [[I.DjCarteChercher, "Vues de la fiche", "38"], [I.DjProfilAjouter, "Contacts ajoutés", "12"], [I.DjLienExterne, "Clics vers le site", "9"]] }] },
      { icon: I.DjNuancier, name: "Style", blocks: [{ t: "tiles", items: [[I.DjTissuLosangeCadre, "Ndop"], [I.DjTissuZigzagBandes, "Toghu"], [I.DjTissuCiblePerles, "Perles"], [I.DjFormeCarreArrondi, "Uni"]] }, { t: "list", items: [[I.DjImageAjouter, "Photo", "Changer"], [I.DjBatiment, "Logo", "Ajouter"]] }] },
    ],
  },
];

const appear = { hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.32, ease: EASE } } };

function Phone({ a, dark }: { a: App; dark: boolean }) {
  const [tab, setTab] = useState(0);
  const { t } = useTranslation();
  const tr = (s: string) => t(s, { ns: "apps", keySeparator: false, nsSeparator: false });
  const surface = dark ? "rgb(18 23 28 / .94)" : "rgb(255 255 255 / .95)";
  const ink = dark ? "#e9edef" : "#0b141a", muted = dark ? "#a9b5bd" : "#53626b";
  return (
    <article className="flex min-w-0 flex-col items-center">
      <div className="relative flex h-[508px] w-full max-w-[262px] flex-col overflow-hidden rounded-[30px] border-[5px] border-[#0b0f12] bg-cover shadow-[0_10px_30px_rgb(10_26_32/.16)] dark:border-[#2b353c]" style={{ ...paletteVars(a.brand, dark ? "dark" : "light"), backgroundImage: `url(./assets/${a.brand}-${dark ? "dark" : "light"}.webp)` }}>
        <header className="flex items-center gap-2 px-3 pb-2.5 pt-4" style={{ background: surface }}>
          <img src={`./assets/logos/${a.logo[dark ? 1 : 0]}`} alt="" className="size-7 shrink-0 object-contain" />
          <div className="min-w-0 flex-1 leading-tight" style={{ color: ink }}><h2 className="truncate text-[14px] font-semibold">{a.name}</h2><p className="truncate text-[12px]" style={{ color: muted }}>{tr(a.role)}</p></div>
          {a.tools.map(([Ic, n]) => <Ic key={n} size={19} title={tr(n)} />)}
        </header>
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.12 } }} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }} className="absolute inset-0 space-y-2 p-2.5">
              {a.tabs[tab].blocks.map((b, k) => {
                if (b.t === "hero") return <motion.div key={k} variants={appear} className="flex items-center gap-3 rounded-2xl p-3" style={{ background: surface }}><DjAnime icon={b.icon} size={44} delay={0.1} /><div style={{ color: ink }}><p className="text-[14px] font-semibold leading-tight">{tr(b.title)}</p><p className="mt-0.5 text-[12px] leading-snug" style={{ color: muted }}>{tr(b.text)}</p></div></motion.div>;
                if (b.t === "tiles") return <motion.div key={k} variants={appear} className="grid grid-cols-4 gap-1.5">{b.items.map(([Ic, n]) => <div key={n} className="flex flex-col items-center gap-1 rounded-xl px-0.5 py-2" style={{ background: surface }}><Ic size={23} /><span className="w-full truncate text-center text-[11.5px]" style={{ color: ink }}>{tr(n)}</span></div>)}</motion.div>;
                if (b.t === "list") return <motion.ul key={k} variants={appear} className="overflow-hidden rounded-2xl" style={{ background: surface }}>{b.items.map(([Ic, n, d]) => <li key={n} className="flex items-center gap-2.5 px-3 py-2"><Ic size={22} /><span className="min-w-0 flex-1 truncate text-[13px] font-medium" style={{ color: ink }}>{tr(n)}</span><span className="text-[12px]" style={{ color: muted }}>{tr(d)}</span></li>)}</motion.ul>;
                return <motion.div key={k} variants={appear} className="space-y-1.5">{b.items.map(([mine, x]) => <p key={x} className={cx("w-fit max-w-[84%] rounded-2xl px-3 py-1.5 text-[13px] leading-snug", mine ? "ml-auto rounded-br-sm" : "rounded-bl-sm")} style={mine ? { background: a.button[0], color: a.button[1] } : { background: surface, color: ink }}>{tr(x)}</p>)}</motion.div>;
              })}
            </motion.div>
          </AnimatePresence>
        </div>
        <nav aria-label={t("appsPage.tabs", { name: a.name })} className="grid grid-cols-3 px-2 pb-2.5 pt-1.5" style={{ background: surface }}>
          {a.tabs.map((g, k) => (
            <button key={g.name} type="button" aria-pressed={k === tab} onClick={() => setTab(k)} className="relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[12px]" style={{ color: k === tab ? undefined : muted, ...(k === tab ? {} : ({ "--dj-2": muted, "--dj-3": muted } as React.CSSProperties)) }}>
              {k === tab && <motion.span layoutId={`nav-${a.brand}`} transition={SPRING} className="absolute inset-0 rounded-xl" style={{ background: dark ? "rgb(255 255 255 / .09)" : "rgb(10 26 32 / .07)" }} />}
              <motion.span className="relative" animate={{ y: k === tab ? -1 : 0, scale: k === tab ? 1.08 : 1 }} transition={SPRING}><g.icon size={21} /></motion.span>
              <span className="relative font-medium">{tr(g.name)}</span>
            </button>
          ))}
        </nav>
      </div>
    </article>
  );
}

export function Apps({ dark }: { dark: boolean }) {
  const [theme, setTheme] = useState<"light" | "dark">(dark ? "dark" : "light");
  const { t } = useTranslation();
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[960px] px-4 pb-12 pt-5">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div><h1 className="text-[24px] font-semibold leading-tight tracking-tight">{t("appsPage.title")}</h1><p className="mt-1 max-w-[62ch] text-[14px] text-muted">{t("appsPage.text")}</p></div>
          <Segments id="apps" label={t("appsPage.theme")} value={theme} onChange={setTheme} options={[{ v: "light", l: <><I.DjThemeClair size={15} /> {t("theme.lightShort")}</> }, { v: "dark", l: <><I.DjThemeSombre size={15} /> {t("theme.darkShort")}</> }]} />
        </div>
        <motion.div initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))] gap-x-3 gap-y-7 lg:grid-cols-3">
          {APPS.map((a) => <motion.div key={a.brand} variants={appear}><Phone a={a} dark={theme === "dark"} /></motion.div>)}
        </motion.div>
      </div>
    </div>
  );
}

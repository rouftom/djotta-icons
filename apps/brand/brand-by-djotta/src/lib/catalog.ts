import { icons, nodes, type IconMeta } from "@djotta/icons/data";

export { icons, nodes };
export type { IconMeta };
export const byId = new Map<string, IconMeta>(icons.map((i) => [i.id, i]));
export const GROUPS: { name: "cameroon" | "africa" | "apps" | "interface"; categories: string[] }[] = [
  { name: "cameroon", categories: ["Cameroun", "Culture", "Motifs tissés", "Instruments", "Cuisine", "Personnes", "Régions du Cameroun"] },
  { name: "africa", categories: ["Monuments", "Pays d’Afrique", "Animaux", "Nature", "Météo", "Monnaies"] },
  { name: "apps", categories: ["Djotta", "Communication", "Commerce", "Transport", "Santé", "École et sciences", "Bureau", "Médias", "Appareils", "Code et IA", "Sécurité", "Maison", "Sport et jeux"] },
  { name: "interface", categories: ["Interface", "Loaders", "Actions", "Flèches", "Mise en page", "États", "Lettres et chiffres", "Formes", "Visages"] },
];
export const ORDER = GROUPS.flatMap((g) => g.categories);
export const byCategory = new Map<string, IconMeta[]>(ORDER.map((c) => [c, icons.filter((i) => i.category === c)]));
/** Icon that stands for each category in the menu. */
export const EMBLEMS: Record<string, string> = {
  Cameroun: "chefferie", Culture: "masque", "Motifs tissés": "tissu-losange-frame", Instruments: "djembe", Cuisine: "marmite", Personnes: "personne-chef", "Régions du Cameroun": "cameroon-centre",
  Monuments: "djenne", "Pays d’Afrique": "africa", Animaux: "elephant", Nature: "baobab", Météo: "eclaircie", Monnaies: "piece-xaf",
  Djotta: "web", Communication: "bulle", Commerce: "boutique", Transport: "bendskin", Santé: "stethoscope", "École et sciences": "toque", Bureau: "document", Médias: "clap", Appareils: "mobile", "Code et IA": "agent-ia", Sécurité: "vaccin-bouclier", Maison: "maison", "Sport et jeux": "football",
  Interface: "curseurs", Loaders: "chargement", Actions: "document-ajouter", Flèches: "fleche-haut-droite", "Mise en page": "page-mosaique", États: "progression-6", "Lettres et chiffres": "lettre-eng", Formes: "forme-hexagone", Visages: "visage-sourire",
};
export const normalize = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ");
const index = icons.map((i) => ({ i, id: i.id, names: [normalize(i.label), normalize(i.labelEn)], all: normalize(`${i.id} ${i.label} ${i.labelEn} ${i.keywords} ${i.category}`) }));

export function search(text: string, category: string | null, actions: boolean): IconMeta[] {
  const terms = normalize(text.trim()).split(/\s+/).filter(Boolean);
  const result = index.filter((e) => (!category || e.i.category === category) && (actions || category === "Actions" || e.i.category !== "Actions") && terms.every((m) => e.all.includes(m)));
  if (!terms.length) return result.map((e) => e.i);
  const score = (e: (typeof index)[number]) => (e.id === terms[0] ? 0 : e.names.includes(terms.join(" ")) ? 0.2 : e.names.some((n) => n.startsWith(terms[0])) ? 1 : e.names.some((n) => n.includes(terms[0])) ? 2 : 3) + (e.i.base ? 0.5 : 0);
  return result.map((e) => [score(e), e.i] as const).sort((a, b) => a[0] - b[0]).map((e) => e[1]);
}

/** Tour score, locked to the jingle: 120 beats per minute, one beat every 2 seconds. */
export const DURATION = 58;
export const BEAT = 0.5;
export const PHASE = 0.012;
/** The six notes of the signature, in seconds after 12 and 54. One per vertex of the web. */
export const NOTES = [0, 0.265, 0.505, 0.885, 1.255, 1.505];
/** Guitar riff of the introduction, repeated every 2 seconds. */
export const RIFF = [0.01, 0.385, 0.755, 1.02, 1.26, 1.51];
/** Scene changes. */
export const CUTS = [0, 7.5, 12, 14, 20, 26, 32, 38, 44, 48, 52, 54] as const;

export const CAMEROON = ["chefferie", "bendskin", "masque-elephant", "call-box", "ngondo", "toghu", "mont-cameroun", "mosquee", "coiffe-plumes", "cathedrale", "palais-foumban", "drapeau-cameroun"];
/** Landmarks and their place on the Africa icon (24 grid), from their real coordinates. */
export const AFRICA: [string, number, number][] = [["chefferie", 10.27, 10.92], ["minaret-agadez", 9.67, 7.89], ["djenne", 6.38, 8.7], ["goree", 3.03, 8.49], ["koutoubia", 5.48, 4.07], ["arc-timgad", 9.27, 3.05], ["pyramides", 15.71, 4.5], ["lalibela", 17.77, 9.2], ["kilimandjaro", 17.34, 13.14], ["baobabs", 19.18, 17.62], ["grand-zimbabwe", 15.65, 17.64], ["montagne-table", 12.39, 21.21]];
export const PERCUSSION_ICONS = ["djembe", "balafon", "tam-tam", "kora", "tambour-aisselle", "gong", "maracas", "nkul"];
export const PERCUSSION_BACKGROUNDS = ["#b5432a", "#17788f", "#f2b632", "#0f7f66", "#f2b632", "#0f7f66", "#b5432a", "#17788f"];
export const HOSTS: [ink: string, background: string][] = [["#ffffff", "#17788f"], ["#0a1a20", "#ffffff"], ["#1b1404", "#ffd23f"], ["#ffffff", "#b3261e"], ["#0b7a5e", "#e9f7f2"], ["#ffffff", "#5b21e6"]];
export const SIZES = [16, 24, 32, 48, 64, 96, 128];
export const STROKES = [1, 1.6, 2.2, 2.8];
export const AI_ICONS = ["reseau-neurones", "generer-image", "generer-code", "langues-africaines", "vision-ia", "reconnaissance-vocale", "base-vectorielle", "generer-3d", "multi-agents", "recherche-augmentee", "carte-graphique", "generer-voix", "memoire-longue", "appel-outil", "chatbot", "generer-musique", "entrainement", "traduire-ia", "terminal", "branche", "ia-privee", "raisonnement"];

/** Captions: instant, translation key, ink, size. */
export type Caption = { t: number; resetKey: string; ink: string; title?: boolean; pill?: string; /** Above the bottom ribbon. */ ribbon?: boolean };
export const CAPTIONS: Caption[] = [
  { t: 0.35, resetKey: "stroke", ink: "#ffffff" },
  { t: 4, resetKey: "detail", ink: "#7fd3e6" },
  { t: 6, resetKey: "accent", ink: "#ffc24d" },
  { t: 7.5, resetKey: "", ink: "" },
  { t: 12.45, resetKey: "title", ink: "#ffffff", title: true },
  { t: 14, resetKey: "cameroon", ink: "#fff3e2", ribbon: true },
  { t: 20, resetKey: "africa", ink: "#231604" },
  { t: 26, resetKey: "people", ink: "#12303a" },
  { t: 32, resetKey: "", ink: "" },
  { t: 38, resetKey: "size", ink: "#0a1a20" },
  { t: 40, resetKey: "strokeWidth", ink: "#0a1a20" },
  { t: 42, resetKey: "three", ink: "#0a1a20" },
  { t: 44, resetKey: "ai", ink: "#ffffff" },
  { t: 48, resetKey: "beat", ink: "#ffffff", pill: "#07272f" },
  { t: 52, resetKey: "", ink: "" },
  { t: 54.5, resetKey: "title", ink: "#ffffff", title: true },
];
export const captionAt = (t: number) => { let k = -1; for (let i = 0; i < CAPTIONS.length && CAPTIONS[i].t <= t; i++) k = i; return k; };

import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import type { IconMeta } from "@djotta/icons/data";
import fr from "./fr.json";
import en from "./en.json";
import appsEn from "./apps.en.json";

export const LANGUAGES = ["fr", "en"] as const;
export type Language = (typeof LANGUAGES)[number];
const STORAGE_KEY = "djotta-language";

/** Saved choice, otherwise the browser language, otherwise French. */
function firstLanguage(): Language {
  try { const l = localStorage.getItem(STORAGE_KEY); if (l === "fr" || l === "en") return l; } catch { /* storage unavailable */ }
  for (const l of navigator.languages ?? [navigator.language]) { const c = l.slice(0, 2); if (c === "fr" || c === "en") return c; }
  return "fr";
}
const applyLanguage = (l: string) => { document.documentElement.lang = l; };
void i18n.use(initReactI18next).init({
  resources: { fr: { translation: fr, applis: {} }, en: { translation: en, applis: appsEn } },
  lng: firstLanguage(),
  fallbackLng: "fr",
  initAsync: false,
  interpolation: { escapeValue: false },
});
applyLanguage(i18n.language);
i18n.on("languageChanged", (l) => { applyLanguage(l); try { localStorage.setItem(STORAGE_KEY, l); } catch { /* setting lasts for this visit */ } });

export const displayName = (i: IconMeta, language: string) => (language === "en" ? i.labelEn : i.label);
export default i18n;

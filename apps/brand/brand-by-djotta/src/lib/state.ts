import { useSyncExternalStore } from "react";
import { palettes, type Brand } from "@djotta/icons/palettes";

export type Palette = "host" | Brand;
export type Theme = "auto" | "light" | "dark";
export type PackageManager = "bun" | "npm" | "pnpm" | "yarn";
export interface Settings { packageManager: PackageManager; palette: Palette; color: string; theme: Theme; size: number; stroke: number; actions: boolean }

const STORAGE_KEY = "djotta-icons-2";
export const DEFAULTS: Settings = { packageManager: "bun", palette: "djotta", color: "", theme: "auto", size: 28, stroke: 2, actions: true };
const read = (): Settings => {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") }; } catch { return DEFAULTS; }
};
let current = read();
const subscribers = new Set<() => void>();
const notify = () => subscribers.forEach((f) => f());
export function update(p: Partial<Settings>) {
  current = { ...current, ...p };
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(current)); } catch { /* storage unavailable: settings last for this visit */ }
  paint();
  notify();
}

const system = matchMedia("(prefers-color-scheme: dark)");
export function isDark(): boolean {
  if (current.theme !== "auto") return current.theme === "dark";
  const t = document.documentElement.dataset.theme;
  return t ? t === "dark" : system.matches;
}
function paint() { document.documentElement.classList.toggle("dark", isDark()); }
paint();
const follow = () => { paint(); notify(); };
system.addEventListener("change", follow);
new MutationObserver(follow).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

const subscribe = (f: () => void) => { subscribers.add(f); return () => subscribers.delete(f); };
export const useSettings = () => useSyncExternalStore(subscribe, () => current);
export const useIsDark = () => useSyncExternalStore(subscribe, isDark);

/** Three colors of a palette. "host": the app text color, the library default. */
export function getTints(palette: Palette, color: string, dark: boolean): [string, string, string] | null {
  if (palette === "host") return color ? [color, color, color] : null;
  return palettes[palette][dark ? "dark" : "light"];
}
export function tintStyle(t: [string, string, string] | null): React.CSSProperties {
  return t ? ({ color: t[0], "--dj-2": t[1], "--dj-3": t[2] } as React.CSSProperties) : {};
}

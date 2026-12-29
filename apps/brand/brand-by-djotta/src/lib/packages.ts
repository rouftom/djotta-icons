import type { PackageManager } from "./state.ts";

export const PACKAGE_MANAGERS = ["bun", "npm", "pnpm", "yarn"] as const satisfies readonly PackageManager[];
/** Install command for the chosen package manager. */
export const installCommand = (p: PackageManager, target: string) => `${p} ${p === "npm" ? "install" : "add"} ${p === "yarn" && target.startsWith(".") ? "file:" : ""}${target}`;

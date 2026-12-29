#!/usr/bin/env node
// Moves a project from @djotta/icons 1.x (French names) to 2.x (English names).
//   node v2.mjs ./src          shows what would change
//   node v2.mjs ./src --write  changes the files
// Only files that mention @djotta/icons, <dj-icon> or DjIcon are read.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

const names = JSON.parse(readFileSync(new URL("./v2.json", import.meta.url), "utf8"));
const component = (id) => "Dj" + id.split("-").map((m) => m[0].toUpperCase() + m.slice(1)).join("");
const components = new Map(Object.entries(names).map(([a, b]) => [component(a), component(b)]));
components.set("DjAnime", "DjAnimated");
const EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".html", ".vue", ".svelte", ".astro", ".md", ".mdx"]);
const target = process.argv[2], write = process.argv.includes("--write");
if (!target || target.startsWith("--")) { console.error("Usage: node v2.mjs <file or folder> [--write]"); process.exit(1); }

function* walk(p) {
  if (statSync(p).isFile()) { yield p; return; }
  for (const f of readdirSync(p, { withFileTypes: true })) {
    if (f.name === "node_modules" || f.name === "dist" || f.name.startsWith(".")) continue;
    const q = join(p, f.name);
    if (f.isDirectory()) yield* walk(q);
    else if (EXTENSIONS.has(extname(f.name))) yield q;
  }
}
let files = 0, total = 0;
for (const f of walk(target)) {
  const before = readFileSync(f, "utf8");
  if (!/@djotta\/icons|<dj-icon|DjIcon/.test(before)) continue;
  let n = 0;
  const swap = (id) => (Object.hasOwn(names, id) ? (n++, names[id]) : id);
  // One pass per form: some 1.x names now belong to another icon, a second pass would rename them twice.
  const after = before
    .replace(/\bDj[A-Z0-9][A-Za-z0-9]*\b/g, (c) => (components.has(c) ? (n++, components.get(c)) : c))
    .replace(/(@djotta\/icons\/(?:icons|svg)\/)([a-z0-9-]+)/g, (_, p, id) => p + swap(id))
    .replace(/((?:<dj-icon|<DjIcon)\b[^>]*?\bname=["'])([a-z0-9-]+)/g, (_, p, id) => p + swap(id));
  if (after === before) continue;
  files++; total += n;
  console.log(`${write ? "updated" : "would update"} ${f}: ${n}`);
  if (write) writeFileSync(f, after);
}
console.log(`${total} names in ${files} files.${write || !total ? "" : " Add --write to apply."}`);
console.log("Names kept in variables or a database are not covered: look them up in v2.json.");

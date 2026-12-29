// Builds dist/ from data/icons.json: one module per icon (only imported icons weigh on the app), the SVGs and the types.
import { cp, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { toSvg } from "../src/core.js";
import { palettes } from "../src/palettes.js";

type Icon = { id: string; l: string; e: string; k: string; c: string; a?: string; b?: string; n: [string, number, 0 | 1 | 2, unknown?][] };
const R = join(import.meta.dir, "..");
const D = join(R, "dist");
const icons: Icon[] = await Bun.file(join(R, "data/icons.json")).json();
export const componentName = (id: string) => "Dj" + id.split("-").map((m) => m[0].toUpperCase() + m.slice(1)).join("");

const seen = new Set<string>();
for (const { id } of icons) {
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id)) throw new Error(`Invalid name: ${id}`);
  const n = componentName(id);
  if (seen.has(n)) throw new Error(`Duplicate name: ${n}`);
  seen.add(n);
}

await rm(D, { recursive: true, force: true });
await mkdir(join(D, "icons"), { recursive: true });
await mkdir(join(D, "svg"), { recursive: true });
for (const f of ["core.js", "core.d.ts", "create.js", "loader.js", "icon.d.ts", "dynamic.js", "dynamic.d.ts", "motion.js", "motion.d.ts", "element.js", "element.d.ts", "palettes.js", "palettes.d.ts"])
  await cp(join(R, "src", f), join(D, f));

await Promise.all(
  icons.flatMap((i) => [
    Bun.write(join(D, "icons", `${i.id}.js`), `${i.n.some((n) => n[3]) ? `import{createDjottaLoader as create}from"../loader.js"` : `import{createDjottaIcon as create}from"../create.js"`};\nexport default /* @__PURE__ */ create(${JSON.stringify(componentName(i.id))},${JSON.stringify(i.n)});\n`),
    Bun.write(join(D, "svg", `${i.id}.svg`), toSvg(i.n as never) + "\n"),
  ]),
);
const sorted = [...icons].sort((a, b) => (a.id < b.id ? -1 : 1));
await Bun.write(join(D, "index.js"), `export{createDjottaIcon}from"./create.js";\n` + sorted.map((i) => `export{default as ${componentName(i.id)}}from"./icons/${i.id}.js";`).join("\n") + "\n");
await Bun.write(
  join(D, "index.d.ts"),
  `import type { DjottaIcon } from "./icon.js";\nimport type { IconNode } from "./core.js";\nexport type { DjottaIcon, DjottaIconProps } from "./icon.js";\nexport type { IconNode, IconOptions } from "./core.js";\nexport declare function createDjottaIcon(name: string, node: IconNode): DjottaIcon;\n` +
    sorted.map((i) => `/** ${i.l} / ${i.e} */\nexport declare const ${componentName(i.id)}: DjottaIcon;`).join("\n") + "\n",
);
const meta = icons.map(({ id, l, e, k, c, a, b }) => ({ id, component: componentName(id), label: l, labelEn: e, keywords: k, category: c, ...(a && { app: a }), ...(b && { base: b }) }));
await Bun.write(join(D, "data.js"), `export const nodes=${JSON.stringify(Object.fromEntries(icons.map((i) => [i.id, i.n])))};\nexport const icons=${JSON.stringify(meta)};\n`);
await Bun.write(
  join(D, "data.d.ts"),
  `import type { IconNode } from "./core.js";\nexport type IconName =\n${sorted.map((i) => `  | "${i.id}"`).join("\n")};\nexport interface IconMeta { id: IconName; component: string; label: string; labelEn: string; keywords: string; category: string; app?: string; base?: IconName }\nexport declare const nodes: Record<string, IconNode>;\nexport declare const icons: IconMeta[];\n`,
);
const css = Object.entries(palettes).map(([n, p]) => `.dj-${n}{color:${p.light[0]};--dj-2:${p.light[1]};--dj-3:${p.light[2]}}\n.dark .dj-${n},[data-theme=dark] .dj-${n},.dj-${n}.dj-dark{color:${p.dark[0]};--dj-2:${p.dark[1]};--dj-3:${p.dark[2]}}`).join("\n");
await Bun.write(join(D, "palettes.css"), css + "\n");
console.log(`${icons.length} icons written to dist/`);

import { cp, rm } from "node:fs/promises";
import tailwind from "bun-plugin-tailwind";
const R = import.meta.dir;
await rm(`${R}/dist`, { recursive: true, force: true });
const r = await Bun.build({
  entrypoints: [`${R}/index.html`],
  outdir: `${R}/dist`,
  plugins: [tailwind],
  splitting: true,
  minify: true,
  publicPath: "./",
  naming: { chunk: "[name]-[hash].[ext]", asset: "[name]-[hash].[ext]" },
  define: { "process.env.NODE_ENV": '"production"' },
});
if (!r.success) { console.error(r.logs); process.exit(1); }
// public/ is the web root: public/assets/* lands in dist/assets/*.
await cp(`${R}/public`, `${R}/dist`, { recursive: true });
for (const o of r.outputs) if (o.size > 20_000) console.log(o.path.replace(R, "."), Math.round(o.size / 1024), "Ko");

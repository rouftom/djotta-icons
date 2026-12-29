import { expect, test } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as html } from "react-dom/server";
import { DjLoaderRing, DjRobot, DjNdop } from "../dist/index.js";
import DjMask from "../dist/icons/mask.js";
import { DjIcon } from "../dist/dynamic.js";
import { DjAnimated } from "../dist/motion.js";
import { icons, nodes } from "../dist/data.js";
import { toSvg } from "../dist/core.js";
import * as lib from "../dist/index.js";

test("the library holds at least 2000 icons, without duplicates", () => {
  expect(icons.length).toBeGreaterThanOrEqual(2000);
  expect(new Set(icons.map((i) => i.id)).size).toBe(icons.length);
  expect(new Set(Object.values(nodes).map((n) => JSON.stringify(n))).size).toBe(icons.length);
});
test("every icon has an exported component and paths inside the grid", () => {
  for (const i of icons) {
    expect((lib as Record<string, unknown>)[i.component]).toBeDefined();
    for (const [d, w] of nodes[i.id]) {
      expect(d).toMatch(/^M[-\d. MLCZ]+$/);
      const v = d.match(/-?\d*\.?\d+/g)!.map(Number);
      expect(Math.min(...v)).toBeGreaterThanOrEqual(-3);
      expect(Math.max(...v)).toBeLessThanOrEqual(27);
      expect(w).toBeLessThan(4);
    }
  }
});
test("by default the icon takes the host app text color", () => {
  const s = html(h(DjRobot));
  expect(s).toContain('stroke="currentColor"');
  expect(s).toContain("var(--dj-3, currentColor)");
  expect(s).not.toMatch(/#[0-9a-f]{6}/i);
  expect(s).toContain('aria-hidden="true"');
});
test("size, color, accent, strokeWidth, className and title", () => {
  const s = html(h(DjNdop, { size: 40, color: "red", accent: "gold", strokeWidth: 1, className: "x", title: "Ndop" }));
  expect(s).toContain('width="40"');
  expect(s).toContain('stroke="red"');
  expect(s).toContain('fill="gold"');
  expect(s).toContain('class="x"');
  expect(s).toContain("<title>Ndop</title>");
  expect(s).toContain('role="img"');
  expect(s).not.toContain("aria-hidden");
});
test("absolute stroke width: same on-screen stroke at 48 px", () => {
  const e = (s: string) => Number(s.match(/stroke-width="([\d.]+)"/)![1]);
  const a = html(h(DjMask, { size: 24 })), b = html(h(DjMask, { size: 48, absoluteStrokeWidth: true }));
  expect(e(b)).toBeCloseTo(e(a) / 2, 1);
});
test("loaders are animated, and freeze on demand", () => {
  const s = html(h(DjLoaderRing, { size: 32 }));
  expect(s).toContain("<animateTransform");
  expect(s).toContain('repeatCount="indefinite"');
  expect(s).toContain("currentColor");
  expect(html(h(DjIcon, { name: "loader-ring", size: 32 }))).toBe(s);
  expect(html(h(DjLoaderRing, { animated: false }))).not.toContain("<animate");
  for (const i of icons.filter((x) => x.category === "Loaders")) {
    const svg = toSvg(nodes[i.id]);
    expect(svg).toMatch(/<animate/);
    expect(toSvg(nodes[i.id], { animated: false })).not.toMatch(/<animate|dasharray/);
    for (const [, , , x] of nodes[i.id]) for (const [, a] of x?.m ?? []) {
      const n = a.values.split(";").length;
      if (a.keyTimes) expect(a.keyTimes.split(";").length).toBe(n);
      if (a.keySplines) expect(a.keySplines.split(";").length).toBe(n - 1);
      if (a.attributeName === "d") expect(new Set(a.values.split(";").map((v) => v.replace(/[^A-Z]/g, ""))).size).toBe(1);
    }
  }
});
test("names and data are in English", async () => {
  const old = await Bun.file(`${import.meta.dir}/../migration/v2.json`).json() as Record<string, string>;
  const ids = new Set<string>(icons.map((i) => i.id)), renamed = new Set(Object.values(old));
  for (const [a, b] of Object.entries(old)) {
    expect(ids.has(b)).toBe(true);
    if (!renamed.has(a)) expect(ids.has(a)).toBe(false);
  }
  for (const i of icons) if (i.category !== "Letters and digits") expect(`${i.label} ${i.keywords} ${i.category}`).toMatch(/^[\x20-\x7e]+$/);
});
test("DjIcon by name, with a fallback", () => {
  expect(html(h(DjIcon, { name: "robot" }))).toBe(html(h(DjRobot)));
  expect(html(h(DjIcon, { name: "unknown", fallback: "?" }))).toBe("?");
});
test("DjAnimated renders the icon, toSvg escapes the title", () => {
  expect(html(h(DjAnimated, { icon: DjRobot }))).toContain("<svg");
  expect(toSvg(nodes.robot, { title: '"<b>' })).toContain("&quot;&lt;b&gt;");
});
test("importing a single icon does not bundle the others", async () => {
  const f = `${import.meta.dir}/.one.js`;
  await Bun.write(f, `export { DjRobot } from "../dist/index.js";`);
  const r = await Bun.build({ entrypoints: [f], minify: true, external: ["react"] });
  await Bun.file(f).delete();
  const kb = (await r.outputs[0].text()).length / 1024;
  expect(kb).toBeLessThan(4);
});

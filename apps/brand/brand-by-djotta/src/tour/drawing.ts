import { icons, nodes } from "../lib/catalog.ts";

export type G = CanvasRenderingContext2D;
export type Trio = [string, string, string];
export const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** Timeline from 0 to 1 between two instants. */
export const av = (t: number, a: number, duration: number) => clamp((t - a) / duration);
export const easeOut = (x: number) => 1 - (1 - x) ** 3;
export const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const easeBack = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2);
export const mix = (a: number, b: number, x: number) => a + (b - a) * x;

const pathCache = new Map<string, Path2D>();
const pathOf = (d: string) => { let p = pathCache.get(d); if (!p) pathCache.set(d, (p = new Path2D(d))); return p; };
const probe = document.createElementNS("http://www.w3.org/2000/svg", "path");
const segmentCache = new Map<string, { p: Path2D; l: number }[]>();
const outline = (d: string) => {
  let m = segmentCache.get(d);
  if (!m) { m = d.split(/(?=M)/).map((s) => { probe.setAttribute("d", s); return { p: new Path2D(s), l: probe.getTotalLength() }; }); segmentCache.set(d, m); }
  return m;
};
export interface Options { c: Trio; stroke?: number; alpha?: number; rotate?: number; ex?: number; ey?: number; /** Drawing timeline, per role. */ trace?: [number, number, number] }
/** Draws an icon from the library, centered on x, y. */
export function icon(g: G, id: string, x: number, y: number, size: number, o: Options) {
  const n = nodes[id];
  if (!n || size < 0.5 || o.alpha === 0) return;
  g.save();
  g.translate(x, y);
  if (o.rotate) g.rotate(o.rotate);
  const k = size / 24;
  g.scale(k * (o.ex ?? 1), k * (o.ey ?? 1));
  g.translate(-12, -12);
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  g.lineCap = g.lineJoin = "round";
  for (const [d, w, r] of n) {
    const p = o.trace ? o.trace[r] : 1;
    if (p <= 0) continue;
    if (!w) { const a = g.globalAlpha; g.globalAlpha = a * p; g.fillStyle = o.c[r]; g.fill(pathOf(d), "evenodd"); g.globalAlpha = a; continue; }
    g.strokeStyle = o.c[r];
    g.lineWidth = (w * (o.stroke ?? 2)) / 2;
    if (p >= 1) g.stroke(pathOf(d));
    else { for (const m of outline(d)) { g.setLineDash([m.l * p, m.l + 9]); g.stroke(m.p); } g.setLineDash([]); }
  }
  g.restore();
}
export function hexagon(g: G, x: number, y: number, r: number) {
  g.beginPath();
  for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i - Math.PI / 2; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); }
  g.closePath();
}
export function dot(g: G, x: number, y: number, r: number) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); }
export function ripple(g: G, x: number, y: number, r: number, p: number, color: string, width: number) {
  if (p <= 0 || p >= 1) return;
  g.save(); g.globalAlpha *= (1 - p) ** 1.5; g.strokeStyle = color; g.lineWidth = width * (1 - p * 0.6); dot(g, x, y, r * easeOut(p)); g.stroke(); g.restore();
}
export function text(g: G, s: string, x: number, y: number, px: number, color: string, o: { weight?: number; mono?: boolean; alpha?: number; max?: number } = {}) {
  g.save();
  const font = (n: number) => `${o.weight ?? 600} ${n}px ${o.mono ? 'ui-monospace, "SF Mono", Menlo, Consolas, monospace' : "Poppins, system-ui, sans-serif"}`;
  g.font = font(px);
  if (o.max) { const l = g.measureText(s).width; if (l > o.max) g.font = font((px * o.max) / l); }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = color;
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  g.fillText(s, x, y); g.restore();
}

/** Sheet of every icon at small size, prepared by segmentCache during the introduction, one image per icon. */
export class Sheet {
  static CELL = 56;
  readonly order: string[];
  private canvas = document.createElement("canvas");
  private g: G;
  private columns: number;
  private done = 0;
  constructor(private colors: Trio, first: string) {
    let s = 7;
    const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const shuffle = (l: string[]) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    const featured = new Set(["Cameroun", "Culture", "Monuments", "Animaux", "Cuisine", "Instruments", "Personnes", "Code et IA"]);
    const roots = icons.filter((i) => !i.base && i.id !== first);
    this.order = [first, ...shuffle(roots.filter((i) => featured.has(i.category)).map((i) => i.id)), ...shuffle(roots.filter((i) => !featured.has(i.category)).map((i) => i.id)), ...shuffle(icons.filter((i) => i.base).map((i) => i.id))];
    this.columns = Math.ceil(Math.sqrt(this.order.length));
    this.canvas.width = this.columns * Sheet.CELL;
    this.canvas.height = Math.ceil(this.order.length / this.columns) * Sheet.CELL;
    this.g = this.canvas.getContext("2d")!;
  }
  advance(n: number) {
    const C = Sheet.CELL, finished = Math.min(this.order.length, this.done + n);
    for (; this.done < finished; this.done++) icon(this.g, this.order[this.done], (this.done % this.columns) * C + C / 2, Math.floor(this.done / this.columns) * C + C / 2, C - 4, { c: this.colors });
  }
  place(g: G, rank: number, x: number, y: number, t: number) {
    if (rank >= this.done) this.advance(rank - this.done + 1);
    const C = Sheet.CELL;
    g.drawImage(this.canvas, (rank % this.columns) * C, Math.floor(rank / this.columns) * C, C, C, x - t / 2, y - t / 2, t, t);
  }
}

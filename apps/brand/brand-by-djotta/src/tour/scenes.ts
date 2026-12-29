import { nodes, byCategory } from "../lib/catalog.ts";
import { AFRICA, CAMEROON, CUTS, HOSTS, AI_ICONS, NOTES, PERCUSSION_ICONS, PERCUSSION_BACKGROUNDS, PHASE, RIFF, SIZES, BEAT, STROKES } from "./score.ts";
import { Sheet, av, clamp, easeOut, easeBack, hexagon, icon, easeInOut, mix, ripple, dot, text, easeOutExpo, type G, type Trio } from "./drawing.ts";

export interface Scene { g: G; t: number; W: number; H: number; reducedMotion: boolean; label: (id: string) => string; terms: { icons: string; cart: string; color: string }; format: (n: number) => string }
const PETROL = "#0c4454", NIGHT = "#07272f";
const LIGHT: Trio = ["#ffffff", "#7fd3e6", "#ffc24d"];
const sheet = new Sheet(LIGHT, "chefferie");
export const TOTAL = sheet.order.length;
export const prepare = (n = 60) => sheet.advance(n);
/** Rank of the current beat since an instant, and progress inside that beat. */
const beatAt = (t: number, start: number, step = BEAT) => { const x = Math.max(0, (t - start - PHASE) / step), k = Math.floor(x + 1e-6); return { k, f: clamp(x - k), s: (x - k) * step }; };
/** Small impact on each beat, from 1 to 0. */
const impact = (s: number, d = 0.28) => (1 - clamp(s / d)) ** 2;
const side = (W: number, H: number) => Math.min(W * 1.1, H);

/* 0: one stroke, one detail, one accent. */
function stroke({ g, t, W, H }: Scene) {
  const S = side(W, H) * 0.6, x = W / 2, y = H * 0.41, p = S / 24, finished = 1 - av(t, 6.9, 0.6);
  g.save(); g.strokeStyle = "#ffffff"; g.lineWidth = 1;
  for (let i = 0; i <= 24; i++) {
    const a = easeOut(av(t, Math.abs(i - 12) * 0.03, 0.8)), v = (i - 12) * p, l = (S / 2) * a;
    g.globalAlpha = (i % 6 ? 0.09 : 0.2) * finished * a;
    g.beginPath(); g.moveTo(x + v, y - l); g.lineTo(x + v, y + l); g.moveTo(x - l, y + v); g.lineTo(x + l, y + v); g.stroke();
  }
  g.restore();
  for (let m = 0; m < 4; m++) for (let i = 0; i < 6; i++) { const n = m * 6 + i, gx = ((n * 7) % 5) * 6 - 12, gy = ((n * 3) % 5) * 6 - 12; ripple(g, x + gx * p, y + gy * p, p * 1.7, av(t, m * 2 + RIFF[i], 0.7) * (finished > 0 ? 1 : 0), LIGHT[n % 3], 2); }
  icon(g, "chefferie", x, y, S, { c: LIGHT, trace: [easeInOut(av(t, 0.38, 3.3)), easeInOut(av(t, 4, 1.5)), easeInOut(av(t, 6, 0.9))] });
}

/* 1: the zoom out. On each beat the grid steps back, down to the whole library. */
let wallCache: { W: number; H: number; cells: [number, number][]; cell: number } | null = null;
function wall(W: number, H: number) {
  if (wallCache?.W === W && wallCache.H === H) return wallCache;
  const odd = (n: number) => n + (n % 2 ? 0 : 1);
  const columns = odd(Math.ceil(Math.sqrt((TOTAL * W) / H))), rows = odd(Math.ceil(TOTAL / columns));
  const cells: [number, number][] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) cells.push([i - (columns - 1) / 2, j - (rows - 1) / 2]);
  const r = H / W, d = ([i, j]: [number, number]) => Math.max(Math.abs(i) * r, Math.abs(j)) + (Math.abs(i) * r + Math.abs(j)) * 0.12;
  cells.sort((a, b) => d(a) - d(b));
  return (wallCache = { W, H, cells, cell: Math.max(W / columns, H / rows) });
}
function zoomOut({ g, t, W, H, reducedMotion, terms, format }: Scene) {
  const { cells, cell } = wall(W, H), b = beatAt(t, 7.5), S = side(W, H) * 0.6;
  const q = reducedMotion ? av(t, 7.5, 4) : clamp((b.k + easeOutExpo(b.f)) / 8), n = Math.round(Math.exp(Math.log(TOTAL) * q));
  const c = Math.exp(mix(Math.log(S / 0.66), Math.log(cell), q)), shrink = av(t, 11.5, 0.5) ** 3, x0 = W / 2, y0 = mix(H * 0.41, H / 2, easeOut(clamp(q * 3)));
  const size = c * 0.66 * (1 - shrink * 0.7), spin = shrink * 1.6, co = Math.cos(spin), si = Math.sin(spin), density = (W * H) / (c * c), fr = Math.max(n * 1.6, density * 2.2), visibleCount = Math.min(TOTAL, Math.ceil(fr)), count = q >= 1 ? TOTAL : Math.min(TOTAL, Math.max(n, Math.round(density))), enter = av(t, 7.5, 0.4);
  for (let r = 0; r < visibleCount; r++) {
    const [i, j] = cells[r];
    let dx = i * c, dy = j * c;
    if (Math.abs(dx) > W / 2 + c || Math.abs(dy) > H / 2 + c + 40) continue;
    const e = r === 0 ? 1 : easeBack(clamp((fr - r) / (fr * 0.4))) * (r < 40 ? easeBack(clamp(enter * 1.6 - r * 0.015)) : 1);
    if (e <= 0) continue;
    if (shrink) { const k = 1 - shrink; [dx, dy] = [(dx * co - dy * si) * k, (dx * si + dy * co) * k]; }
    if (size > 60) icon(g, sheet.order[r], x0 + dx, y0 + dy, size * e, { c: LIGHT });
    else sheet.place(g, r, x0 + dx, y0 + dy, size * e);
  }
  const s = `${format(count)} ${terms.icons}`, px = side(W, H) * 0.088, a = av(t, 8, 0.3) * (1 - av(t, 11.55, 0.25));
  g.save(); g.globalAlpha = a; g.font = `700 ${px}px Poppins, system-ui, sans-serif`;
  const l = g.measureText(`${format(TOTAL)} ${terms.icons}`).width + px * 1.3, h = px * 1.75, y = H * 0.86;
  g.fillStyle = PETROL; g.beginPath(); g.roundRect(W / 2 - l / 2, y - h / 2, l, h, h / 2); g.fill(); g.restore();
  text(g, s, W / 2, y + px * 0.05, px * (1 + (reducedMotion ? 0 : impact(b.s) * 0.05)), "#ffffff", { weight: 700, alpha: a });
}

/* 2 and 11: the web. One note, one vertex. */
const VERTICES = [[12, 2.32], [20.38, 7.16], [20.38, 16.84], [12, 21.68], [3.62, 16.84], [3.62, 7.16]];
function web(sc: Scene, start: number) {
  const { g, t, W, H } = sc, S = side(W, H) * 0.48, k = S / 24, x = W / 2, y = H * 0.36, X = (v: number) => x + (v - 12) * k, u = t - start;
  const e = easeBack(av(u, -0.12, 0.5)), Y = (v: number) => y + (v - 12) * k;
  g.save(); g.translate(x, y); g.scale(mix(0.7, 1, e), mix(0.7, 1, e)); g.translate(-x, -y); g.lineCap = g.lineJoin = "round";
  for (let i = 0; i < 6; i++) {
    const p = easeOutExpo(av(u, NOTES[i], 0.55)); if (p <= 0) continue;
    const [ax, ay] = VERTICES[i], [bx, by] = VERTICES[(i + 1) % 6];
    g.strokeStyle = LIGHT[1]; g.lineWidth = 1.07 * k; g.beginPath(); g.moveTo(X(12 + (ax - 12) * 0.18), Y(12 + (ay - 12) * 0.18)); g.lineTo(X(mix(12, ax, 0.18 + 0.74 * p)), Y(mix(12, ay, 0.18 + 0.74 * p))); g.stroke();
    g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(X(mix(12, ax, 0.62)), Y(mix(12, ay, 0.62))); g.lineTo(X(mix(12, mix(ax, bx, p), 0.62)), Y(mix(12, mix(ay, by, p), 0.62))); g.stroke();
    g.strokeStyle = LIGHT[0]; g.lineWidth = 2.15 * k; g.beginPath(); g.moveTo(X(ax), Y(ay)); g.lineTo(X(mix(ax, bx, p)), Y(mix(ay, by, p))); g.stroke();
  }
  g.fillStyle = LIGHT[2]; dot(g, x, y, 1.94 * k * easeBack(av(u, 0, 0.35))); g.fill();
  for (let i = 0; i < 6; i++) { const [ax, ay] = VERTICES[i], p = av(u, NOTES[i], 0.5); if (p > 0) { g.fillStyle = LIGHT[2]; dot(g, X(ax), Y(ay), 1.75 * k * easeBack(p) * (1 + impact(u - NOTES[i], 0.45) * 0.5)); g.fill(); ripple(g, X(ax), Y(ay), 6 * k, av(u, NOTES[i], 0.9), LIGHT[2], 0.5 * k); } }
  const full = av(u, 1.75, 0.9); ripple(g, x, y, 17 * k, full, LIGHT[1], 0.6 * k);
  g.restore();
}

/* 3: Cameroon, one icon per beat, between two woven borders. */
const BORDERS = ["tissu-losange-bandes", "tissu-zigzag-cadre", "tissu-araignee-losange", "tissu-croix-cadre", "tissu-etoile-losange", "tissu-damier-cadre", "tissu-double-losange-cadre", "tissu-spirale-losange"];
function cameroon({ g, t, W, H, reducedMotion, label }: Scene) {
  const c: Trio = ["#fff3e2", "#ffb98a", "#ffd23f"], b = beatAt(t, 14), i = Math.min(b.k, CAMEROON.length - 1), f = b.k > i ? 1 : b.f, m = reducedMotion ? 1 : easeOutExpo(clamp(f * 1.5)), S = side(W, H) * 0.42, y = H * 0.385;
  const band = H * 0.1, shift = (b.k + easeOutExpo(b.f)) * band * 0.6;
  for (let k = -2; k < W / band + 3; k++) for (const [row, direction] of [[band * 0.62, 1], [H - band * 0.62, -1]] as const) { const n = Math.floor((shift * direction) / (band * 1.12)), x = (k + 0.5) * band * 1.12 - ((shift * direction) % (band * 1.12)); icon(g, BORDERS[(((k + n) % 8) + 8) % 8], x, row, band * 0.86, { c, alpha: 0.42 }); }
  for (let k = i - 3; k <= i + 3; k++) {
    if (k < 0 || k >= CAMEROON.length) continue;
    const d = k - i + (1 - m), pr = Math.max(0, 1 - Math.abs(d)), T = S * mix(0.4, 1 + (reducedMotion ? 0 : impact(b.s) * 0.07), pr), x = W / 2 + Math.sign(d) * Math.abs(d) ** 0.92 * S * 0.98;
    icon(g, CAMEROON[k], x, y, T, { c, alpha: mix(0.34, 1, pr) * av(t, 13.9 + Math.abs(k - i) * 0.05, 0.3) });
  }
  text(g, label(CAMEROON[i]), W / 2, y + S * 0.64, side(W, H) * 0.046, c[2], { max: W * 0.86 });
}

/* 4: Africa, each landmark in its real place. */
const COASTS = nodes["africa"][0][0], ISLAND = nodes["africa"][1][0];
let continent: Path2D[] | null = null;
function africa({ g, t, W, H, reducedMotion, label }: Scene) {
  const b = beatAt(t, 20), z = reducedMotion ? 1 : mix(2.5, 1, easeInOut(av(t, 20.05, 2.6))), S = Math.min(W * 0.95, H * 0.74) * z, k = S / 24, [, cx, cy] = AFRICA[0], v = (z - 1) / 1.5;
  const x0 = W / 2 - (cx - 12) * k * v, y0 = H * 0.405 - (cy - 12) * k * v, ink: Trio = ["#231604", "#8a2f17", "#b5432a"];
  continent ??= [new Path2D(COASTS), new Path2D(ISLAND)];
  g.save(); g.translate(x0, y0); g.scale(k, k); g.translate(-12, -12); g.lineJoin = g.lineCap = "round";
  g.fillStyle = "#ffd873"; g.fill(continent[0]); g.strokeStyle = "#231604"; g.lineWidth = 0.42; g.stroke(continent[0]); g.lineWidth = 0.9; g.stroke(continent[1]); g.restore();
  for (let i = 0; i < AFRICA.length; i++) {
    const [id, ax, ay] = AFRICA[i], s = t - 20 - PHASE - i * BEAT; if (s < 0) break;
    const e = easeBack(av(s, 0, 0.36)), x = x0 + (ax - 12) * k, y = y0 + (ay - 12) * k, latest = i === Math.min(b.k, AFRICA.length - 1), r = Math.min(W * 0.95, H * 0.74) * (latest ? 0.09 : 0.062) * e * (1 + (latest && !reducedMotion ? impact(s) * 0.15 : 0));
    ripple(g, x, y, r * 3, av(s, 0, 0.8), "#8a2f17", 3);
    g.fillStyle = latest ? "#231604" : "#fff6dc"; dot(g, x, y, r); g.fill();
    icon(g, id, x, y, r * 1.36, { c: latest ? ["#fff6dc", "#ffd873", "#ff9d5c"] : ink });
  }
  const veil = g.createLinearGradient(0, H * 0.76, 0, H * 0.8); veil.addColorStop(0, "rgb(242 182 50 / 0)"); veil.addColorStop(1, "#f2b632"); g.fillStyle = veil; g.fillRect(0, H * 0.76, W, H * 0.24);
  text(g, label(AFRICA[Math.min(b.k, AFRICA.length - 1)][0]), W / 2, H * 0.825, side(W, H) * 0.042, "#8a2f17", { max: W * 0.86 });
}

/* 5: people walk by and dance on the beat. */
const peopleIcons = (byCategory.get("Personnes") ?? []).map((i) => i.id);
function parade({ g, t, W, H, reducedMotion }: Scene) {
  const c: Trio = ["#12303a", "#b5432a", "#0f7f9c"], rows = W > H ? 3 : 5, zone = H * 0.79, h = zone / rows, T = h * 0.76, step = T * 1.2, u = (t - 26) / BEAT;
  for (let r = 0; r < rows; r++) {
    const direction = r % 2 ? -1 : 1, arrive = (1 - easeOutExpo(av(t, 25.95 + r * 0.12, 0.8))) * W * 1.1 * direction, off = (t - 26) * step * 0.5 * direction, n = Math.ceil(W / step) + 2, base = Math.floor(off / step);
    for (let k = -1; k < n; k++) {
      const id = peopleIcons[(((k + base + r * 13) % peopleIcons.length) + peopleIcons.length) % peopleIcons.length], x = (k + 0.5) * step - (off - base * step) + arrive, parity = (k + base + r) & 1, jump = reducedMotion ? 0 : Math.abs(Math.sin(Math.PI * (u + (parity ? 0.5 : 0)))), squash = reducedMotion ? 0 : (1 - jump) ** 6 * 0.08;
      icon(g, id, x, h * (r + 0.56) - jump * T * 0.11 + squash * T * 0.5, T, { c, ex: 1 + squash, ey: 1 - squash });
    }
  }
}

/* 6: the color comes from the app. */
const ROW_ICONS = ["accueil", "recherche", "aimer", "paiement-mobile", "livraison", "notification", "profil"];
function host(sc: Scene) {
  const { g, t, W, H, reducedMotion, terms } = sc, b = beatAt(t, 32, 1), i = Math.min(b.k, HOSTS.length - 1), x = W / 2, y = H * 0.34, D = Math.hypot(W, H), S = side(W, H);
  const draw = (k: number, s: number) => {
    const [ink, background] = HOSTS[k], c: Trio = [ink, ink, ink], e = reducedMotion ? 0 : impact(s, 0.4) * 0.07;
    g.fillStyle = background; g.fillRect(0, 0, W, H);
    const h = Math.min(S * 0.2, W * 0.165) * (1 + e), px = h * 0.36; g.save(); g.font = `600 ${px}px Poppins, system-ui, sans-serif`;
    const l = g.measureText(terms.cart).width, L = l + h * 1.75; g.strokeStyle = ink; g.lineWidth = h * 0.055; g.beginPath(); g.roundRect(x - L / 2, y - h / 2, L, h, h * 0.28); g.stroke(); g.restore();
    icon(g, "panier", x - L / 2 + h * 0.72, y, h * 0.62, { c }); text(g, terms.cart, x - L / 2 + h * 1.2 + l / 2, y + px * 0.05, px, ink);
    const T = Math.min(S * 0.115, (W * 0.88) / ROW_ICONS.length / 1.45); ROW_ICONS.forEach((id, n) => icon(g, id, x + (n - 3) * T * 1.5, H * 0.56, T * easeBack(av(s, n * 0.03 - (k ? 0.05 : 0), 0.35)), { c }));
    text(g, `color: ${ink}`, x, H * 0.7, S * 0.04, ink, { mono: true, weight: 500 });
    text(g, terms.color, x, H * 0.885, Math.min(W * 0.06, H * 0.066), ink, { max: W * 0.92 });
  };
  const s = t - 32 - PHASE - i;
  if (i > 0 && s < 0.5) { draw(i - 1, 1); g.save(); hexagon(g, x, y, D * 1.2 * easeInOut(av(s, 0, 0.5))); g.clip(); draw(i, s); g.restore(); } else draw(i, s);
}

/* 7: size, stroke, color trio. */
const TRIOS: Trio[] = [["#0a1a20", "#0a1a20", "#0a1a20"], ["#0a1a20", "#17788f", "#0a1a20"], ["#0a1a20", "#17788f", "#e0355e"], ["#5b21e6", "#e0355e", "#f2a51f"]];
function settingsScene({ g, t, W, H, reducedMotion }: Scene) {
  const S = side(W, H), black: Trio = ["#0a1a20", "#0a1a20", "#0a1a20"], x = W / 2, code = (s: string) => text(g, s, x, H * 0.77, S * 0.044, "#17788f", { mono: true, weight: 500, max: W * 0.9 });
  if (t < 40) {
    const total = SIZES.reduce((a, v) => a + v, 0) + 26 * (SIZES.length - 1), k = Math.min((W * 0.9) / total, (H * 0.5) / 128), base = H * 0.62; let px = x - (total * k) / 2, largest = 0;
    SIZES.forEach((v, n) => { const s = t - 38 - PHASE - n * 0.25, e = easeBack(av(s, 0, 0.3)), T = v * k; if (s >= 0) { largest = n; icon(g, "masque-elephant", px + T / 2, base - T / 2, T * e, { c: black }); text(g, String(v), px + T / 2, base + S * 0.045, S * 0.03, "#55666e", { alpha: e, weight: 500 }); } px += T + 26 * k; });
    code(`<DjMasqueElephant size={${SIZES[largest]}} />`);
  } else if (t < 42) {
    const b = beatAt(t, 40), i = Math.min(b.k, 3), v = mix(i ? STROKES[i - 1] : 2, STROKES[i], easeOutExpo(clamp(b.f * 1.6)));
    icon(g, "masque-elephant", x, H * 0.38, S * 0.56 * (1 + (reducedMotion ? 0 : impact(b.s) * 0.04)), { c: black, stroke: v }); code(`<DjMasqueElephant strokeWidth={${v.toFixed(1)}} />`);
  } else {
    const b = beatAt(t, 42), i = Math.min(b.k, 3); icon(g, "masque-elephant", x, H * 0.38, S * 0.56 * (1 + (reducedMotion ? 0 : impact(b.s) * 0.05)), { c: TRIOS[i] });
    [0, 1, 2].forEach((n) => { g.fillStyle = TRIOS[i][n]; dot(g, x + (n - 1) * S * 0.075, H * 0.71, S * 0.024); g.fill(); });
    code(i ? `--dj-2: ${TRIOS[i][1]}; --dj-3: ${TRIOS[i][2]}` : "currentColor");
  }
}

/* 8: code and AI, a network that lights up. */
function network({ g, t, W, H, reducedMotion }: Scene) {
  const c: Trio = ["#ffffff", "#2fa9c6", "#ffd23f"], S = side(W, H), x = W / 2, y = H * 0.405, b = beatAt(t, 44), spin = reducedMotion ? 0 : (t - 44) * 0.13;
  const rings = [{ from: 0, n: 8, rx: Math.min(W * 0.26, S * 0.5), ry: H * 0.21, T: S * 0.098, t0: 44 }, { from: 8, n: 14, rx: Math.min(W * 0.44, S * 0.92), ry: H * 0.35, T: S * 0.082, t0: 44.5 }];
  const at = (a: (typeof rings)[number], i: number, s: number) => { const an = (i / a.n) * Math.PI * 2 + spin * s - 1.2; return [x + a.rx * Math.cos(an), y + a.ry * Math.sin(an)] as const; };
  g.save(); g.lineWidth = 1.5; g.strokeStyle = "#2fa9c6";
  rings.forEach((a, k) => { for (let i = 0; i < a.n; i++) { const e = easeOut(av(t, a.t0 + i * 0.05, 0.4)), [px, py] = at(a, i, k ? -1 : 1), [qx, qy] = k ? at(rings[0], Math.floor((i / a.n) * 8), 1) : [x, y]; g.globalAlpha = 0.34 * e; g.beginPath(); g.moveTo(qx, qy); g.lineTo(mix(qx, px, e), mix(qy, py, e)); g.stroke(); const p = (b.f + (k ? 0.5 : 0)) % 1; if ((i + b.k) % 3 === 0 && e >= 1) { g.globalAlpha = 1 - p * 0.6; g.fillStyle = "#ffd23f"; dot(g, mix(qx, px, p), mix(qy, py, p), S * 0.007); g.fill(); } } });
  g.restore();
  rings.forEach((a, k) => { for (let i = 0; i < a.n; i++) { const e = easeBack(av(t, a.t0 + i * 0.05, 0.4)), [px, py] = at(a, i, k ? -1 : 1); if (e <= 0) continue; g.fillStyle = "#0a1a20"; dot(g, px, py, a.T * 0.72 * e); g.fill(); icon(g, AI_ICONS[a.from + i], px, py, a.T * e * (1 + (!reducedMotion && (i + b.k) % 3 === 0 ? impact(b.s) * 0.16 : 0)), { c }); } });
  g.fillStyle = "#0a1a20"; dot(g, x, y, S * 0.15); g.fill(); ripple(g, x, y, S * 0.34, b.f, "#2fa9c6", 3);
  icon(g, "agent-ia", x, y, S * 0.24 * easeBack(av(t, 43.95, 0.4)) * (1 + (reducedMotion ? 0 : impact(b.s) * 0.07)), { c });
}

/* 9: percussion, one per beat. */
function percussionScene({ g, t, W, H, reducedMotion, label }: Scene) {
  const columns = W > H ? 4 : 2, rows = 8 / columns, w = W / columns, h = H / rows, S = Math.min(w, h);
  for (let i = 0; i < 8; i++) {
    const s = t - 48 - PHASE - i * BEAT, X = (i % columns) * w, Y = Math.floor(i / columns) * h, x = X + w / 2, y = Y + h * (Y ? 0.38 : 0.46), yellow = PERCUSSION_BACKGROUNDS[i] === "#f2b632", c: Trio = s < 0 ? ["#7fd3e6", "#7fd3e6", "#7fd3e6"] : yellow ? ["#231604", "#8a2f17", "#8a2f17"] : ["#ffffff", "#ffe2b8", "#ffd23f"];
    g.save(); g.beginPath(); g.rect(X, Y, w + 1, h + 1); g.clip(); g.fillStyle = NIGHT; g.fillRect(X, Y, w + 1, h + 1);
    if (s >= 0) { g.fillStyle = PERCUSSION_BACKGROUNDS[i]; hexagon(g, x, y, Math.hypot(w, h) * 1.1 * easeOutExpo(av(s, 0, 0.45))); g.fill(); for (let n = 0; n < 3; n++) ripple(g, x, y, S * (0.5 + n * 0.22), av(s, n * 0.07, 0.8), c[0], 4); }
    const q = s >= 0 && !reducedMotion ? impact(s, 0.32) : 0, swing = s > 0 && !reducedMotion ? Math.sin(s * 26) * Math.exp(-s * 5) * 0.12 : 0;
    icon(g, PERCUSSION_ICONS[i], x, y, S * (s < 0 ? 0.38 : 0.46), { c, alpha: s < 0 ? 0.26 : 1, ex: 1 + q * 0.2, ey: 1 - q * 0.16, rotate: swing });
    if (s >= 0) text(g, label(PERCUSSION_ICONS[i]), x, y + S * 0.35, S * 0.068, c[0], { alpha: av(s, 0.05, 0.2), max: w * 0.9 });
    g.restore();
  }
}

/* 10: everything comes back to the center during the roll. */
function returnScene({ g, t, W, H, reducedMotion }: Scene) {
  const D = Math.hypot(W, H) * 0.62, x = W / 2, y = H * 0.36, S = side(W, H);
  for (let i = 0; i < 240; i++) {
    const d = (i / 240) * 1.1, p = av(t, 52 + d, 1.9 - d), q = p ** 2.4, a = i * 2.39996 + (reducedMotion ? 0 : q * 3.4), r = D * (1 - q) * (0.3 + ((i * 37) % 80) / 100);
    if (p >= 1) continue;
    sheet.place(g, 1 + ((i * 7) % 900), x + r * Math.cos(a), y + r * Math.sin(a), S * mix(0.085, 0.012, q) * easeBack(av(t, 52 + ((i * 13) % 20) * 0.01, 0.3)));
  }
  g.strokeStyle = LIGHT[1]; g.globalAlpha = av(t, 52.8, 1.2) * 0.8; g.lineWidth = 2; hexagon(g, x, y, S * mix(0.36, 0.2, av(t, 52.8, 1.2) ** 2)); g.stroke(); g.globalAlpha = 1;
}

const SCENES: { background: string; draw: (s: Scene) => void }[] = [
  { background: PETROL, draw: stroke }, { background: PETROL, draw: zoomOut }, { background: PETROL, draw: (s) => web(s, 12) }, { background: "#a83c25", draw: cameroon }, { background: "#f2b632", draw: africa }, { background: "#fbf3e4", draw: parade },
  { background: HOSTS[0][1], draw: host }, { background: "#ffffff", draw: settingsScene }, { background: "#0a1a20", draw: network }, { background: NIGHT, draw: percussionScene }, { background: PETROL, draw: returnScene }, { background: PETROL, draw: (s) => web(s, 54) },
];
/** Cuts without a wipe: the same image carries on. */
const CONTINUOUS = new Set([1, 2, 11]);
/** Draws the frame at instant t. Same instant, same frame: we can move forward and back freely. */
export function paint(s: Scene) {
  const { g, t, W, H } = s;
  let k = 0; while (k + 1 < CUTS.length && t >= CUTS[k + 1]) k++;
  const render = (n: number) => { g.save(); g.fillStyle = SCENES[n].background; g.fillRect(0, 0, W, H); SCENES[n].draw(s); g.restore(); };
  const p = av(t, CUTS[k], 0.5);
  if (k && !CONTINUOUS.has(k) && p < 1) {
    render(k - 1);
    if (s.reducedMotion) { g.save(); g.globalAlpha = p; g.fillStyle = SCENES[k].background; g.fillRect(0, 0, W, H); g.restore(); return; }
    g.save(); hexagon(g, W / 2, H * 0.41, Math.hypot(W, H) * 1.15 * easeInOut(p)); g.clip(); render(k); g.restore();
  } else render(k);
}

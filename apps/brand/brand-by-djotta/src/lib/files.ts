import i18n from "../i18n/index.ts";

type Saver = { save(f: { filename: string; data: Blob }): Promise<unknown> };
const host = (globalThis as { claude?: { use?: (n: string) => Promise<Saver | null> } }).claude;
const capability: Promise<Saver | null> = host?.use ? host.use("downloads").catch(() => null) : Promise.resolve(null);

/** Saves a file: through the host app when it offers one, otherwise through a regular link. */
export async function saveFile(filename: string, data: Blob): Promise<string> {
  try {
    const d = await capability;
    if (d) await d.save({ filename, data });
    else if (host?.use) return i18n.t("toast.unavailable");
    else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(data);
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
    return i18n.t("toast.saved", { name: filename });
  } catch { return i18n.t("toast.cancelled"); }
}
export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const t = document.createElement("textarea");
    t.value = text; document.body.append(t); t.select();
    const ok = document.execCommand("copy"); t.remove(); return ok;
  }
}
export function toPng(svg: string, px = 512): Promise<Blob> {
  return new Promise((ok, ko) => {
    const i = new Image();
    i.onload = () => { const c = document.createElement("canvas"); c.width = c.height = px; c.getContext("2d")!.drawImage(i, 0, 0, px, px); c.toBlob((b) => (b ? ok(b) : ko(new Error("PNG"))), "image/png"); };
    i.onerror = ko;
    i.src = "data:image/svg+xml," + encodeURIComponent(svg);
  });
}
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b: Uint8Array) => { let c = ~0; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
/** Zip archive without compression, which is enough for SVG files. */
export function zip(files: [string, string][]): Blob {
  const enc = new TextEncoder(), body: Uint8Array[] = [], central: Uint8Array[] = [];
  let pos = 0, tt = 0;
  const chunk = (n: number, f: (v: DataView) => void) => { const v = new DataView(new ArrayBuffer(n)); f(v); return new Uint8Array(v.buffer); };
  for (const [filename, text] of files) {
    const N = enc.encode(filename), B = enc.encode(text), k = crc(B);
    body.push(chunk(30, (v) => { v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x800, true); v.setUint16(12, 0x5d9c, true); v.setUint32(14, k, true); v.setUint32(18, B.length, true); v.setUint32(22, B.length, true); v.setUint16(26, N.length, true); }), N, B);
    central.push(chunk(46, (v) => { v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); v.setUint16(6, 20, true); v.setUint16(8, 0x800, true); v.setUint16(14, 0x5d9c, true); v.setUint32(16, k, true); v.setUint32(20, B.length, true); v.setUint32(24, B.length, true); v.setUint16(28, N.length, true); v.setUint32(42, pos, true); }), N);
    pos += 30 + N.length + B.length; tt += 46 + N.length;
  }
  const finished = chunk(22, (v) => { v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, tt, true); v.setUint32(16, pos, true); });
  return new Blob([...body, ...central, finished] as BlobPart[], { type: "application/zip" });
}

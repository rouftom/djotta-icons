import { DURATION } from "./score.ts";

/**
 * Tour clock. The jingle is decoded into memory: you can move forward, backward and pause to the millisecond.
 * When sound is not possible (blocked file, muted browser) the same clock keeps running.
 */
class TourPlayer {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private buffer: AudioBuffer | null = null;
  private source: AudioBufferSourceNode | null = null;
  private loading: Promise<void> | null = null;
  private raw: Promise<ArrayBuffer> | null = null;
  private startedAt = 0;
  private position = 0;
  private subscribers = new Set<() => void>();
  playing = false;
  muted = false;
  audible = false;

  subscribe = (f: () => void) => { this.subscribers.add(f); return () => { this.subscribers.delete(f); }; };
  /** State number, for useSyncExternalStore. */
  version = 0;
  private emit() { this.version++; this.subscribers.forEach((f) => f()); }

  /** Downloads the jingle ahead of time, without playing it. */
  preload() { this.raw ??= fetch("./assets/djotta-jingle.mp3").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }); this.raw.catch(() => {}); return this.raw; }
  /** Call from a click: opens the sound, then decodes the jingle. */
  prepare(): Promise<void> {
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext({ latencyHint: "interactive" });
        this.gain = this.ctx.createGain();
        this.gain.connect(this.ctx.destination);
        const session = (navigator as { audioSession?: { type: string } }).audioSession;
        if (session) session.type = "playback";
      } catch { this.ctx = null; }
    }
    void this.ctx?.resume().catch(() => {});
    return (this.loading ??= this.preload().then((b) => this.ctx!.decodeAudioData(b)).then((t) => { this.buffer = t; this.audible = true; this.emit(); }).catch(() => { this.audible = false; this.emit(); }));
  }
  private clock() { return this.source && this.ctx ? this.ctx.currentTime - (this.ctx.outputLatency || 0) : performance.now() / 1000; }
  time() { return Math.max(0, Math.min(DURATION, this.playing ? Math.max(this.position, this.clock() - this.startedAt) : this.position)); }
  private stopSource() { const s = this.source; this.source = null; if (s) { s.onended = null; try { s.stop(); } catch { /* already stopped */ } s.disconnect(); } }
  play(from = this.time()) {
    this.stopSource();
    if (from >= DURATION - 0.05) from = 0;
    this.position = from;
    if (this.ctx && this.buffer) {
      void this.ctx.resume().catch(() => {});
      const s = this.ctx.createBufferSource();
      s.buffer = this.buffer; s.connect(this.gain!); s.start(0, from);
      this.source = s;
      this.startedAt = this.ctx.currentTime - from;
    } else this.startedAt = performance.now() / 1000 - from;
    this.playing = true; this.emit();
  }
  pause() { if (!this.playing) return; const t = this.time(); this.stopSource(); this.position = t; this.playing = false; this.emit(); }
  seek(t: number) { t = Math.max(0, Math.min(DURATION, t)); if (this.playing) this.play(Math.min(t, DURATION - 0.1)); else { this.position = t; this.emit(); } }
  setMuted(m: boolean) { this.muted = m; if (this.gain && this.ctx) this.gain.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.02); this.emit(); }
  stop() { this.stopSource(); this.playing = false; this.position = 0; this.emit(); }
}
export const player = new TourPlayer();

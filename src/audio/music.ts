// موسیقی زمینهٔ آرام و افکت‌های صوتی علمی (تولید ریاضی؛ بدون هیچ صدای گفتار)
import { rng } from '../engine/core';

export const SR = 44100;
export const LOOP_SEC = 48;

let loopCache: Float32Array | null = null;
let whooshCache: Float32Array | null = null;

const q = (f: number) => Math.round(f * LOOP_SEC) / LOOP_SEC; // فرکانس‌های دورهٔ کامل → حلقهٔ بدون درز

/** حلقهٔ ۴۸ ثانیه‌ای: پد آکوردی نرم + ناقوس‌های ملایم */
export function makeLoop(): Float32Array {
  if (loopCache) return loopCache;
  const n = SR * LOOP_SEC;
  const out = new Float32Array(n);
  const chords: number[][] = [
    [130.81, 164.81, 196.0, 246.94, 329.63], // Cmaj7
    [110.0, 130.81, 164.81, 196.0, 261.63], // Am7
    [87.31, 130.81, 174.61, 220.0, 261.63], // Fmaj7
    [98.0, 146.83, 196.0, 246.94, 293.66], // G
  ].map((ch) => ch.map(q));
  const seg = LOOP_SEC / 4;
  for (let k = 0; k < 4; k++) {
    const center = (k + 0.5) * seg;
    const ch = chords[k];
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      let d = Math.abs(t - center);
      d = Math.min(d, LOOP_SEC - d);
      if (d >= 8) continue;
      const w = Math.cos((Math.PI * d) / 16) ** 2;
      let s = 0;
      for (let j = 0; j < ch.length; j++) {
        const f = ch[j];
        const trem = 0.85 + 0.15 * Math.sin((2 * Math.PI * t * (1 + (j % 3))) / LOOP_SEC);
        s += (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * 2 * f * t + j)) * trem * (j === 0 ? 1.1 : 0.7);
      }
      out[i] += s * w * 0.045;
    }
  }
  // ناقوس‌ها
  const penta = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const r = rng(77);
  for (let e = 0; e < 16; e++) {
    const t0 = e * 3 + (r() < 0.5 ? 0 : 1.5);
    const f = penta[Math.floor(r() * penta.length)];
    const amp = 0.035 + r() * 0.02;
    const len = Math.floor(SR * 5);
    const st = Math.floor(t0 * SR);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.exp(-t * 1.0) * Math.min(1, t * 80);
      const v = (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.01 * t)) * env * amp;
      out[(st + i) % n] += v;
    }
  }
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]));
  const g = 0.3 / (peak || 1);
  for (let i = 0; i < n; i++) out[i] *= g;
  // محو دو سر برای اطمینان
  loopCache = out;
  return out;
}

/** افکت گذار صحنه: نویز فیلترشدهٔ نرم + زنگ علمی */
export function makeWhoosh(): Float32Array {
  if (whooshCache) return whooshCache;
  const n = Math.floor(SR * 1.2);
  const out = new Float32Array(n);
  const r = rng(5);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const u = t / 1.0;
    const env = u < 1 ? Math.sin(Math.PI * u) ** 2 : 0;
    const cutoff = 0.02 + 0.22 * Math.sin(Math.PI * Math.min(1, u)) ** 2;
    lp += (r() * 2 - 1 - lp) * cutoff;
    const chime = (Math.sin(2 * Math.PI * 784 * t) + 0.5 * Math.sin(2 * Math.PI * 1175 * t)) * Math.exp(-t * 4) * 0.5;
    out[i] = lp * env * 0.9 + chime * 0.25;
  }
  whooshCache = out;
  return out;
}

/** تولید بخشی از صدا برای خروجی ویدیو */
export function renderAudio(tStart: number, frames: number, sceneStarts: number[]): Float32Array {
  const loop = makeLoop();
  const wh = makeWhoosh();
  const out = new Float32Array(frames);
  const s0 = Math.floor(tStart * SR);
  const L = loop.length;
  for (let i = 0; i < frames; i++) out[i] = loop[(s0 + i) % L];
  for (const st of sceneStarts) {
    const o = Math.floor(st * SR) - 20000 - s0;
    if (o + wh.length < 0 || o >= frames) continue;
    for (let i = Math.max(0, -o); i < wh.length && o + i < frames; i++) out[o + i] += wh[i] * 0.5;
  }
  return out;
}

/** پخش زندهٔ صدا در پخش‌کننده */
export class LiveAudio {
  ctx: AudioContext | null = null;
  gain: GainNode | null = null;
  src: AudioBufferSourceNode | null = null;
  vol = 0.7;
  muted = false;
  whooshBuf: AudioBuffer | null = null;

  private ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.gain = this.ctx.createGain();
    this.gain.connect(this.ctx.destination);
    this.apply();
  }
  apply() {
    if (this.gain) this.gain.gain.value = this.muted ? 0 : this.vol;
  }
  setVolume(v: number) {
    this.vol = v;
    this.apply();
  }
  setMuted(m: boolean) {
    this.muted = m;
    this.apply();
  }
  async start() {
    this.ensure();
    const ctx = this.ctx!;
    if (ctx.state === 'suspended') await ctx.resume();
    if (this.src) return;
    const loop = makeLoop();
    const buf = ctx.createBuffer(1, loop.length, SR);
    buf.copyToChannel(loop as Float32Array<ArrayBuffer>, 0);
    const s = ctx.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    s.connect(this.gain!);
    s.start();
    this.src = s;
  }
  stop() {
    try {
      this.src?.stop();
    } catch {
      /* noop */
    }
    this.src?.disconnect();
    this.src = null;
  }
  whoosh() {
    if (!this.ctx || !this.gain || this.muted) return;
    if (!this.whooshBuf) {
      const w = makeWhoosh();
      this.whooshBuf = this.ctx.createBuffer(1, w.length, SR);
      this.whooshBuf.copyToChannel(w as Float32Array<ArrayBuffer>, 0);
    }
    const s = this.ctx.createBufferSource();
    s.buffer = this.whooshBuf;
    const g = this.ctx.createGain();
    g.gain.value = 0.5;
    s.connect(g);
    g.connect(this.gain);
    s.start();
  }
}

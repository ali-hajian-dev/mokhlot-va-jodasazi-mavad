// موتور پخش: حلقهٔ رندر، پیمایش زمان، صدا
import { Timeline, renderFrame, sceneAt } from './scene';
import { W, H, clearTextCache } from './core';
import { LiveAudio } from '../audio/music';

export async function loadFonts() {
  try {
    const f = ['400', '500', '700', '800'];
    await Promise.all(
      f.flatMap((w) => [document.fonts.load(`${w} 32px Vazirmatn`, 'مخلوط جداسازی ۱۲۳'), document.fonts.load(`${w} 32px Vazirmatn`, 'AbH2O×÷−°')])
    );
    await document.fonts.ready;
  } catch {
    /* noop */
  }
  clearTextCache();
}

export class Player {
  t = 0;
  playing = false;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tl: Timeline;
  audio = new LiveAudio();
  raf = 0;
  last = 0;
  scale = 1;
  lastEmit = 0;
  lastScene = 0;
  onUpdate: (t: number, playing: boolean) => void = () => {};
  ro?: ResizeObserver;
  ready = false;

  constructor(canvas: HTMLCanvasElement, tl: Timeline) {
    this.canvas = canvas;
    this.tl = tl;
    this.ctx = canvas.getContext('2d')!;
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = this.canvas.clientWidth || 960;
    const s = Math.max(0.5, Math.min(1, (cw * dpr) / W));
    const nw = Math.round(W * s),
      nh = Math.round(H * s);
    if (this.canvas.width !== nw || this.canvas.height !== nh) {
      this.canvas.width = nw;
      this.canvas.height = nh;
    }
    this.scale = s;
    this.render();
  }

  render() {
    const c = this.ctx;
    c.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    renderFrame(c, this.tl, this.t);
  }

  emit(force = false) {
    const now = performance.now();
    if (force || now - this.lastEmit > 120) {
      this.lastEmit = now;
      this.onUpdate(this.t, this.playing);
    }
  }

  loop = (ts: number) => {
    if (!this.playing) return;
    const dt = Math.min(0.25, (ts - this.last) / 1000);
    this.last = ts;
    this.t += dt;
    if (this.t >= this.tl.total - 0.02) {
      this.t = this.tl.total - 0.02;
      this.pause();
      return;
    }
    const si = sceneAt(this.tl, this.t);
    if (si !== this.lastScene) {
      if (si === this.lastScene + 1) this.audio.whoosh();
      this.lastScene = si;
    }
    this.render();
    this.emit();
    this.raf = requestAnimationFrame(this.loop);
  };

  async play() {
    if (this.playing) return;
    if (this.t >= this.tl.total - 0.05) this.t = 0;
    this.playing = true;
    this.last = performance.now();
    this.lastScene = sceneAt(this.tl, this.t);
    this.audio.start().catch(() => {});
    this.emit(true);
    this.raf = requestAnimationFrame(this.loop);
  }
  pause() {
    this.playing = false;
    cancelAnimationFrame(this.raf);
    this.audio.stop();
    this.render();
    this.emit(true);
  }
  toggle() {
    if (this.playing) this.pause();
    else this.play();
  }
  seek(t: number) {
    this.t = Math.max(0, Math.min(this.tl.total - 0.02, t));
    this.lastScene = sceneAt(this.tl, this.t);
    this.render();
    this.emit(true);
  }
  destroy() {
    this.playing = false;
    cancelAnimationFrame(this.raf);
    this.audio.stop();
    this.ro?.disconnect();
  }
}

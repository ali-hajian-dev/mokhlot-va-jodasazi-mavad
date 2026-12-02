// چارچوب صحنه‌ها: زمان‌بندی خودکار بر اساس زمان خواندن، چیدمان، سرتیتر و گذارها
import { Ctx, W, H, clamp, seg, ease, rgba, paragraph, label, layoutRich, readTime, glass, rr, circle, fa, pill, measure, mixHex } from './core';
import { backdrop } from './gfx';

export type B = string | { t: string; tag?: string; c?: string; f?: boolean; d?: number };

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Anim {
  t: number; // زمان محلی صحنه
  dur: number;
  step: number; // شمارهٔ گام (پاراگراف) فعلی
  stepT: number; // زمان سپری‌شده از گام
  stepP: number; // پیشرفت گام (۰ تا ۱)
  sp: number; // موقعیت پیوستهٔ گام = step + stepP
  n: number; // تعداد گام‌ها
  box: Box;
  ac: string; // رنگ تأکیدی فصل
  gt: number; // زمان سراسری
}
export interface SceneDef {
  title: string;
  layout?: 'split' | 'full';
  bullets: B[];
  minDur?: number;
  bare?: boolean; // بدون سرتیتر و پنل (برای آغاز و پایان)
  card?: boolean;
  draw: (c: Ctx, a: Anim) => void;
}
export interface ChapterDef {
  num: number;
  name: string;
  short: string;
  accent: string;
  bg: [string, string];
  goals: string[];
  emblem: (c: Ctx, a: Anim) => void;
  scenes: SceneDef[];
}
export interface CScene {
  def: SceneDef;
  ch: number;
  idx: number;
  start: number;
  dur: number;
  starts: number[];
  durs: number[];
}
export interface Timeline {
  scenes: CScene[];
  chapters: { def: ChapterDef; start: number; end: number; sceneIdx: number[] }[];
  total: number;
}

export const LEAD = 1.0;
export const TAIL = 1.4;
export const CPS = 26;
const bt = (b: B) => (typeof b === 'string' ? b : b.t);

export function compile(chs: ChapterDef[]): Timeline {
  const scenes: CScene[] = [];
  const chapters: Timeline['chapters'] = [];
  let t = 0;
  chs.forEach((def, ci) => {
    const first = scenes.length;
    const all: SceneDef[] = def.num > 0
      ? [
          {
            title: def.name,
            card: true,
            layout: 'split',
            bullets: def.goals,
            minDur: 8,
            draw: def.emblem,
          },
          ...def.scenes,
        ]
      : def.scenes;
    all.forEach((s, i) => {
      const durs = s.bullets.map((b) => {
        const txt = bt(b);
        const f = typeof b !== 'string' && b.f;
        const rt = f ? 2.6 + txt.length / 22 : readTime(txt, CPS);
        return Math.max(rt, typeof b === 'string' ? 0 : b.d ?? 0);
      });
      const starts: number[] = [];
      let acc = LEAD;
      durs.forEach((d) => {
        starts.push(acc);
        acc += d;
      });
      const dur = Math.max(acc + TAIL, s.minDur ?? 0);
      scenes.push({ def: s, ch: ci, idx: i, start: t, dur, starts, durs });
      t += dur;
    });
    chapters.push({ def, start: scenes[first].start, end: t, sceneIdx: scenes.slice(first).map((_, k) => first + k) });
  });
  return { scenes, chapters, total: t };
}

export function sceneAt(tl: Timeline, t: number) {
  const s = tl.scenes;
  let lo = 0,
    hi = s.length - 1;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (s[m].start <= t) lo = m;
    else hi = m - 1;
  }
  return lo;
}

export function mkAnim(tl: Timeline, si: number, t: number): Anim {
  const s = tl.scenes[si];
  const lt = clamp(t - s.start, 0, s.dur);
  let step = 0;
  for (let i = 0; i < s.starts.length; i++) if (lt >= s.starts[i]) step = i;
  const st = lt - (s.starts[step] ?? 0);
  const stepP = s.durs[step] ? clamp(st / s.durs[step]) : 0;
  const def = tl.chapters[s.ch].def;
  const split = !(s.def.layout === 'full' || s.def.bare);
  const box: Box = s.def.bare
    ? { x: 0, y: 0, w: W, h: H }
    : split
      ? { x: 50, y: 165, w: 1010, h: 845 }
      : { x: 50, y: 160, w: 1820, h: 700 };
  return { t: lt, dur: s.dur, step, stepT: st, stepP, sp: step + stepP, n: s.starts.length, box, ac: def.accent, gt: t };
}

/** پیشرفت بین دو موقعیت گام: phase(a, 1, 2.5) */
export const phase = (a: Anim, i: number, j: number) => seg(a.sp, i, j);

// ---------- ترسیم بولت‌ها ----------
const TAGCOL: Record<string, string> = {
  سؤال: '#fbbf24',
  'داده‌ها': '#38bdf8',
  رابطه: '#a78bfa',
  محاسبه: '#f472b6',
  پاسخ: '#34d399',
  'دلیل علمی': '#22d3ee',
  وسایل: '#fbbf24',
  کاربرد: '#fb923c',
  نتیجه: '#34d399',
  نکته: '#fb7185',
  مثال: '#a3e635',
  تعریف: '#38bdf8',
};

interface Item {
  y: number;
  h: number;
}
function measureItems(c: Ctx, bullets: B[], pw: number, size: number): Item[] {
  const items: Item[] = [];
  let y = 0;
  for (const b of bullets) {
    let h: number;
    if (typeof b !== 'string' && b.f) {
      h = 96;
    } else {
      const tag = typeof b !== 'string' && b.tag;
      const L = layoutRich(c, bt(b), pw - 52, size, 500, 1.62);
      h = L.h + (tag ? 46 : 0);
    }
    items.push({ y, h });
    y += h + 26;
  }
  return items;
}

function drawItem(c: Ctx, b: B, x: number, y: number, pw: number, size: number, ac: string, alpha: number) {
  c.save();
  c.globalAlpha *= alpha;
  const o = typeof b === 'string' ? null : b;
  const col = o?.c ?? (o?.tag ? TAGCOL[o.tag] : undefined) ?? ac;
  if (o?.f) {
    rr(c, x - pw, y, pw, 96, 20);
    c.fillStyle = 'rgba(255,255,255,0.08)';
    c.fill();
    c.strokeStyle = rgba(col, 0.8);
    c.lineWidth = 2.5;
    c.stroke();
    let fs = 44;
    while (measure(c, `$${o.t}$`, fs, 700) > pw - 50 && fs > 22) fs -= 2;
    label(c, `$${o.t}$`, x - pw / 2, y + 49, fs, '#fff', 'center', 700);
  } else {
    let yy = y;
    if (o?.tag) {
      pill(c, o.tag, x, yy + 18, col, 23, 'right');
      yy += 46;
      paragraph(c, bt(b), x, yy, { size, w: pw, color: '#f1f5f9', weight: 500, lh: 1.62 });
    } else {
      circle(c, x - 10, yy + size * 0.8, 8, col);
      paragraph(c, bt(b), x - 38, yy, { size, w: pw - 52, color: '#f1f5f9', weight: 500, lh: 1.62 });
    }
  }
  c.restore();
}

function drawBullets(c: Ctx, tl: Timeline, si: number, a: Anim, area: Box, size = 32) {
  const s = tl.scenes[si];
  const bullets = s.def.bullets;
  if (!bullets.length) return;
  const pad = 34;
  const pw = area.w - pad * 2;
  const items = measureItems(c, bullets, pw, size);
  const ph = area.h - pad * 2;
  const offFor = (k: number) => (k < 0 ? 0 : Math.max(0, items[k].y + items[k].h - ph));
  const k = a.step;
  const off = a.t < s.starts[0] ? 0 : offFor(k - 1) + (offFor(k) - offFor(k - 1)) * ease.io(seg(a.stepT, 0, 0.9));
  c.save();
  rr(c, area.x, area.y + pad / 2, area.w, area.h - pad, 0);
  c.clip();
  const x0 = area.x + area.w - pad;
  items.forEach((it, i) => {
    if (a.t < s.starts[i]) return;
    const age = a.t - s.starts[i];
    const enter = ease.out(seg(age, 0, 0.7));
    const yy = area.y + pad + it.y - off + (1 - enter) * 30;
    const rel = yy + it.h - (area.y + pad);
    const fade = clamp(rel / 60) * (i === k ? 1 : 0.62);
    if (yy > area.y + area.h) return;
    drawItem(c, bullets[i], x0, yy, pw, size, a.ac, enter * fade);
  });
  c.restore();
}

function drawCaption(c: Ctx, tl: Timeline, si: number, a: Anim) {
  const s = tl.scenes[si];
  if (!s.def.bullets.length || a.t < s.starts[0]) return;
  const b = s.def.bullets[a.step];
  const o = typeof b === 'string' ? null : b;
  const x = 60,
    y = 868,
    w = 1800,
    h = 142;
  glass(c, x, y, w, h, 26, 0.1, rgba(a.ac, 0.45));
  const enter = ease.out(seg(a.stepT, 0, 0.6));
  c.save();
  c.globalAlpha *= enter;
  const col = o?.c ?? (o?.tag ? TAGCOL[o.tag] : a.ac);
  let xr = x + w - 36;
  if (o?.tag) {
    const pw2 = pill(c, o.tag, xr, y + h / 2, col, 24, 'right');
    xr -= pw2 + 24;
  } else {
    circle(c, xr - 8, y + h / 2, 9, col);
    xr -= 40;
  }
  const txt = o?.f ? `$${o.t}$` : bt(b);
  const width = xr - (x + 36);
  const sz = layoutRich(c, txt, width, 36, 600, 1.55).lines.length > 2 ? 31 : 36;
  const L = layoutRich(c, txt, width, sz, 600, 1.55);
  paragraph(c, txt, xr, y + h / 2 - L.h / 2 + (1 - enter) * 16, { size: sz, w: width, color: '#fff', weight: 600, lh: 1.55, align: o?.f ? 'center' : 'right' });
  c.restore();
  // نشانگر گام‌ها
  for (let i = 0; i < a.n; i++) {
    c.fillStyle = i === a.step ? col : 'rgba(255,255,255,0.25)';
    c.fillRect(x + 36 + i * 22, y + h - 14, 14, 5);
  }
}

// ---------- سرتیتر ----------
function header(c: Ctx, tl: Timeline, si: number, a: Anim) {
  const s = tl.scenes[si];
  const ch = tl.chapters[s.ch].def;
  const enter = ease.out(seg(a.t, 0.15, 0.9));
  c.save();
  c.globalAlpha *= enter;
  const xr = W - 70;
  // نشان شمارهٔ فصل
  c.beginPath();
  c.arc(xr - 36, 78, 38, 0, Math.PI * 2);
  c.fillStyle = ch.accent;
  c.fill();
  label(c, ch.num === 0 ? '▶' : fa(ch.num), xr - 36, 80, ch.num === 0 ? 30 : 44, '#0b1220', 'center', 800);
  c.beginPath();
  c.arc(xr - 36, 78, 47, 0, Math.PI * 2);
  c.strokeStyle = rgba(ch.accent, 0.4);
  c.lineWidth = 3;
  c.stroke();
  const tx = xr - 100;
  label(c, `${ch.num === 0 ? '' : 'بخش ' + fa(ch.num) + ' · '}${ch.name}`, tx, 52, 26, mixHex(ch.accent, '#ffffff', 0.35), 'right', 600);
  if (!s.def.card) label(c, s.def.title, tx, 98, 46, '#fff', 'right', 800);
  // سمت چپ
  label(c, 'مخلوط و جداسازی مواد', 70, 56, 26, 'rgba(255,255,255,0.85)', 'left', 700);
  label(c, 'علوم تجربی پایهٔ هشتم', 70, 94, 22, 'rgba(255,255,255,0.5)', 'left', 500);
  c.restore();
}

function footer(c: Ctx, tl: Timeline, t: number) {
  const y = 1050,
    h = 7,
    x0 = 60,
    x1 = W - 60,
    wAll = x1 - x0;
  c.save();
  tl.chapters.forEach((ch) => {
    const a = (ch.start / tl.total) * wAll,
      b = (ch.end / tl.total) * wAll;
    const xr = x1 - a,
      xl = x1 - b;
    c.fillStyle = 'rgba(255,255,255,0.12)';
    c.fillRect(xl + 2, y, xr - xl - 4, h);
    const f = clamp((t - ch.start) / (ch.end - ch.start));
    if (f > 0) {
      c.fillStyle = ch.def.accent;
      c.fillRect(xr - 2 - (xr - xl - 4) * f, y, (xr - xl - 4) * f, h);
    }
  });
  label(c, 'تهیه و تولید: علی حاجیان  ·  دبیر: آقای موسوی‌زاده', 70, 1030, 20, 'rgba(255,255,255,0.45)', 'left', 500);
  c.restore();
}

function curtain(c: Ctx, tl: Timeline, si: number, a: Anim) {
  const s = tl.scenes[si];
  const ac = tl.chapters[s.ch].def.accent;
  const cols = ['#0b1220', mixHex(ac, '#000000', 0.45), ac];
  const skew = 160;
  const inP = seg(a.t, 0, 0.95);
  const outP = seg(a.t, s.dur - 0.55, s.dur);
  const draw = (p: number, enter: boolean) => {
    cols.forEach((col, k) => {
      const d = k * 0.14;
      const pp = ease.io(clamp((p - d * 0.6) / (1 - 0.28)));
      // enter: پرده از چپ به راست جمع می‌شود
      const L = enter ? (W + skew) * pp : (W + skew) * (1 - pp);
      if (enter && pp >= 1) return;
      if (!enter && pp <= 0) return;
      c.beginPath();
      c.moveTo(L - skew, 0);
      c.lineTo(W + 10, 0);
      c.lineTo(W + 10, H);
      c.lineTo(L, H);
      c.closePath();
      c.fillStyle = col;
      c.fill();
    });
  };
  if (inP < 1 && !(si === 0 && a.t < 0.01)) draw(inP, true);
  if (outP > 0 && si < tl.scenes.length - 1) draw(outP, false);
}

export function renderFrame(c: Ctx, tl: Timeline, t: number) {
  t = clamp(t, 0, tl.total - 0.001);
  const si = sceneAt(tl, t);
  const s = tl.scenes[si];
  const a = mkAnim(tl, si, t);
  const ch = tl.chapters[s.ch].def;
  backdrop(c, W, H, t, ch.bg[0], ch.bg[1], ch.accent);
  const fadeIn = ease.out(seg(a.t, 0.25, 1.0));
  if (s.def.bare) {
    c.save();
    s.def.draw(c, a);
    c.restore();
  } else {
    header(c, tl, si, a);
    const split = s.def.layout !== 'full';
    // ناحیهٔ تصویر
    c.save();
    c.globalAlpha = fadeIn;
    c.beginPath();
    c.rect(a.box.x - 10, a.box.y - 10, a.box.w + 20, a.box.h + 20);
    c.clip();
    s.def.draw(c, a);
    c.restore();
    if (split) {
      const panel: Box = { x: 1090, y: 165, w: 780, h: 845 };
      glass(c, panel.x, panel.y, panel.w, panel.h, 30, 0.07, rgba(ch.accent, 0.35));
      if (s.def.card) {
        // عنوان بزرگ فصل
        const k = ease.out(seg(a.t, 0.2, 1.0));
        c.save();
        c.globalAlpha *= k;
        label(c, fa(ch.num), panel.x + panel.w - 50, 285, 190, rgba(ch.accent, 0.9), 'right', 800);
        label(c, 'بخش', panel.x + panel.w - 200, 245, 34, 'rgba(255,255,255,0.6)', 'right', 600);
        c.restore();
        c.save();
        c.globalAlpha *= ease.out(seg(a.t, 0.5, 1.3));
        paragraph(c, ch.name, panel.x + panel.w - 40, 355, { size: 62, weight: 800, w: panel.w - 80, color: '#fff', lh: 1.25 });
        label(c, 'در این بخش می‌آموزیم:', panel.x + panel.w - 40, 500, 28, mixHex(ch.accent, '#ffffff', 0.4), 'right', 700);
        c.restore();
        drawBullets(c, tl, si, a, { x: panel.x, y: 520, w: panel.w, h: 480 }, 30);
      } else drawBullets(c, tl, si, a, panel, 32);
    } else drawCaption(c, tl, si, a);
  }
  footer(c, tl, t);
  curtain(c, tl, si, a);
}

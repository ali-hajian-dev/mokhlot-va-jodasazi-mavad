// ابزارهای مشترک محتوا: کوتاه‌نویسی بولت‌ها، رنگ‌ها و نمادهای فصل‌ها
import { Ctx, rgba, label, wander, hash, sphere, rr, glass, E, seg, clamp, mixHex, paragraph, W } from '../engine/core';
import { Anim } from '../engine/scene';
import { beaker, tube, dots, bubblesUp, flame, lattice3, box3 } from '../engine/gfx';

export const T = (tag: string, t: string, d?: number) => ({ tag, t, d });
export const F = (t: string, d?: number) => ({ f: true, t, d });
export const Q = (t: string, d?: number) => T('سؤال', t, d);
export const G = (t: string, d?: number) => T('داده‌ها', t, d);
export const R = (t: string, d?: number) => T('رابطه', t, d);
export const S = (t: string, d?: number) => T('محاسبه', t, d);
export const A = (t: string, d?: number) => T('پاسخ', t, d);
export const Y = (t: string, d?: number) => T('دلیل علمی', t, d);
export const N = (t: string, d?: number) => T('نکته', t, d);
export const EX = (t: string, d?: number) => T('مثال', t, d);
export const DF = (t: string, d?: number) => T('تعریف', t, d);

export const COL = {
  water: '#38bdf8',
  na: '#fbbf24',
  cl: '#34d399',
  o: '#f87171',
  h: '#e2e8f0',
  c: '#94a3b8',
  fe: '#a1a1aa',
  s: '#facc15',
  sugar: '#f9a8d4',
  blue: '#60a5fa',
  purple: '#a78bfa',
  cu: '#2dd4bf',
  oil: '#fbbf24',
  mud: '#a16207',
  green: '#34d399',
  red: '#fb7185',
  amber: '#fbbf24',
};

/** برچسب با پس‌زمینهٔ شیشه‌ای */
export function chip(c: Ctx, text: string, x: number, y: number, color = '#fff', size = 26, a = 1) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= a;
  label(c, text, x, y, size, color, 'center', 700);
  c.restore();
}

/** کارت عنوان‌دار */
export function card(c: Ctx, x: number, y: number, w: number, h: number, title: string, color: string, a = 1, size = 28) {
  c.save();
  c.globalAlpha *= a;
  glass(c, x, y, w, h, 24, 0.07, rgba(color, 0.55));
  rr(c, x, y, w, 58, 24);
  c.fillStyle = rgba(color, 0.22);
  c.fill();
  label(c, title, x + w / 2, y + 30, size, color, 'center', 800);
  c.restore();
}

// ---------- نمادهای فصل‌ها (کارت عنوان) ----------
const spin = (a: Anim) => a.t;
function center(a: Anim) {
  return { cx: a.box.x + a.box.w / 2, cy: a.box.y + a.box.h / 2 };
}

export const emblems: Record<string, (c: Ctx, a: Anim) => void> = {
  classify: (c, a) => {
    const { cx, cy } = center(a);
    const kinds = [COL.na, COL.cl, COL.o];
    for (let k = 0; k < 3; k++) {
      const ang = spin(a) * 0.5 + (k * Math.PI * 2) / 3;
      const px = cx + Math.cos(ang) * 270,
        py = cy + Math.sin(ang) * 230;
      c.beginPath();
      c.arc(px, py, 170, 0, 7);
      c.fillStyle = rgba(kinds[k], 0.1);
      c.fill();
      c.strokeStyle = rgba(kinds[k], 0.6);
      c.lineWidth = 4;
      c.stroke();
      for (let i = 0; i < 9; i++) {
        const w = wander(i + k * 20, a.t, k);
        const mix = k === 2;
        sphere(c, px + w.x * 105, py + w.y * 105, 22, mix ? kinds[i % 3] : kinds[k]);
        if (k === 1 && i % 2 === 0) sphere(c, px + w.x * 105 + 30, py + w.y * 105 + 8, 15, COL.h);
      }
    }
  },
  beakers: (c, a) => {
    const { cx, cy } = center(a);
    const cols = ['#60a5fa', '#e2e8f0', '#a16207'];
    [0, 1, 2].forEach((k) => {
      const x = cx - 380 + k * 270,
        y = cy - 150 + Math.sin(a.t * 1.3 + k) * 10;
      beaker(c, x, y, 220, 300, 0.7, cols[k], a.t, {
        draw: (v) => dots(c, v.ix, v.top, v.iw, v.bottom - v.top, 18 + k * 10, a.t, ['#fff'], 3 + k * 3, { seed: k, amp: 10, shade: false, alpha: 0.7 }),
      });
    });
    c.save();
    c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(cx - 520, 0, cx + 520, 0);
    g.addColorStop(0, 'rgba(255,255,200,0.7)');
    g.addColorStop(1, 'rgba(255,255,200,0.05)');
    c.fillStyle = g;
    c.fillRect(cx - 520, cy - 14 + 70, 1040, 28);
    c.restore();
  },
  brown: (c, a) => {
    const { cx, cy } = center(a);
    for (let i = 0; i < 60; i++) {
      const w = wander(i, a.t * 1.4, 5);
      const x = cx + (hash(i) - 0.5) * 760 + w.x * 70;
      const y = cy + (hash(i + 99) - 0.5) * 640 + w.y * 70;
      sphere(c, x, y, 10 + (i % 5 === 0 ? 24 : 0), i % 5 === 0 ? '#f472b6' : '#7dd3fc', 0.9);
    }
  },
  funnel: (c, a) => {
    const { cx, cy } = center(a);
    c.beginPath();
    c.moveTo(cx - 190, cy - 230);
    c.lineTo(cx + 190, cy - 230);
    c.lineTo(cx + 24, cy + 20);
    c.lineTo(cx + 24, cy + 130);
    c.lineTo(cx - 24, cy + 130);
    c.lineTo(cx - 24, cy + 20);
    c.closePath();
    c.fillStyle = 'rgba(255,255,255,0.08)';
    c.fill();
    c.strokeStyle = 'rgba(190,225,255,0.6)';
    c.lineWidth = 5;
    c.stroke();
    for (let i = 0; i < 10; i++) {
      const p = (a.t * 0.5 + i / 10) % 1;
      sphere(c, cx + Math.sin(i * 3) * 14, cy + 130 + p * 160, 9, '#38bdf8');
    }
    beaker(c, cx - 150, cy + 240, 300, 200, 0.4 + 0.2 * Math.sin(a.t), '#38bdf8', a.t);
    for (let i = 0; i < 14; i++) {
      const w = wander(i, a.t, 2);
      sphere(c, cx + w.x * 120, cy - 150 + Math.abs(w.y) * 50 + 40, 11, '#a16207');
    }
  },
  dissolve: (c, a) => {
    const { cx, cy } = center(a);
    beaker(c, cx - 190, cy - 190, 380, 420, 0.75, '#38bdf8', a.t, {
      draw: (v) => {
        dots(c, v.ix, v.top, v.iw, v.bottom - v.top, 40, a.t, [COL.na, COL.cl], 11, { amp: 24, speed: 1.5 });
        bubblesUp(c, v.ix, v.top, v.iw, v.bottom - v.top, 10, a.t);
      },
    });
    flame(c, cx, cy + 300, 40, a.t);
  },
  stack: (c, a) => {
    const { cx, cy } = center(a);
    [0, 1, 2].forEach((k) => {
      const x = cx - 420 + k * 290;
      beaker(c, x, cy - 160, 230, 320, 0.7, '#38bdf8', a.t, {
        draw: (v) => {
          dots(c, v.ix, v.top, v.iw, v.bottom - v.top, 16 + k * 8, a.t, [COL.na], 10, { amp: 16, seed: k });
          if (k > 0) for (let i = 0; i < 8 * k; i++) sphere(c, v.ix + 20 + ((i * 29) % (v.iw - 40)), v.bottom - 12 - (i % 3) * 16, 10, COL.na);
        },
      });
    });
  },
  graph: (c, a) => {
    const { cx, cy } = center(a);
    const x0 = cx - 380,
      y0 = cy + 260;
    c.strokeStyle = 'rgba(255,255,255,0.6)';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(x0, cy - 280);
    c.lineTo(x0, y0);
    c.lineTo(x0 + 780, y0);
    c.stroke();
    const p = E.io(seg(a.t, 0.3, 3));
    c.beginPath();
    for (let i = 0; i <= 60 * p; i++) {
      const u = i / 60;
      const x = x0 + u * 760,
        y = y0 - Math.pow(u, 2.2) * 520;
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.strokeStyle = '#fbbf24';
    c.lineWidth = 8;
    c.stroke();
    sphere(c, x0 + p * 760, y0 - Math.pow(p, 2.2) * 520, 18, '#f472b6');
  },
  calc: (c, a) => {
    const { cx, cy } = center(a);
    const items = ['$36 g$', '$100 g$', '$x$', '$÷$', '$×$', '$=$', '$250 g$', '$90 g$'];
    items.forEach((s, i) => {
      const w = wander(i, a.t * 0.6, 7);
      const x = cx + (hash(i * 1.7) - 0.5) * 640 + w.x * 40,
        y = cy + (hash(i * 4.1) - 0.5) * 560 + w.y * 40;
      label(c, s, x, y, 70 + (i % 3) * 14, rgba(['#fbbf24', '#38bdf8', '#f472b6', '#34d399'][i % 4], 0.9), 'center', 800);
    });
  },
  ph: (c, a) => {
    const { cx, cy } = center(a);
    const g = c.createLinearGradient(cx - 400, 0, cx + 400, 0);
    ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#7c3aed'].forEach((col, i) => g.addColorStop(i / 6, col));
    rr(c, cx - 400, cy - 40, 800, 80, 40);
    c.fillStyle = g;
    c.fill();
    const px = cx - 400 + (0.5 + 0.5 * Math.sin(a.t * 0.9)) * 800;
    sphere(c, px, cy, 34, '#ffffff');
    label(c, 'pH', px, cy - 100, 60, '#fff', 'center', 800);
    for (let i = 0; i <= 14; i += 2) label(c, fa14(i), cx - 400 + (i / 14) * 800, cy + 90, 28, 'rgba(255,255,255,0.8)');
  },
  tubes: (c, a) => {
    const { cx, cy } = center(a);
    const cols = ['#ef4444', '#facc15', '#22c55e', '#3b82f6', '#a855f7'];
    cols.forEach((col, i) => {
      tube(c, cx - 330 + i * 165, cy - 200 + Math.sin(a.t * 1.5 + i) * 10, 80, 420, 0.65, col, a.t);
    });
  },
  powers: (c, a) => {
    const { cx, cy } = center(a);
    for (let i = 0; i < 8; i++) {
      const y = cy - 300 + i * 85;
      const k = E.out(seg(a.t, 0.3 + i * 0.25, 1.0 + i * 0.25));
      label(c, `$10^{-${i}}$`, cx - 200 + (1 - k) * 200, y, 54, rgba('#a78bfa', k), 'center', 800);
      c.fillStyle = rgba('#38bdf8', 0.8 * k);
      c.fillRect(cx - 40, y - 14, 420 * Math.pow(10, -i * 0.28) * k, 28);
    }
  },
  trophy: (c, a) => {
    const { cx, cy } = center(a);
    box3(c, cx - 150, cy, 120, 120, 120, a.t * 0.5, 0.5, '#38bdf8', 0.9);
    lattice3(c, cx + 170, cy, 4, 80, a.t * 0.5, 0.5, 26, 16, COL.na, COL.cl);
  },
};
const fa14 = (n: number) => '۰۱۲۳۴۵۶۷۸۹'.split('')[n % 10] === undefined ? '' : String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]);

export function mixColor(a: string, b: string, t: number) {
  return mixHex(a, b, clamp(t));
}
export { paragraph, W };

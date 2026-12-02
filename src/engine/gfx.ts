// ابزارهای ترسیم تجهیزات آزمایشگاهی، ذرات و اشیای شبه‌سه‌بعدی
import { Ctx, clamp, hash, mixHex, rgba, wander, sphere, label, rr, pill } from './core';

export const GLASS = 'rgba(190,225,255,0.55)';

export interface Vessel {
  ix: number; // چپ داخل
  iw: number; // پهنای داخل
  top: number; // سطح مایع
  bottom: number; // کف
  cx: number;
}

function liquid(c: Ctx, x0: number, w: number, top: number, bottom: number, color: string, t: number, alpha = 0.85) {
  const g = c.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, rgba(color, alpha * 0.78));
  g.addColorStop(1, rgba(color, alpha));
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x0 - 20, bottom + 40);
  c.lineTo(x0 - 20, top);
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const px = x0 - 20 + ((w + 40) * i) / N;
    c.lineTo(px, top + Math.sin(t * 2.4 + i * 0.9) * 2.2);
  }
  c.lineTo(x0 + w + 20, bottom + 40);
  c.closePath();
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.fillRect(x0 - 20, top - 1, w + 40, 3);
}

/** بشر: (x,y) گوشهٔ بالا-چپ */
export function beaker(c: Ctx, x: number, y: number, w: number, h: number, level: number, color: string | null, t = 0, o: { alpha?: number; marks?: boolean; draw?: (v: Vessel) => void } = {}): Vessel {
  const r = Math.min(26, w * 0.12);
  const path = () => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x, y + h - r);
    c.quadraticCurveTo(x, y + h, x + r, y + h);
    c.lineTo(x + w - r, y + h);
    c.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
    c.lineTo(x + w, y);
  };
  const top = y + h - clamp(level) * (h - 8);
  const v: Vessel = { ix: x, iw: w, top, bottom: y + h, cx: x + w / 2 };
  c.save();
  path();
  c.closePath();
  c.fillStyle = 'rgba(255,255,255,0.05)';
  c.fill();
  c.clip();
  if (color && level > 0) liquid(c, x, w, top, y + h, color, t, o.alpha ?? 0.85);
  if (o.draw) o.draw(v);
  const hl = c.createLinearGradient(x, 0, x + w, 0);
  hl.addColorStop(0, 'rgba(255,255,255,0.22)');
  hl.addColorStop(0.12, 'rgba(255,255,255,0.02)');
  hl.addColorStop(0.85, 'rgba(255,255,255,0.02)');
  hl.addColorStop(1, 'rgba(255,255,255,0.12)');
  c.fillStyle = hl;
  c.fillRect(x, y, w, h);
  c.restore();
  c.save();
  path();
  c.strokeStyle = GLASS;
  c.lineWidth = 4;
  c.lineJoin = 'round';
  c.stroke();
  c.beginPath();
  c.moveTo(x - 12, y - 5);
  c.lineTo(x, y);
  c.moveTo(x + w + 12, y - 5);
  c.lineTo(x + w, y);
  c.stroke();
  if (o.marks !== false) {
    c.strokeStyle = 'rgba(255,255,255,0.35)';
    c.lineWidth = 2;
    for (let i = 1; i <= 4; i++) {
      const my = y + (h * i) / 5;
      c.beginPath();
      c.moveTo(x + w, my);
      c.lineTo(x + w - (i % 2 ? 16 : 26), my);
      c.stroke();
    }
  }
  c.restore();
  return v;
}

/** ارلن (مخروطی) با مرکز افقی cx و بالای y */
export function conical(c: Ctx, cx: number, y: number, topW: number, botW: number, h: number, level: number, color: string | null, t = 0, draw?: (v: Vessel) => void): Vessel {
  const neckH = h * 0.28;
  const path = () => {
    c.beginPath();
    c.moveTo(cx - topW / 2, y);
    c.lineTo(cx - topW / 2, y + neckH);
    c.lineTo(cx - botW / 2, y + h - 10);
    c.quadraticCurveTo(cx - botW / 2, y + h, cx - botW / 2 + 12, y + h);
    c.lineTo(cx + botW / 2 - 12, y + h);
    c.quadraticCurveTo(cx + botW / 2, y + h, cx + botW / 2, y + h - 10);
    c.lineTo(cx + topW / 2, y + neckH);
    c.lineTo(cx + topW / 2, y);
  };
  const top = y + h - clamp(level) * (h - 6);
  const v: Vessel = { ix: cx - botW / 2, iw: botW, top, bottom: y + h, cx };
  c.save();
  path();
  c.closePath();
  c.fillStyle = 'rgba(255,255,255,0.05)';
  c.fill();
  c.clip();
  if (color && level > 0) liquid(c, cx - botW / 2, botW, top, y + h, color, t);
  if (draw) draw(v);
  c.fillStyle = 'rgba(255,255,255,0.1)';
  c.fillRect(cx - botW / 2, y, botW * 0.18, h);
  c.restore();
  path();
  c.strokeStyle = GLASS;
  c.lineWidth = 4;
  c.lineJoin = 'round';
  c.stroke();
  return v;
}

/** بالن ته‌گرد با گردن */
export function roundFlask(c: Ctx, cx: number, cy: number, r: number, neckW: number, neckTop: number, level: number, color: string | null, t = 0, draw?: (v: Vessel) => void): Vessel {
  const dx = neckW / 2;
  const dy = Math.sqrt(r * r - dx * dx);
  const path = () => {
    c.beginPath();
    c.moveTo(cx - dx, neckTop);
    c.lineTo(cx - dx, cy - dy);
    c.arc(cx, cy, r, Math.atan2(-dy, -dx), Math.atan2(-dy, dx), true);
    c.lineTo(cx + dx, neckTop);
  };
  const top = cy + r - clamp(level) * (r * 2);
  const v: Vessel = { ix: cx - r, iw: r * 2, top, bottom: cy + r, cx };
  c.save();
  path();
  c.closePath();
  c.fillStyle = 'rgba(255,255,255,0.05)';
  c.fill();
  c.clip();
  if (color && level > 0) liquid(c, cx - r, r * 2, top, cy + r, color, t);
  if (draw) draw(v);
  const g = c.createRadialGradient(cx - r * 0.4, cy - r * 0.4, 4, cx - r * 0.4, cy - r * 0.4, r * 0.7);
  g.addColorStop(0, 'rgba(255,255,255,0.28)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(cx - r, cy - r, r * 2, r * 2);
  c.restore();
  path();
  c.strokeStyle = GLASS;
  c.lineWidth = 4;
  c.stroke();
  return v;
}

/** لولهٔ آزمایش: مرکز cx و بالای y */
export function tube(c: Ctx, cx: number, y: number, w: number, h: number, level: number, color: string | null, t = 0, draw?: (v: Vessel) => void): Vessel {
  const r = w / 2;
  const path = () => {
    c.beginPath();
    c.moveTo(cx - r, y);
    c.lineTo(cx - r, y + h - r);
    c.arc(cx, y + h - r, r, Math.PI, 0, true);
    c.lineTo(cx + r, y);
  };
  const top = y + h - clamp(level) * (h - 4);
  const v: Vessel = { ix: cx - r, iw: w, top, bottom: y + h, cx };
  c.save();
  path();
  c.closePath();
  c.fillStyle = 'rgba(255,255,255,0.05)';
  c.fill();
  c.clip();
  if (color && level > 0) liquid(c, cx - r, w, top, y + h, color, t, 0.9);
  if (draw) draw(v);
  c.fillStyle = 'rgba(255,255,255,0.18)';
  c.fillRect(cx - r + 4, y, w * 0.16, h);
  c.restore();
  path();
  c.strokeStyle = GLASS;
  c.lineWidth = 3.5;
  c.stroke();
  c.beginPath();
  c.moveTo(cx - r - 6, y - 2);
  c.lineTo(cx + r + 6, y - 2);
  c.stroke();
  return v;
}

export function flame(c: Ctx, x: number, y: number, s: number, t: number, power = 1) {
  const fl = (k: number, col: string, a: number) => {
    const hh = s * k * (0.9 + 0.12 * Math.sin(t * 19 + k * 4) + 0.06 * Math.sin(t * 31)) * power;
    const sway = Math.sin(t * 9 + k * 3) * s * 0.06;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x - s * 0.5 * k, y - hh * 0.35, x - s * 0.2 * k + sway, y - hh * 0.75, x + sway, y - hh);
    c.bezierCurveTo(x + s * 0.2 * k + sway, y - hh * 0.75, x + s * 0.5 * k, y - hh * 0.35, x, y);
    c.fillStyle = rgba(col, a);
    c.fill();
  };
  c.save();
  c.globalCompositeOperation = 'lighter';
  const glow = c.createRadialGradient(x, y - s * 0.5, 4, x, y - s * 0.5, s * 2);
  glow.addColorStop(0, 'rgba(255,170,60,0.35)');
  glow.addColorStop(1, 'rgba(255,170,60,0)');
  c.fillStyle = glow;
  c.fillRect(x - s * 2, y - s * 2.5, s * 4, s * 3);
  c.restore();
  fl(1.5, '#ff7a1a', 0.9);
  fl(1.1, '#ffc23d', 0.95);
  fl(0.6, '#8fd3ff', 0.95);
}

export function burner(c: Ctx, x: number, y: number, t: number, on = true, s = 34) {
  rr(c, x - 38, y + 40, 76, 16, 6);
  c.fillStyle = '#475569';
  c.fill();
  rr(c, x - 14, y, 28, 44, 6);
  const g = c.createLinearGradient(x - 14, 0, x + 14, 0);
  g.addColorStop(0, '#94a3b8');
  g.addColorStop(0.5, '#e2e8f0');
  g.addColorStop(1, '#64748b');
  c.fillStyle = g;
  c.fill();
  if (on) flame(c, x, y, s, t);
}

export function thermometer(c: Ctx, x: number, y: number, h: number, v: number, text: string, color = '#ef4444') {
  const w = 22;
  rr(c, x - w / 2, y, w, h, w / 2);
  c.fillStyle = 'rgba(255,255,255,0.10)';
  c.fill();
  c.strokeStyle = GLASS;
  c.lineWidth = 3;
  c.stroke();
  const lh = clamp(v) * (h - 14);
  rr(c, x - 5, y + h - 10 - lh, 10, lh + 6, 5);
  c.fillStyle = color;
  c.fill();
  c.beginPath();
  c.arc(x, y + h + 6, 17, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
  c.strokeStyle = GLASS;
  c.stroke();
  label(c, text, x, y - 24, 26, '#fff', 'center', 700);
}

/** ذرات متحرک در یک مستطیل */
export function dots(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  n: number,
  t: number,
  colors: string[],
  r: number,
  o: { seed?: number; amp?: number; speed?: number; yOffset?: number; shade?: boolean; alpha?: number; layer?: [number, number] } = {}
) {
  const amp = o.amp ?? 14,
    sp = o.speed ?? 1;
  for (let i = 0; i < n; i++) {
    const s = (o.seed ?? 0) + i * 1.37;
    const bx = x + amp + hash(s) * (w - amp * 2);
    const by = y + amp + hash(s + 9.1) * (h - amp * 2);
    const wd = wander(i, t * sp, o.seed ?? 0);
    const px = bx + wd.x * amp,
      py = by + wd.y * amp;
    const col = colors[i % colors.length];
    if (o.shade === false) {
      c.globalAlpha = o.alpha ?? 1;
      c.beginPath();
      c.arc(px, py, r, 0, Math.PI * 2);
      c.fillStyle = col;
      c.fill();
      c.globalAlpha = 1;
    } else sphere(c, px, py, r, col, o.alpha ?? 1);
  }
}

export function lens(c: Ctx, cx: number, cy: number, r: number, inner: (c: Ctx) => void, ring = '#38bdf8', bg = 'rgba(8,16,36,0.92)') {
  c.save();
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  c.fillStyle = bg;
  c.fill();
  c.clip();
  inner(c);
  const g = c.createRadialGradient(cx, cy, r * 0.6, cx, cy, r);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.5)');
  c.fillStyle = g;
  c.fillRect(cx - r, cy - r, r * 2, r * 2);
  c.restore();
  c.beginPath();
  c.arc(cx, cy, r, 0, Math.PI * 2);
  c.strokeStyle = ring;
  c.lineWidth = 7;
  c.stroke();
  c.beginPath();
  c.arc(cx, cy, r + 9, 0, Math.PI * 2);
  c.strokeStyle = rgba(ring, 0.3);
  c.lineWidth = 3;
  c.stroke();
}

/** پس‌زمینهٔ سینمایی با حباب‌های نور */
export function backdrop(c: Ctx, W: number, H: number, t: number, c1: string, c2: string, accent: string) {
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const px = (hash(i * 3.3) * 1.2 - 0.1) * W + Math.sin(t * 0.15 + i) * 60;
    const py = (hash(i * 7.7) * 1.2 - 0.1) * H + Math.cos(t * 0.12 + i * 2) * 50;
    const r = 160 + hash(i * 1.9) * 260;
    const rg = c.createRadialGradient(px, py, 0, px, py, r);
    rg.addColorStop(0, rgba(accent, 0.09));
    rg.addColorStop(1, rgba(accent, 0));
    c.fillStyle = rg;
    c.fillRect(px - r, py - r, r * 2, r * 2);
  }
  c.restore();
  c.fillStyle = 'rgba(255,255,255,0.035)';
  for (let gx = 40; gx < W; gx += 60)
    for (let gy = 40; gy < H; gy += 60) {
      c.fillRect(gx, gy, 2, 2);
    }
}

// ---------- سه‌بعدی ساده ----------
export type V3 = [number, number, number];
export function rot3(p: V3, ry: number, rx: number): V3 {
  const [x, y, z] = p;
  const x1 = x * Math.cos(ry) + z * Math.sin(ry);
  const z1 = -x * Math.sin(ry) + z * Math.cos(ry);
  const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
  const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
  return [x1, y2, z2];
}

/** جعبهٔ سه‌بعدی (بلور) با نورپردازی */
export function box3(c: Ctx, cx: number, cy: number, sx: number, sy: number, sz: number, ry: number, rx: number, color: string, alpha = 1) {
  const vs: V3[] = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1]) vs.push([a * sx, b * sy, d * sz]);
  const faces: [number[], V3][] = [
    [[0, 1, 3, 2], [-1, 0, 0]],
    [[4, 5, 7, 6], [1, 0, 0]],
    [[0, 1, 5, 4], [0, -1, 0]],
    [[2, 3, 7, 6], [0, 1, 0]],
    [[0, 2, 6, 4], [0, 0, -1]],
    [[1, 3, 7, 5], [0, 0, 1]],
  ];
  const pv = vs.map((v) => rot3(v, ry, rx));
  const list = faces.map(([idx, n]) => {
    const nn = rot3(n, ry, rx);
    const z = idx.reduce((a, i) => a + pv[i][2], 0) / 4;
    return { idx, nn, z };
  });
  list.sort((a, b) => b.z - a.z);
  c.save();
  c.globalAlpha *= alpha;
  for (const f of list) {
    if (f.nn[2] > 0.02 && false) continue;
    const light = clamp(0.55 + (-f.nn[0] * 0.35 - f.nn[1] * 0.45 - f.nn[2] * 0.25), 0.2, 1.15);
    c.beginPath();
    f.idx.forEach((i, k) => {
      const [px, py] = pv[i];
      if (k) c.lineTo(cx + px, cy + py);
      else c.moveTo(cx + px, cy + py);
    });
    c.closePath();
    c.fillStyle = light > 0.8 ? mixHex(color, '#ffffff', (light - 0.8) * 1.2) : mixHex(color, '#000000', (0.8 - light) * 0.8);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.4)';
    c.lineWidth = 1.5;
    c.stroke();
  }
  c.restore();
}

/** شبکهٔ بلوری سه‌بعدی (مثل NaCl) */
export function lattice3(c: Ctx, cx: number, cy: number, n: number, gap: number, ry: number, rx: number, rA: number, rB: number, cA: string, cB: string, alpha = 1) {
  const pts: { p: V3; col: string; r: number }[] = [];
  const o = (n - 1) / 2;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      for (let k = 0; k < n; k++) {
        const p = rot3([(i - o) * gap, (j - o) * gap, (k - o) * gap], ry, rx);
        const even = (i + j + k) % 2 === 0;
        pts.push({ p, col: even ? cA : cB, r: even ? rA : rB });
      }
  pts.sort((a, b) => b.p[2] - a.p[2]);
  // پیوندها
  c.save();
  c.globalAlpha *= alpha;
  for (const q of pts) {
    const persp = 1 + q.p[2] / 1600;
    sphere(c, cx + q.p[0] * persp, cy + q.p[1] * persp, q.r * persp, q.col);
  }
  c.restore();
}

// ---------- اشیای مصور ----------
export function spark(c: Ctx, x: number, y: number, r: number, a = 1, color = '#ffffff') {
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = color;
  c.lineWidth = 3;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - r, y);
  c.lineTo(x + r, y);
  c.moveTo(x, y - r);
  c.lineTo(x, y + r);
  c.moveTo(x - r * 0.6, y - r * 0.6);
  c.lineTo(x + r * 0.6, y + r * 0.6);
  c.moveTo(x - r * 0.6, y + r * 0.6);
  c.lineTo(x + r * 0.6, y - r * 0.6);
  c.stroke();
  c.restore();
}

export function bubblesUp(c: Ctx, x: number, y: number, w: number, h: number, n: number, t: number, speed = 1, rad = 5, alpha = 0.7) {
  c.save();
  c.strokeStyle = `rgba(255,255,255,${alpha})`;
  c.fillStyle = `rgba(255,255,255,${alpha * 0.25})`;
  c.lineWidth = 2;
  for (let i = 0; i < n; i++) {
    const ph = (hash(i * 2.2) + t * speed * (0.18 + hash(i * 5.5) * 0.25)) % 1;
    const bx = x + hash(i * 9.1) * w + Math.sin(t * 2 + i) * 6;
    const by = y + h - ph * h;
    const r = rad * (0.5 + hash(i * 3.3) * 0.9);
    c.beginPath();
    c.arc(bx, by, r, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  c.restore();
}

/** برچسب‌گذاری با خط راهنما */
export function callout(c: Ctx, text: string, tx: number, ty: number, px: number, py: number, color = '#fbbf24', a = 1, size = 26) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha *= a;
  c.strokeStyle = color;
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(px, py);
  c.lineTo(tx, ty);
  c.stroke();
  c.beginPath();
  c.arc(px, py, 6, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
  pill(c, text, tx, ty, color, size, 'center');
  c.restore();
}

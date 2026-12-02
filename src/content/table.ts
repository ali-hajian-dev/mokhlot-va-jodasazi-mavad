import { Ctx, E, seg, rr, rgba, label, paragraph } from '../engine/core';
import { Anim } from '../engine/scene';

/** جدول متحرک راست‌چین؛ ردیف i در گام i+1 ظاهر می‌شود */
export function drawTable(c: Ctx, a: Anim, heads: string[], rows: string[][], cols: string[], widths: number[], rowH: number, size = 30, top = 10) {
  const { x, y, w } = a.box;
  const total = widths.reduce((s, v) => s + v, 0);
  const x0 = x + (w - total) / 2;
  const xs: number[] = [];
  let acc = x0 + total;
  widths.forEach((wd) => {
    acc -= wd;
    xs.push(acc);
  });
  const ap = E.out(seg(a.t, 0.3, 1));
  c.save();
  c.globalAlpha *= ap;
  heads.forEach((hd, i) => {
    rr(c, xs[i] + 5, y + top, widths[i] - 10, 74, 18);
    c.fillStyle = rgba(cols[i], 0.25);
    c.fill();
    c.strokeStyle = cols[i];
    c.lineWidth = 3;
    c.stroke();
    label(c, hd, xs[i] + widths[i] / 2, y + top + 38, 34, cols[i], 'center', 800);
  });
  c.restore();
  rows.forEach((r, ri) => {
    const rp = E.out(seg(a.sp, ri + 1, ri + 1.35));
    if (rp <= 0) return;
    c.save();
    c.globalAlpha *= rp;
    const yy = y + top + 90 + ri * (rowH + 10) + (1 - rp) * 24;
    r.forEach((cell, i) => {
      const on = a.step === ri + 1;
      rr(c, xs[i] + 5, yy, widths[i] - 10, rowH, 16);
      c.fillStyle = on ? 'rgba(255,255,255,0.13)' : 'rgba(255,255,255,0.06)';
      c.fill();
      if (on) {
        c.strokeStyle = rgba(cols[i], 0.7);
        c.lineWidth = 2.5;
        c.stroke();
      }
      const ww = widths[i] - 36;
      paragraph(c, cell, xs[i] + widths[i] / 2, yy + rowH / 2 - (cell.length > 24 && i > 0 ? size * 0.85 : size * 0.8), {
        size: i === 0 ? size : size - 2,
        w: ww,
        align: 'center',
        color: i === 0 ? '#e2e8f0' : '#fff',
        weight: i === 0 ? 800 : 600,
        lh: 1.45,
      });
    });
    c.restore();
  });
}

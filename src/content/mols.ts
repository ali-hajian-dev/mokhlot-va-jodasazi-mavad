// ترسیم مولکول‌ها و اتم‌ها
import { Ctx, sphere } from '../engine/core';
import { COL } from './kit';

type At = [number, number, number, string]; // dx, dy, r, color

function build(c: Ctx, x: number, y: number, ang: number, s: number, atoms: At[], bonds: [number, number][], alpha = 1) {
  const ca = Math.cos(ang),
    sa = Math.sin(ang);
  const P = atoms.map(([dx, dy, r, col]) => ({ x: x + (dx * ca - dy * sa) * s, y: y + (dx * sa + dy * ca) * s, r: r * s, col }));
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = 'rgba(226,232,240,0.85)';
  c.lineWidth = 7 * s;
  c.lineCap = 'round';
  bonds.forEach(([i, j]) => {
    c.beginPath();
    c.moveTo(P[i].x, P[i].y);
    c.lineTo(P[j].x, P[j].y);
    c.stroke();
  });
  c.restore();
  P.forEach((p) => sphere(c, p.x, p.y, p.r, p.col, alpha));
}

export const mol = {
  h2o: (c: Ctx, x: number, y: number, ang = 0, s = 1, al = 1) =>
    build(c, x, y, ang, s, [[0, 0, 19, COL.o], [-24, 18, 11, COL.h], [24, 18, 11, COL.h]], [[0, 1], [0, 2]], al),
  o2: (c: Ctx, x: number, y: number, ang = 0, s = 1, al = 1) =>
    build(c, x, y, ang, s, [[-14, 0, 15, COL.o], [14, 0, 15, COL.o]], [[0, 1]], al),
  n2: (c: Ctx, x: number, y: number, ang = 0, s = 1, al = 1) =>
    build(c, x, y, ang, s, [[-13, 0, 14, '#60a5fa'], [13, 0, 14, '#60a5fa']], [[0, 1]], al),
  co2: (c: Ctx, x: number, y: number, ang = 0, s = 1, al = 1) =>
    build(c, x, y, ang, s, [[0, 0, 15, '#94a3b8'], [-30, 0, 14, COL.o], [30, 0, 14, COL.o]], [[0, 1], [0, 2]], al),
  h2: (c: Ctx, x: number, y: number, ang = 0, s = 1, al = 1) =>
    build(c, x, y, ang, s, [[-10, 0, 10, COL.h], [10, 0, 10, COL.h]], [[0, 1]], al),
  cl2: (c: Ctx, x: number, y: number, ang = 0, s = 1, al = 1) =>
    build(c, x, y, ang, s, [[-16, 0, 17, COL.cl], [16, 0, 17, COL.cl]], [[0, 1]], al),
};

export type MolKey = keyof typeof mol;

import { ChapterDef, SceneDef } from '../engine/scene';
import { Ctx, E, seg, clamp, lerp, hash, wander, label, rr, glass, sphere, rgba, arrow, pill, ramp, fa, faNum, W, H, paragraph, mixHex } from '../engine/core';
import { beaker, lattice3, box3, Vessel, spark } from '../engine/gfx';
import { emblems, F, Q, G, R, S, A, Y, N, COL } from './kit';
import { UNI } from './ch09';

const AC = '#22d3ee';

const conc: SceneDef = {
  title: 'غلظت یون هیدروژن و pH',
  bullets: [
    'غلظت یون هیدروژن، $[H^{+}]$، شمار مول یون‌های $H^{+}$ در هر لیتر محلول است و با «مول بر لیتر» ($mol/L$) نشان داده می‌شود.',
    'رابطهٔ $[H^{+}]$ و pH این است:',
    F('[H^{+}] = 10^{-pH}'),
    'هرچه pH کمتر باشد، غلظت $H^{+}$ بیشتر و محلول اسیدی‌تر است. برای آب خالص، pH برابر ۷ است، پس $[H^{+}] = 10^{-7} mol/L$.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const bx = x + 90,
      by = y + 700,
      bw = 130;
    label(c, 'غلظت $H^{+}$ (نمودار ستونی خطی)', x + 505, y + 40, 28, AC, 'center', 800);
    for (let i = 0; i < 5; i++) {
      const pH = i + 1;
      const h = 560 * Math.pow(10, -i);
      const ap = E.out(seg(a.sp, 0.6 + i * 0.35, 1.2 + i * 0.35));
      const cx = bx + 820 - i * 190;
      rr(c, cx, by - Math.max(4, h * ap), bw, Math.max(4, h * ap), 8);
      c.fillStyle = ramp(UNI, pH + 0.3);
      c.fill();
      c.save();
      c.globalAlpha *= ap;
      label(c, `$pH = ${pH}$`, cx + bw / 2, by + 36, 26, '#fff', 'center', 800);
      label(c, `$10^{-${pH}}$`, cx + bw / 2, by - Math.max(4, h * ap) - 24, 28, '#fde68a', 'center', 800);
      c.restore();
    }
  },
};

function tableRows(c: Ctx, a: { sp: number; t: number; box: { x: number; y: number } }) {
  const { x, y } = a.box;
  const cols = [380, 480, 480, 400];
  const total = cols.reduce((p, v) => p + v, 0);
  const x0 = x + (1820 - total) / 2;
  const xs: number[] = [];
  let ac = x0 + total;
  cols.forEach((w) => {
    ac -= w;
    xs.push(ac);
  });
  ['pH', '$[H^{+}]$ (mol/L)', '$[OH^{-}]$ (mol/L)', 'نوع محلول'].forEach((h, i) => {
    rr(c, xs[i] + 3, y + 4, cols[i] - 6, 52, 12);
    c.fillStyle = 'rgba(255,255,255,0.13)';
    c.fill();
    label(c, h, xs[i] + cols[i] / 2, y + 31, 28, '#fff', 'center', 800);
  });
  for (let n = 0; n <= 14; n++) {
    const k = n < 7 ? 0 : n === 7 ? 1 : 2;
    const ap = E.out(seg(a.sp, k + (n < 7 ? n * 0.05 : n === 7 ? 0 : (n - 8) * 0.05), k + 0.3 + (n < 7 ? n * 0.05 : n === 7 ? 0 : (n - 8) * 0.05)));
    if (ap <= 0) continue;
    const yy = y + 62 + n * 42;
    c.save();
    c.globalAlpha *= ap;
    cols.forEach((w, i) => {
      rr(c, xs[i] + 3, yy, w - 6, 38, 8);
      c.fillStyle = i === 0 ? rgba(ramp(UNI, n + 0.2), 0.85) : 'rgba(255,255,255,0.06)';
      c.fill();
    });
    const t = (s: string, i: number, col = '#fff') => label(c, s, xs[i] + cols[i] / 2, yy + 20, 26, col, 'center', 700);
    t(fa(n), 0, n > 2 && n < 9 ? '#0b1220' : '#fff');
    t(n === 0 ? '$10^{0}$ = ۱' : `$10^{-${n}}$`, 1);
    t(14 - n === 0 ? '$10^{0}$ = ۱' : `$10^{-${14 - n}}$`, 2);
    t(n < 7 ? 'اسیدی' : n === 7 ? 'خنثی' : 'بازی', 3, n < 7 ? '#fca5a5' : n === 7 ? '#86efac' : '#93c5fd');
    c.restore();
  }
}
const table: SceneDef = {
  title: 'جدول pH از صفر تا چهارده',
  layout: 'full',
  bullets: [
    'در جدول زیر، برای هر pH مقدار $[H^{+}]$ و $[OH^{-}]$ آمده است. ابتدا محلول‌های اسیدی (pH از ۰ تا ۶) را می‌بینیم: $[H^{+}]$ از $[OH^{-}]$ بیشتر است.',
    'pH برابر ۷: $[H^{+}] = [OH^{-}] = 10^{-7}$ و محلول خنثی است.',
    'محلول‌های بازی (pH از ۸ تا ۱۴): $[OH^{-}]$ از $[H^{+}]$ بیشتر است. با هر واحد افزایش pH، $[H^{+}]$ ده برابر کم و $[OH^{-}]$ ده برابر زیاد می‌شود.',
  ],
  draw: (c, a) => tableRows(c, a),
};

const tenfold: SceneDef = {
  title: 'چرا یک واحد pH یعنی ده برابر؟',
  bullets: [
    'اگر pH یک واحد زیاد شود، توان ده یک واحد کم می‌شود: $10^{-3} → 10^{-4}$. یعنی $[H^{+}]$ ده برابر کمتر می‌شود.',
    'نمایش نمادین: هر نقطه نمایندهٔ مقدار معینی از $H^{+}$ است. در pH=3 شمار ۱۰۰ نقطه، در pH=4 شمار ۱۰ نقطه و در pH=5 فقط ۱ نقطه داریم.',
    'پس اختلاف یک واحد pH، ده برابر غلظت؛ اختلاف دو واحد، $10^{2} = 100$ برابر؛ و اختلاف سه واحد، $10^{3} = 1000$ برابر است.',
    'مثال: آب‌لیمو (pH≈۲) و قهوه (pH≈۵): $10^{-2} ÷ 10^{-5} = 10^{3}$. آب‌لیمو ۱۰۰۰ برابر قهوه یون $H^{+}$ دارد.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const counts = [100, 10, 1];
    [0, 1, 2].forEach((k) => {
      const cx = x + 850 - k * 340;
      const ap = E.out(seg(a.sp, 0.5 + k * 0.5, 1.1 + k * 0.5));
      c.save();
      c.globalAlpha *= Math.max(ap, a.sp < 1 ? 0 : 0) || ap;
      beaker(c, cx - 140, y + 80, 280, 380, 0.7, ramp(UNI, 3 + k + 0.2), a.t, {
        alpha: 0.45,
        draw: (v: Vessel) => {
          for (let i = 0; i < counts[k]; i++) {
            const w = wander(i, a.t, k);
            sphere(c, v.ix + 14 + hash(i * 3 + k) * (v.iw - 28) + w.x * 5, v.top + 14 + hash(i * 7 + k) * (v.bottom - v.top - 28) + w.y * 5, counts[k] === 1 ? 14 : 6, '#ef4444');
          }
        },
      });
      label(c, `$pH = ${3 + k}$`, cx, y + 520, 36, '#fff', 'center', 800);
      label(c, `$10^{-${3 + k}}$ mol/L`, cx, y + 575, 32, '#fde68a', 'center', 800);
      if (k > 0) {
        arrow(c, cx + 250, y + 270, cx + 195, y + 270, '#fff', 5, 16);
        label(c, '÷ ۱۰', cx + 222, y + 235, 26, '#fb7185', 'center', 800);
      }
      c.restore();
    });
    const q = E.out(seg(a.sp, 2, 2.6));
    c.save();
    c.globalAlpha *= q;
    rr(c, x + 80, y + 650, 850, 120, 24);
    c.fillStyle = 'rgba(255,255,255,0.08)';
    c.fill();
    label(c, a.sp < 3 ? '۱ واحد ⇒ ۱۰ برابر · ۲ واحد ⇒ ۱۰۰ برابر · ۳ واحد ⇒ ۱۰۰۰ برابر' : '$10^{-2} ÷ 10^{-5} = 10^{3}$', x + 505, y + 710, a.sp < 3 ? 28 : 44, '#34d399', 'center', 800);
    c.restore();
  },
};

const seesaw: SceneDef = {
  title: 'حاصل‌ضرب غلظت‌ها در آب',
  bullets: [
    'در آب و محلول‌های آبی در دمای ۲۵°C، حاصل‌ضرب غلظت یون‌های هیدروژن و هیدروکسید همواره ثابت است:',
    F('[H^{+}] × [OH^{-}] = 10^{-14}'),
    'در آب خالص: $[H^{+}] = [OH^{-}] = 10^{-7}$ و pH برابر ۷ است؛ ترازو در تعادل است.',
    'اگر $[H^{+}]$ ده برابر شود، $[OH^{-}]$ ده برابر کم می‌شود. مجموع توان‌ها همیشه ۱۴ است: $pH + pOH = 14$.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const pH = a.sp < 2 ? 7 : a.sp < 3 ? lerp(7, 3, E.io(seg(a.sp, 2, 2.8))) : a.sp < 4 ? lerp(3, 11, E.io(seg(a.sp, 3, 3.9))) : lerp(11, 7, E.io(seg(a.sp, 4, 4.6)));
    const pn = Math.round(pH * 10) / 10;
    const ang = (7 - pH) * 0.045;
    const cx = x + 505,
      cy = y + 430;
    c.fillStyle = '#64748b';
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx - 70, cy + 190);
    c.lineTo(cx + 70, cy + 190);
    c.closePath();
    c.fill();
    c.save();
    c.translate(cx, cy);
    c.rotate(-ang);
    rr(c, -400, -12, 800, 24, 10);
    c.fillStyle = '#e2e8f0';
    c.fill();
    // دو کفه: سمت چپ H+ (اسیدی) و سمت راست OH-
    [[-340, '#ef4444', `$[H^{+}] = 10^{-${faNum(pn, 1)}}$`, 'H'], [340, '#2563eb', `$[OH^{-}] = 10^{-${faNum(14 - pn, 1)}}$`, 'OH']].forEach(([px, col, txt]) => {
      c.save();
      c.translate(px as number, 0);
      c.rotate(ang);
      rr(c, -90, -150, 180, 150, 14);
      c.fillStyle = rgba(col as string, 0.25);
      c.fill();
      c.strokeStyle = col as string;
      c.lineWidth = 3;
      c.stroke();
      const sz = (px as number) < 0 ? Math.pow(10, -(pH - 1) / 6) : Math.pow(10, -(14 - pH - 1) / 6);
      sphere(c, 0, -60, 14 + 52 * clamp(sz * 1.4), col as string);
      label(c, txt as string, 0, -190, 24, '#fff', 'center', 800);
      c.restore();
    });
    c.restore();
    label(c, `$pH = ${faNum(pn, 1)}$`, cx, y + 80, 48, ramp(UNI, pn), 'center', 800);
    label(c, `$pOH = ${faNum(14 - pn, 1)}$ · مجموع = ۱۴`, cx, y + 150, 30, '#fde68a', 'center', 800);
    label(c, pn < 6.95 ? 'اسیدی' : pn > 7.05 ? 'بازی' : 'خنثی', cx, y + 720, 40, pn < 6.95 ? '#fca5a5' : pn > 7.05 ? '#93c5fd' : '#86efac', 'center', 800);
  },
};

function dial(c: Ctx, cx: number, cy: number, r: number, pH: number, col = '#fff', lab = '') {
  for (let i = 0; i < 140; i++) {
    const a0 = Math.PI + (i / 140) * Math.PI;
    c.beginPath();
    c.arc(cx, cy, r, a0, a0 + Math.PI / 140 + 0.01);
    c.strokeStyle = ramp(UNI, (i / 140) * 14);
    c.lineWidth = 36;
    c.stroke();
  }
  for (let p = 0; p <= 14; p += 1) {
    const an = Math.PI + (p / 14) * Math.PI;
    label(c, fa(p), cx + Math.cos(an) * (r + 44), cy + Math.sin(an) * (r + 44), 22, '#cbd5e1', 'center', 700);
  }
  const an = Math.PI + (pH / 14) * Math.PI;
  arrow(c, cx, cy, cx + Math.cos(an) * (r - 14), cy + Math.sin(an) * (r - 14), col, 7, 20);
  sphere(c, cx, cy, 16, col);
  if (lab) label(c, lab, cx + Math.cos(an) * (r + 100), cy + Math.sin(an) * (r + 100) - 10, 26, col, 'center', 800);
}
function ex(title: string, bullets: SceneDef['bullets'], pH: number, pH2?: number): SceneDef {
  return {
    title,
    bullets,
    draw: (c, a) => {
      const { x, y } = a.box;
      const cx = x + 505,
        cy = y + 400;
      const k = E.out(seg(a.sp, 3, 4));
      const cur = lerp(7, pH, E.io(seg(a.sp, 2, 4.5)));
      dial(c, cx, cy, 300, a.sp < 2 ? 7 : cur, '#fff');
      if (pH2 !== undefined) dial(c, cx, cy, 300, lerp(7, pH2, E.io(seg(a.sp, 4, 5.5))), '#fbbf24');
      const show = E.out(seg(a.sp, 5, 6));
      c.save();
      c.globalAlpha *= Math.max(k, 0);
      label(c, `$pH = ${pH}$`, cx, y + 520, 52, ramp(UNI, pH), 'center', 800);
      c.restore();
      c.save();
      c.globalAlpha *= show;
      label(c, pH2 !== undefined ? `$pH = ${pH2}$`.replace('pH', 'pH') : `$[H^{+}] = 10^{-${pH}}$`, cx, y + 600, 44, '#fde68a', 'center', 800);
      label(c, pH2 !== undefined ? `${fa(1000)} برابر` : `$[OH^{-}] = 10^{-${14 - pH}}$`, cx, y + 680, 44, '#93c5fd', 'center', 800);
      c.restore();
    },
  };
}
const e1 = ex('مثال ۱: از pH به غلظت', [
  Q('pH یک محلول برابر ۴ است. غلظت $H^{+}$ و $OH^{-}$ و نوع محلول را بیابید.'),
  R('$[H^{+}] = 10^{-pH}$ و $[H^{+}][OH^{-}] = 10^{-14}$'),
  F('[H^{+}] = 10^{-4} mol/L'),
  F('[OH^{-}] = 10^{-14} ÷ 10^{-4} = 10^{-10} mol/L'),
  A('$[H^{+}] = 10^{-4}$ و $[OH^{-}] = 10^{-10}$ مول بر لیتر؛ چون pH کمتر از ۷ و $[H^{+}]$ بیشتر از $[OH^{-}]$ است، محلول اسیدی است.'),
], 4);
const e2 = ex('مثال ۲: از غلظت به pH', [
  Q('غلظت $H^{+}$ در محلولی $10^{-9}$ mol/L است. pH و نوع محلول چیست؟'),
  R('اگر $[H^{+}] = 10^{-n}$ باشد، $pH = n$.'),
  F('[H^{+}] = 10^{-9}  ⇒  pH = 9'),
  F('[OH^{-}] = 10^{-14} ÷ 10^{-9} = 10^{-5} mol/L'),
  A('pH برابر ۹ است؛ چون pH بیشتر از ۷ و $[OH^{-}]$ بیشتر از $[H^{+}]$ است، محلول بازی است.'),
], 9);
const e3 = ex('مثال ۳: مقایسهٔ دو محلول', [
  Q('غلظت یون هیدروژن در محلولی با pH=۲ چند برابر محلولی با pH=۵ است؟'),
  G('$[H^{+}]_{1} = 10^{-2}$ و $[H^{+}]_{2} = 10^{-5}$'),
  F('10^{-2} ÷ 10^{-5} = 10^{-2+5} = 10^{3}'),
  A('هزار برابر؛ هر واحد اختلاف pH، ده برابر اختلاف غلظت است و اختلاف ۳ واحد، $10^{3} = 1000$ برابر.'),
], 2, 5);
const e4 = ex('مثال ۴: از غلظت هیدروکسید', [
  Q('در محلولی $[OH^{-}] = 10^{-3}$ mol/L است. pH آن چقدر است؟'),
  R('$[H^{+}] = 10^{-14} ÷ [OH^{-}]$'),
  F('[H^{+}] = 10^{-14} ÷ 10^{-3} = 10^{-11} mol/L'),
  F('pH = 11'),
  A('pH برابر ۱۱ است و محلول بازی است. (روش دیگر: $pOH = 3$ و $pH = 14 − 3 = 11$)'),
], 11);
const e5 = ex('مثال ۵: غلظت اعشاری', [
  Q('غلظت $H^{+}$ در محلولی ۰٫۰۰۱ mol/L است. pH آن چقدر است؟'),
  S('ابتدا عدد را به توان ده می‌نویسیم:'),
  F('0.001 = 1/1000 = 10^{-3} mol/L'),
  F('pH = 3'),
  A('pH برابر ۳ است و محلول اسیدی است؛ مثل نوشابه‌های گازدار.'),
], 3);

export const ch11: ChapterDef = {
  num: 11,
  name: 'محاسبات pH',
  short: 'محاسبات pH',
  accent: '#a78bfa',
  bg: ['#0f0b2a', '#1d1450'],
  goals: ['رابطهٔ غلظت یون هیدروژن و pH را بنویسیم.', 'جدول pH از ۰ تا ۱۴ را بخوانیم.', 'تفاوت ده‌برابری هر واحد pH را بفهمیم.', 'مثال‌های محاسباتی را حل کنیم.'],
  emblem: emblems.powers,
  scenes: [conc, table, tenfold, seesaw, e1, e2, e3, e4, e5],
};

// ================= مقدمه =================
const opening: SceneDef = {
  title: 'آغاز',
  bare: true,
  minDur: 15,
  bullets: [],
  draw: (c, a) => {
    for (let i = 0; i < 70; i++) {
      const w = wander(i, a.t * 0.7, 3);
      const x = hash(i * 3) * W + w.x * 50,
        y = hash(i * 7) * H + w.y * 50;
      sphere(c, x, y, 8 + hash(i) * 20, [COL.na, COL.cl, '#38bdf8', '#f472b6', '#fbbf24'][i % 5], 0.35);
    }
    const t1 = E.out(seg(a.t, 1, 2.6));
    const t2 = E.out(seg(a.t, 2.8, 4));
    c.save();
    c.globalAlpha = t1;
    label(c, 'علوم تجربی پایهٔ هشتم · فصل اول', W / 2, 330 - (1 - t1) * 30, 40, '#7dd3fc', 'center', 700);
    label(c, 'مخلوط و جداسازی مواد', W / 2, 450 - (1 - t1) * 30, 150, '#ffffff', 'center', 800);
    c.restore();
    c.save();
    c.globalAlpha = t2;
    c.fillStyle = 'rgba(56,189,248,0.7)';
    c.fillRect(W / 2 - 300 * t2, 540, 600 * t2, 5);
    label(c, 'یک مستند آموزشی موشن‌گرافیک', W / 2, 610, 42, '#e2e8f0', 'center', 600);
    c.restore();
    const t3 = E.out(seg(a.t, 5.5, 7));
    c.save();
    c.globalAlpha = t3;
    label(c, 'دبیر علوم: آقای موسوی‌زاده', W / 2, 760, 44, '#fde68a', 'center', 800);
    label(c, 'طراح و سازنده: علی حاجیان', W / 2, 835, 44, '#86efac', 'center', 800);
    c.restore();
    lattice3(c, 250, 830, 3, 60, a.t * 0.4, 0.5, 17, 12, COL.na, COL.cl, E.out(seg(a.t, 3, 4.5)) * 0.8);
    box3(c, W - 250, 830, 55, 55, 55, a.t * 0.5, 0.5, '#38bdf8', E.out(seg(a.t, 3, 4.5)) * 0.85);
  },
};

const NAMES: [string, string][] = [['دسته‌بندی مواد', '#38bdf8'], ['محلول، کلوئید، سوسپانسیون', '#22d3ee'], ['کلوئیدها', '#f472b6'], ['روش‌های جداسازی', '#a3e635'], ['انحلال‌پذیری', '#fbbf24'], ['سیرنشده، سیرشده، فراسیرشده', '#34d399'], ['نمودارهای انحلال‌پذیری', '#a78bfa'], ['حل مسئله‌های انحلال‌پذیری', '#f472b6'], ['اسید، باز و خنثی', '#fb7185'], ['شناساگرها', '#facc15'], ['محاسبات pH', '#a78bfa']];
const roadmap: SceneDef = {
  title: 'نقشهٔ راه آموزش',
  layout: 'full',
  bullets: [
    'در این آموزش، فصل «مخلوط و جداسازی مواد» را در یازده بخش و به‌صورت کاملاً تصویری یاد می‌گیریم. هیچ گوینده‌ای در کار نیست؛ توضیحات روی تصویر نوشته می‌شوند.',
    'ابتدا مواد را دسته‌بندی می‌کنیم؛ سپس محلول، کلوئید و سوسپانسیون و روش‌های جداسازی را با آزمایش می‌بینیم.',
    'پس از آن به انحلال‌پذیری، نمودارها و حل مسئله می‌رسیم و در پایان با اسیدها، بازها، شناساگرها و محاسبات pH آشنا می‌شویم.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    NAMES.forEach(([nm, col], i) => {
      const r = Math.floor(i / 4),
        k = i % 4;
      const cx = x + 1820 - 230 - k * 450,
        cy = y + 90 + r * 210;
      const ap = E.out(seg(a.t, 0.4 + i * 0.12, 1.1 + i * 0.12));
      const on = a.sp >= 1 ? (a.sp < 2 ? i < 2 : a.sp < 3 ? i >= 2 && i < 8 : i >= 8) : true;
      c.save();
      c.globalAlpha *= ap * (on ? 1 : 0.4);
      glass(c, cx - 210, cy, 420, 180, 24, 0.07, rgba(col, 0.7));
      c.beginPath();
      c.arc(cx + 150, cy + 55, 34, 0, 7);
      c.fillStyle = col;
      c.fill();
      label(c, fa(i + 1), cx + 150, cy + 57, 40, '#0b1220', 'center', 800);
      paragraph(c, nm, cx + 100, cy + 40, { size: 30, w: 270, color: '#fff', weight: 800, lh: 1.3 });
      c.restore();
    });
  },
};
export const intro: ChapterDef = { num: 0, name: 'مقدمه', short: 'مقدمه', accent: '#38bdf8', bg: ['#050d1f', '#0a2147'], goals: [], emblem: emblems.classify, scenes: [opening, roadmap] };

// ================= جمع‌بندی و تیتراژ =================
const summary: SceneDef = {
  title: 'نقشهٔ مفهومی فصل',
  layout: 'full',
  bullets: [
    'مواد به خالص (عنصر و ترکیب) و ناخالص (مخلوط همگن و ناهمگن) دسته‌بندی می‌شوند. محلول، کلوئید و سوسپانسیون سه نوع مخلوط‌اند که با اندازهٔ ذره‌ها، ته‌نشینی، صافی و اثر تیندال از هم تشخیص داده می‌شوند.',
    'مخلوط‌ها با روش‌های فیزیکی جدا می‌شوند: صاف کردن، تقطیر (ساده و جزءبه‌جزء)، تبلور، قیف جداکننده، تبخیر و کروماتوگرافی.',
    'انحلال‌پذیری به نوع ماده، دما و فشار (برای گازها) بستگی دارد و با محلول سیرنشده، سیرشده و فراسیرشده و نمودار و تناسب بررسی می‌شود.',
    'اسیدها و بازها با مقیاس pH (۰ تا ۱۴) و شناساگرها شناخته می‌شوند و رابطهٔ $[H^{+}] = 10^{-pH}$ نشان می‌دهد هر واحد pH یعنی تغییری ده‌برابر در غلظت $H^{+}$.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 910,
      cy = y + 340;
    const br: [string, string, number][] = [['دسته‌بندی مواد', '#38bdf8', 0], ['محلول، کلوئید، سوسپانسیون', '#22d3ee', 0], ['روش‌های جداسازی', '#a3e635', 1], ['انحلال‌پذیری و نمودار', '#fbbf24', 2], ['اسید، باز و pH', '#fb7185', 3], ['شناساگرها و محاسبات', '#a78bfa', 3]];
    br.forEach(([nm, col, st], i) => {
      const ang = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(ang) * 560,
        py = cy + Math.sin(ang) * 270;
      const ap = E.out(seg(a.sp, st, st + 0.5)) * (a.sp < 0.01 ? 0 : 1);
      const a0 = Math.max(ap, E.out(seg(a.t, 0.5 + i * 0.1, 1.2 + i * 0.1)) * (st === 0 ? 1 : 0));
      c.save();
      c.globalAlpha *= a0;
      c.strokeStyle = rgba(col, 0.7);
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(px, py);
      c.stroke();
      glass(c, px - 190, py - 50, 380, 100, 24, 0.12, col);
      label(c, nm, px, py, 28, '#fff', 'center', 800);
      c.restore();
    });
    c.beginPath();
    c.arc(cx, cy, 130, 0, 7);
    c.fillStyle = 'rgba(56,189,248,0.2)';
    c.fill();
    c.strokeStyle = '#38bdf8';
    c.lineWidth = 5;
    c.stroke();
    paragraph(c, 'مخلوط و جداسازی مواد', cx, cy - 36, { size: 36, w: 220, align: 'center', weight: 800, lh: 1.25 });
  },
};
const credits: SceneDef = {
  title: 'تیتراژ',
  bare: true,
  minDur: 18,
  bullets: [],
  draw: (c, a) => {
    for (let i = 0; i < 60; i++) {
      const w = wander(i, a.t * 0.6, 8);
      sphere(c, hash(i * 3) * W + w.x * 40, ((hash(i * 7) * H + a.t * 20 * (0.3 + hash(i))) % (H + 60)) - 30, 6 + hash(i) * 16, [COL.na, COL.cl, '#38bdf8', '#f472b6'][i % 4], 0.3);
    }
    const lines: [string, number, string, number][] = [
      ['پایان', 90, '#7dd3fc', 0.3],
      ['مخلوط و جداسازی مواد', 130, '#fff', 1],
      ['درس: علوم تجربی پایهٔ هشتم', 56, '#e2e8f0', 3],
      ['دبیر: آقای موسوی‌زاده', 60, '#fde68a', 5],
      ['طراح و سازنده: علی حاجیان', 60, '#86efac', 7],
      ['با آرزوی موفقیت برای همهٔ دانش‌آموزان', 40, '#cbd5e1', 10],
    ];
    const ys = [220, 360, 520, 640, 740, 880];
    lines.forEach(([t, sz, col, st], i) => {
      const k = E.out(seg(a.t, st, st + 1.2));
      c.save();
      c.globalAlpha = k;
      label(c, t, W / 2, ys[i] - (1 - k) * 40, sz, col, 'center', 800);
      c.restore();
    });
    const fade = E.out(seg(a.t, a.dur - 2.5, a.dur));
    c.fillStyle = `rgba(0,0,0,${fade})`;
    c.fillRect(0, 0, W, H);
    spark(c, W / 2 - 600, 360, 24, 0.8, '#fff');
    spark(c, W / 2 + 600, 360, 24, 0.8, '#fff');
  },
};
export const outro: ChapterDef = {
  num: 12,
  name: 'جمع‌بندی و تیتراژ',
  short: 'جمع‌بندی و تیتراژ',
  accent: '#34d399',
  bg: ['#041a14', '#07352a'],
  goals: ['مفهوم‌های اصلی فصل را مرور کنیم.', 'ارتباط بخش‌ها را در نقشهٔ مفهومی ببینیم.'],
  emblem: emblems.trophy,
  scenes: [summary, credits],
};
void N;
void Y;
void mixHex;
void pill;
void glass;
void rgba;

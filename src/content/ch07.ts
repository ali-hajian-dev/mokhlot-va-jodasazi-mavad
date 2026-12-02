import { ChapterDef, SceneDef } from '../engine/scene';
import { Ctx, E, seg, clamp, lerp, label, rr, sphere, rgba, arrow, pill, faNum, fa } from '../engine/core';
import { beaker, thermometer, dots, Vessel } from '../engine/gfx';
import { emblems, DF, EX, N, Q, G, R, S, A, Y, F, T as TG } from './kit';

const AC7 = '#a78bfa';
const AC8 = '#f472b6';
const T0 = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const DATA: Record<string, number[]> = {
  kno3: [13, 21, 32, 46, 64, 85, 110, 138, 169, 202, 246],
  nh4cl: [29, 33, 37, 41, 46, 50, 55, 60, 66, 71, 77],
  nacl: [35.7, 35.8, 36, 36.3, 36.6, 37, 37.3, 37.8, 38.4, 39, 39.8],
};
const sol = (k: string, T: number) => {
  const d = DATA[k];
  const i = Math.min(9, Math.floor(T / 10)),
    u = (T - i * 10) / 10;
  return lerp(d[i], d[i + 1], u);
};

interface Plot {
  X: (T: number) => number;
  Y: (s: number) => number;
  gx: number;
  gy: number;
  gw: number;
  gh: number;
}
function plot(c: Ctx, gx: number, gy: number, gw: number, gh: number, ymax: number, ystep: number, xmax = 100, ap = 1, ylabel = 'انحلال‌پذیری (g در ۱۰۰ g آب)'): Plot {
  const X = (T: number) => gx + (T / xmax) * gw;
  const Y = (s: number) => gy + gh - (s / ymax) * gh;
  c.save();
  c.globalAlpha *= ap;
  c.strokeStyle = 'rgba(255,255,255,0.1)';
  c.lineWidth = 1.5;
  for (let s = 0; s <= ymax; s += ystep) {
    c.beginPath();
    c.moveTo(gx, Y(s));
    c.lineTo(gx + gw, Y(s));
    c.stroke();
    label(c, fa(s), gx - 14, Y(s), 20, '#cbd5e1', 'right', 600);
  }
  for (let T = 0; T <= xmax; T += xmax / 5) {
    c.beginPath();
    c.moveTo(X(T), gy);
    c.lineTo(X(T), gy + gh);
    c.stroke();
    label(c, fa(T), X(T), gy + gh + 26, 20, '#cbd5e1', 'center', 600);
  }
  c.strokeStyle = '#fff';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(gx, gy - 10);
  c.lineTo(gx, gy + gh);
  c.lineTo(gx + gw + 10, gy + gh);
  c.stroke();
  arrow(c, gx, gy + 12, gx, gy - 14, '#fff', 4, 12);
  arrow(c, gx + gw - 12, gy + gh, gx + gw + 14, gy + gh, '#fff', 4, 12);
  label(c, 'دما (°C)', gx + gw / 2, gy + gh + 66, 24, '#fbbf24', 'center', 800);
  label(c, ylabel, gx, gy - 36, 22, '#fbbf24', 'left', 800);
  c.restore();
  return { X, Y, gx, gy, gw, gh };
}
function curve(c: Ctx, p: Plot, k: string, col: string, prog: number, lw = 7) {
  c.beginPath();
  const n = Math.round(100 * prog);
  for (let i = 0; i <= n; i++) {
    const T = i;
    const px = p.X(T),
      py = p.Y(sol(k, T));
    if (i) c.lineTo(px, py);
    else c.moveTo(px, py);
  }
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.lineJoin = 'round';
  c.stroke();
}
function dotAt(c: Ctx, x: number, y: number, col: string, r = 14) {
  c.beginPath();
  c.arc(x, y, r + 8, 0, 7);
  c.fillStyle = rgba(col, 0.25);
  c.fill();
  sphere(c, x, y, r, col);
}
function guide(c: Ctx, p: Plot, T: number, s: number, col = '#fbbf24', ap = 1) {
  c.save();
  c.globalAlpha *= ap;
  c.setLineDash([8, 8]);
  c.strokeStyle = col;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(p.X(T), p.gy + p.gh);
  c.lineTo(p.X(T), p.Y(s));
  c.lineTo(p.gx, p.Y(s));
  c.stroke();
  c.setLineDash([]);
  label(c, `${fa(Math.round(s))}`, p.gx + 30, p.Y(s) - 18, 26, col, 'center', 800);
  label(c, `${fa(T)}°C`, p.X(T), p.gy + p.gh - 20, 22, col, 'center', 800);
  c.restore();
}

const anatomy: SceneDef = {
  title: 'محورها و خواندن نمودار انحلال‌پذیری',
  bullets: [
    'در نمودار انحلال‌پذیری، محور افقی دما (بر حسب °C) و محور عمودی انحلال‌پذیری (بر حسب گرم حل‌شونده در ۱۰۰ گرم آب) است.',
    'هر نقطهٔ منحنی نشان می‌دهد در آن دما، حداکثر چند گرم از ماده در ۱۰۰ گرم آب حل می‌شود. این منحنی برای پتاسیم نیترات ($KNO_{3}$) رسم شده است.',
    'خواندن مقدار: از دمای ۴۰°C روی محور افقی خطی عمودی تا منحنی می‌کشیم و از آن‌جا افقی به محور عمودی می‌رسیم: انحلال‌پذیری حدود ۶۴ گرم است.',
    'برای ۶۰°C همین کار را تکرار می‌کنیم: انحلال‌پذیری حدود ۱۱۰ گرم در ۱۰۰ گرم آب. منحنی صعودی است، یعنی انحلال گرماگیر است.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const p = plot(c, x + 130, y + 70, 800, 640, 250, 50, 100, E.out(seg(a.t, 0.3, 1.2)));
    curve(c, p, 'kno3', '#f472b6', E.io(seg(a.sp, 0.8, 1.8)));
    if (a.sp >= 1.8) {
      label(c, '$KNO_{3}$', p.X(88), p.Y(215) - 24, 32, '#f472b6', 'center', 800);
    }
    if (a.sp >= 2) {
      const T = a.sp < 3 ? 40 : lerp(40, 60, E.io(seg(a.sp, 3, 3.5)));
      const v = sol('kno3', T);
      guide(c, p, T, v, '#fbbf24', E.out(seg(a.sp, 2, 2.4)));
      dotAt(c, p.X(T), p.Y(v), '#fbbf24', 12);
    }
  },
};

const points: SceneDef = {
  title: 'موقعیت نقطه و نوع محلول',
  bullets: [
    'هر نقطه در نمودار نمایانگر محلولی است با دما و مقدار حل‌شونده (گرم در ۱۰۰ گرم آب) مشخص. جایگاه نقطه نسبت به منحنی، نوع محلول را مشخص می‌کند.',
    'نقطهٔ پایین منحنی: مقدار حل‌شونده کمتر از انحلال‌پذیری است؛ محلول سیرنشده است و می‌تواند ماده بیشتری حل کند. (در ۴۰°C: ۴۰ گرم، کمتر از ۶۴ گرم)',
    'نقطه روی منحنی: مقدار حل‌شونده برابر انحلال‌پذیری است؛ محلول سیرشده است. (در ۴۰°C: ۶۴ گرم)',
    'نقطهٔ بالای منحنی: مقدار حل‌شونده بیش از انحلال‌پذیری است؛ اگر همه حل شده باشد محلول فراسیرشده (ناپایدار) است و در غیر این صورت مقدار اضافی به‌صورت رسوب در کف ظرف مانده است. (۹۰ گرم، بیشتر از ۶۴ گرم)',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const p = plot(c, x + 110, y + 60, 620, 640, 250, 50, 100);
    curve(c, p, 'kno3', '#f472b6', 1);
    const val = a.sp < 1 ? 10 : a.sp < 2 ? lerp(10, 40, E.io(seg(a.sp, 1, 1.7))) : a.sp < 3 ? lerp(40, 64, E.io(seg(a.sp, 2, 2.6))) : lerp(64, 90, E.io(seg(a.sp, 3, 3.6)));
    const T = 40;
    const kind = val < 63.5 ? 0 : val < 64.5 ? 1 : 2;
    const col = ['#38bdf8', '#34d399', '#fb7185'][kind];
    if (a.sp >= 1) {
      c.setLineDash([8, 8]);
      c.strokeStyle = col;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(p.X(T), p.gy + p.gh);
      c.lineTo(p.X(T), p.Y(val));
      c.stroke();
      c.setLineDash([]);
    }
    if (a.sp >= 1) dotAt(c, p.X(T), p.Y(val), col, 14);
    // ناحیه‌ها
    const rg = E.out(seg(a.sp, 3.7, 4.2));
    if (a.sp >= 3.7) {
      c.save();
      c.globalAlpha *= rg;
      label(c, 'ناحیهٔ بالا: فراسیرشده / رسوب', p.X(30), p.Y(190), 26, '#fb7185', 'center', 800);
      label(c, 'ناحیهٔ پایین: سیرنشده', p.X(78), p.Y(60), 26, '#38bdf8', 'center', 800);
      label(c, 'روی منحنی: سیرشده', p.X(64), p.Y(160), 26, '#34d399', 'center', 800);
      c.restore();
    }
    // بشر
    const bx = x + 770,
      by = y + 330;
    beaker(c, bx, by - 20, 220, 200, 0.7, '#38bdf8', a.t, {
      alpha: 0.45,
      draw: (v: Vessel) => {
        if (a.sp >= 1) {
          dots(c, v.ix, v.top, v.iw, v.bottom - v.top, Math.round(Math.min(val, 64) / 64 * 14), a.t, ['#fcd34d'], 7, { amp: 10 });
          for (let i = 0; i < Math.round(Math.max(0, val - 64) / 5); i++) sphere(c, v.ix + 18 + i * 20, v.bottom - 11, 8, '#fcd34d');
        }
      },
    });
    label(c, ['سیرنشده', 'سیرشده', 'فراسیرشده / رسوب'][kind], bx + 110, by + 230, 28, col, 'center', 800);
    label(c, `${fa(Math.round(val))} گرم در ۱۰۰ گرم آب`, p.X(T) + 190, p.Y(val) + 6, 24, col, 'center', 800);
  },
};

const compare: SceneDef = {
  title: 'مقایسهٔ انحلال‌پذیری مواد',
  layout: 'full',
  bullets: [
    'سه ماده را در یک نمودار می‌بینیم: پتاسیم نیترات ($KNO_{3}$)، آمونیوم کلرید ($NH_{4}Cl$) و نمک خوراکی ($NaCl$). خط عمودی روی دماهای مختلف حرکت می‌کند.',
    'در ۲۰°C انحلال‌پذیری $NH_{4}Cl$ (حدود ۳۷) و $NaCl$ (حدود ۳۶) از $KNO_{3}$ (۳۲) بیشتر است؛ حدود ۲۵°C منحنی‌های $KNO_{3}$ و $NH_{4}Cl$ هم‌دیگر را قطع می‌کنند.',
    'در دماهای بالا، $KNO_{3}$ بسیار بیشتر از دو ماده دیگر حل می‌شود (در ۸۰°C حدود ۱۶۹ در برابر ۶۶ و ۳۸). نمک خوراکی تقریباً با دما تغییر نمی‌کند.',
    'هرچه منحنی شیب بیشتری داشته باشد، انحلال‌پذیری آن به دما حساس‌تر است؛ بنابراین $KNO_{3}$ برای تبلور با سرد کردن بسیار مناسب‌تر از $NaCl$ است.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const p = plot(c, x + 780, y + 50, 960, 560, 250, 50, 100, E.out(seg(a.t, 0.3, 1)));
    const cols: [string, string, string][] = [['kno3', '#f472b6', '$KNO_{3}$'], ['nh4cl', '#38bdf8', '$NH_{4}Cl$'], ['nacl', '#fbbf24', '$NaCl$']];
    cols.forEach(([k, col, nm], i) => {
      const pr = E.io(seg(a.sp, 0.4 + i * 0.3, 1.2 + i * 0.3));
      curve(c, p, k, col, pr);
      if (pr > 0.99) label(c, nm, p.X(i === 0 ? 92 : 100) + (i === 0 ? 0 : -10), p.Y(sol(k, i === 0 ? 92 : 100)) - 26, 28, col, 'center', 800);
    });
    const T = a.sp < 1.3 ? 0 : a.sp < 2 ? lerp(0, 20, E.io(seg(a.sp, 1.3, 2))) : a.sp < 3 ? lerp(20, 80, E.io(seg(a.sp, 2, 3))) : 80 + 0 * a.sp;
    const Tn = a.sp < 1.3 ? -1 : T;
    if (Tn >= 0) {
      c.strokeStyle = 'rgba(255,255,255,0.7)';
      c.setLineDash([10, 8]);
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(p.X(Tn), p.gy);
      c.lineTo(p.X(Tn), p.gy + p.gh);
      c.stroke();
      c.setLineDash([]);
      cols.forEach(([k, col]) => dotAt(c, p.X(Tn), p.Y(sol(k, Tn)), col, 9));
      // جدول مقادیر
      rr(c, x + 30, y + 120, 640, 420, 26);
      c.fillStyle = 'rgba(255,255,255,0.07)';
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.2)';
      c.lineWidth = 2;
      c.stroke();
      label(c, `در دمای ${fa(Math.round(Tn))}°C`, x + 350, y + 170, 36, '#fff', 'center', 800);
      cols.forEach(([k, col, nm], i) => {
        label(c, nm, x + 600, y + 260 + i * 90, 36, col, 'right', 800);
        label(c, `$${Math.round(sol(k, Tn))} g$`, x + 150, y + 260 + i * 90, 40, '#fff', 'left', 800);
        rr(c, x + 240, y + 245 + i * 90, 280 * (sol(k, Tn) / 250), 30, 8);
        c.fillStyle = col;
        c.fill();
      });
    }
  },
};

const changeT: SceneDef = {
  title: 'تغییر دما روی نمودار',
  bullets: [
    'اگر دمای محلول را تغییر دهیم و ماده‌ای اضافه یا کم نکنیم، نقطهٔ محلول روی نمودار به‌صورت افقی جابه‌جا می‌شود: سرد کردن به چپ و گرم کردن به راست.',
    'سرد کردن: محلول ۱۰۰ گرم $KNO_{3}$ در ۱۰۰ گرم آب در ۸۰°C سیرنشده است (۱۰۰ کمتر از ۱۶۹). با سرد شدن، نقطه به چپ می‌رود و حدود ۵۶°C به منحنی می‌رسد و سیرشده می‌شود.',
    'با سرد شدن بیشتر تا ۲۰°C نقطه بالای منحنی قرار می‌گیرد و مقدار اضافه به‌صورت بلور رسوب می‌کند: $100 − 32 = 68$ گرم رسوب.',
    'گرم کردن: محلول سیرشدهٔ ۲۰°C ($KNO_{3}$ با ۳۲ گرم) را تا ۶۰°C گرم می‌کنیم. نقطه به راست و زیر منحنی می‌رود؛ محلول سیرنشده می‌شود و می‌تواند $110 − 32 = 78$ گرم بیشتر حل کند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const p = plot(c, x + 110, y + 60, 620, 640, 250, 50, 100);
    curve(c, p, 'kno3', '#f472b6', 1);
    let T = 80,
      v = 100,
      mode = 0;
    if (a.sp >= 1 && a.sp < 3) {
      T = lerp(80, 20, E.io(seg(a.sp, 1, 3)));
      v = 100;
    } else if (a.sp >= 3) {
      mode = 1;
      T = lerp(20, 60, E.io(seg(a.sp, 3, 4)));
      v = 32;
    }
    const S = sol('kno3', T);
    const kind = v < S - 0.5 ? 0 : v < S + 0.5 ? 1 : 2;
    const col = ['#38bdf8', '#34d399', '#fb7185'][kind];
    c.setLineDash([8, 8]);
    c.strokeStyle = 'rgba(255,255,255,0.5)';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(p.gx, p.Y(v));
    c.lineTo(p.X(T), p.Y(v));
    c.stroke();
    c.setLineDash([]);
    dotAt(c, p.X(T), p.Y(v), col, 14);
    label(c, `${fa(Math.round(T))}°C`, p.X(T), p.gy + p.gh - 20, 22, col, 'center', 800);
    // بشر
    const bx = x + 770;
    const dis = Math.min(v, S),
      heap = Math.max(0, v - S);
    beaker(c, bx, y + 340, 230, 190, 0.7, '#38bdf8', a.t, {
      alpha: 0.45,
      draw: (vv: Vessel) => {
        dots(c, vv.ix, vv.top, vv.iw, vv.bottom - vv.top, Math.round(dis / 100 * 14), a.t, ['#fcd34d'], 7, { amp: 10, speed: 0.6 + T / 60 });
        for (let i = 0; i < Math.round(heap / 6); i++) sphere(c, vv.ix + 18 + (i % 9) * 22, vv.bottom - 11 - Math.floor(i / 9) * 16, 8, '#fcd34d');
      },
    });
    label(c, ['سیرنشده', 'سیرشده', 'سیرشده + رسوب'][kind], bx + 115, y + 300, 28, col, 'center', 800);
    if (mode === 0 && heap > 0) label(c, `رسوب: ${fa(Math.round(heap))} گرم`, bx + 115, y + 570, 26, '#fb7185', 'center', 800);
    if (mode === 1) label(c, `جا برای ${fa(Math.round(S - v))} گرم دیگر`, bx + 115, y + 570, 26, '#38bdf8', 'center', 800);
  },
};

const dec: SceneDef = {
  title: 'منحنی‌های نزولی و نمودار گازها',
  layout: 'full',
  bullets: [
    'در جامدهای با انحلال گرماده (مانند $Ce_{2}(SO_{4})_{3}$ و $Ca(OH)_{2}$) منحنی انحلال‌پذیری با افزایش دما پایین می‌آید؛ یعنی گرم کردن انحلال‌پذیری را کم می‌کند.',
    'منحنی انحلال‌پذیری گازها نیز نزولی است. برای نمونه، اکسیژن در آب سرد (۰°C) حدود ۱۴٫۶ و در ۳۰°C حدود ۷٫۵ میلی‌گرم در هر لیتر آب حل می‌شود (در فشار یک اتمسفر).',
    'بنابراین تغییرات انحلال‌پذیری با دما را از شیب منحنی می‌خوانیم: شیب مثبت یعنی با گرم شدن بیشتر حل می‌شود، شیب منفی یعنی با گرم شدن کمتر حل می‌شود و شیب نزدیک صفر یعنی تغییر ناچیز.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    // گرماده (کیفی)
    const p1 = plot(c, x + 1000, y + 70, 700, 520, 100, 100, 100, E.out(seg(a.t, 0.3, 1)), 'انحلال‌پذیری (کیفی)');
    c.beginPath();
    for (let i = 0; i <= 60 * E.io(seg(a.sp, 0.4, 1.4)); i++) {
      const u = i / 60;
      const px = p1.X(u * 100),
        py = p1.Y(85 - 70 * Math.pow(u, 0.8));
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    c.strokeStyle = '#38bdf8';
    c.lineWidth = 7;
    c.stroke();
    label(c, 'جامد با انحلال گرماده', x + 1350, y + 20, 28, '#38bdf8', 'center', 800);
    // اکسیژن
    const o2 = [14.6, 11.3, 9.1, 7.5, 6.4, 5.6];
    const p2 = plot(c, x + 140, y + 70, 700, 520, 16, 4, 50, E.out(seg(a.t, 0.3, 1)), 'اکسیژن (mg در ۱ L آب)');
    const pr = E.io(seg(a.sp, 1.2, 2.4));
    c.beginPath();
    for (let i = 0; i <= 50 * pr; i++) {
      const i0 = Math.min(4, Math.floor(i / 10)),
        u = (i - i0 * 10) / 10;
      const val = lerp(o2[i0], o2[i0 + 1], u);
      if (i) c.lineTo(p2.X(i), p2.Y(val));
      else c.moveTo(p2.X(i), p2.Y(val));
    }
    c.strokeStyle = '#34d399';
    c.lineWidth = 7;
    c.stroke();
    o2.forEach((v, i) => {
      if (pr * 5 > i) {
        dotAt(c, p2.X(i * 10), p2.Y(v), '#34d399', 8);
        label(c, faNum(v, 1), p2.X(i * 10) + 44, p2.Y(v) - 6, 22, '#fff', 'center', 700);
      }
    });
    label(c, 'گاز $O_{2}$ در آب', x + 490, y + 20, 28, '#34d399', 'center', 800);
  },
};

export const ch07: ChapterDef = {
  num: 7,
  name: 'نمودارهای انحلال‌پذیری',
  short: 'نمودارهای انحلال‌پذیری',
  accent: AC7,
  bg: ['#150b2a', '#26124a'],
  goals: ['محورها و منحنی نمودار را بخوانیم.', 'نوع محلول را از جایگاه نقطه تشخیص دهیم.', 'انحلال‌پذیری مواد را با هم مقایسه کنیم.', 'اثر تغییر دما را روی نمودار دنبال کنیم.'],
  emblem: emblems.graph,
  scenes: [anatomy, points, compare, changeT, dec],
};

// ================= فصل ۸ : حل مسئله =================
interface Viz {
  l1: string[];
  l2: string[];
  w1: number;
  d1: number;
  h1: number;
  w2: number;
  d2: number;
  h2: number;
  unit: number;
  frac: [string, string, string, string];
  ans: string;
  hot1?: number;
  hot2?: number;
}
function prob(title: string, bullets: SceneDef['bullets'], v: Viz): SceneDef {
  return {
    title,
    bullets,
    draw: (c, a) => {
      const { x, y } = a.box;
      const show = (k: number) => E.out(seg(a.sp, k, k + 0.4));
      const draw1 = (bx: number, w: number, d: number, h: number, lines: string[], col: string, ap: number, hot?: number) => {
        c.save();
        c.globalAlpha *= ap;
        beaker(c, bx, y + 60, 300, 330, clamp(0.45 + w / 600), '#38bdf8', a.t, {
          alpha: 0.45,
          draw: (vv: Vessel) => {
            dots(c, vv.ix, vv.top, vv.iw, vv.bottom - vv.top - 8, Math.round(d / v.unit), a.t, ['#fcd34d'], 8, { amp: 12, speed: 0.7 + (hot ?? 20) / 60 });
            for (let i = 0; i < Math.round(h / v.unit); i++) sphere(c, vv.ix + 18 + (i % 11) * 24, vv.bottom - 11 - Math.floor(i / 11) * 16, 8, '#fcd34d');
          },
        });
        if (hot) thermometer(c, bx + 345, y + 110, 160, hot / 100, `${fa(hot)}°C`, hot > 40 ? '#ef4444' : '#38bdf8');
        lines.forEach((l, i) => label(c, l, bx + 150, y + 430 + i * 40, 26, i === 0 ? col : '#e2e8f0', 'center', i === 0 ? 800 : 600));
        c.restore();
      };
      draw1(x + 560, v.w1, v.d1, v.h1, v.l1, '#38bdf8', show(1), v.hot1);
      const fin = show(5);
      if (fin > 0) {
        arrow(c, x + 500, y + 230, x + 430, y + 230, '#fff', 6, 18);
        draw1(x + 90, v.w2, v.d2, v.h2, v.l2, '#34d399', fin, v.hot2);
      } else draw1(x + 90, 0, 0, 0, [], '#fff', 0);
      // تناسب
      const fa1 = show(3);
      if (fa1 > 0) {
        c.save();
        c.globalAlpha *= fa1;
        rr(c, x + 40, y + 600, 930, 210, 28);
        c.fillStyle = 'rgba(255,255,255,0.07)';
        c.fill();
        c.strokeStyle = 'rgba(244,114,182,0.6)';
        c.lineWidth = 2.5;
        c.stroke();
        const done = a.sp >= 5;
        const mid = x + 505;
        const fx = (n: string, d: string, cx: number, colr = '#fff') => {
          label(c, `$${n}$`, cx, y + 665, 42, colr, 'center', 800);
          c.fillStyle = '#fff';
          c.fillRect(cx - 100, y + 700, 200, 4);
          label(c, `$${d}$`, cx, y + 745, 42, '#fff', 'center', 800);
        };
        fx(v.frac[0], v.frac[1], mid - 250);
        label(c, '$=$', mid, y + 705, 56, '#f472b6', 'center', 800);
        fx(done ? v.ans : v.frac[2], v.frac[3], mid + 250, done ? '#34d399' : '#fbbf24');
        c.restore();
      }
    },
  };
}

const method: SceneDef = {
  title: 'روش حل مسئله‌های انحلال‌پذیری',
  layout: 'full',
  bullets: [
    'روش کلی: انحلال‌پذیری $S$ یعنی در ۱۰۰ گرم حلال، $S$ گرم حل‌شونده حل می‌شود. مقدار حل‌شونده با مقدار حلال تناسب مستقیم دارد.',
    'جرم محلول سیرشده = جرم حل‌شونده + جرم حلال. پس به ازای ۱۰۰ گرم آب، جرم محلول سیرشده $100 + S$ گرم است.',
    'مراحل حل: ۱) صورت سؤال را بخوان و داده‌ها را مشخص کن. ۲) تناسب مناسب بنویس. ۳) طرفین وسطین کن. ۴) واحد را بررسی کن. ۵) پاسخ را با دلیل علمی بسنج.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 910;
    const p1 = E.out(seg(a.t, 0.4, 1.2));
    c.save();
    c.globalAlpha *= p1;
    label(c, '$S$ گرم حل‌شونده', cx + 420, y + 160, 54, '#fbbf24', 'center', 800);
    c.fillStyle = '#fff';
    c.fillRect(cx + 220, y + 215, 400, 5);
    label(c, '۱۰۰ گرم حلال', cx + 420, y + 270, 54, '#38bdf8', 'center', 800);
    label(c, '$=$', cx, y + 215, 70, '#f472b6', 'center', 800);
    label(c, 'جرم حل‌شونده ($x$)', cx - 420, y + 160, 54, '#34d399', 'center', 800);
    c.fillRect(cx - 640, y + 215, 440, 5);
    label(c, 'جرم حلال یا محلول', cx - 420, y + 270, 54, '#38bdf8', 'center', 800);
    c.restore();
    const p2 = E.out(seg(a.sp, 1, 1.5));
    c.save();
    c.globalAlpha *= p2;
    ['۱۰۰ g آب', '$S$ g نمک', `${'جرم محلول سیرشده'} = ۱۰۰ + $S$`].forEach((t, i) => {
      if (i < 2) {
        rr(c, cx - 420 + i * 540 - 250 + 200, y + 400, 300, 180, 18);
        c.fillStyle = i ? 'rgba(251,191,36,0.35)' : 'rgba(56,189,248,0.35)';
        c.fill();
        label(c, t, cx - 420 + i * 540 + 100 - 100, y + 490, 36, '#fff', 'center', 800);
      }
    });
    label(c, 'جرم محلول سیرشده = ۱۰۰ + $S$ گرم', cx, y + 650, 48, '#34d399', 'center', 800);
    c.restore();
  },
};

const p1 = prob('مسئله ۱: جرم حل‌شونده', [
  Q('انحلال‌پذیری نمک خوراکی در ۲۰°C برابر ۳۶ گرم در ۱۰۰ گرم آب است. در ۲۵۰ گرم آب ۲۰°C حداکثر چند گرم نمک حل می‌شود؟'),
  G('انحلال‌پذیری: ۳۶ گرم نمک در ۱۰۰ گرم آب · جرم آب: ۲۵۰ گرم · مجهول: جرم نمک ($x$).'),
  R('جرم نمک به جرم آب متناسب است:'),
  F('36 g / 100 g = x / 250 g'),
  S('طرفین وسطین:'),
  F('x = (36 × 250) ÷ 100 = 9000 ÷ 100 = 90 g'),
  A('حداکثر ۹۰ گرم نمک.'),
  Y('مقدار آب ۲٫۵ برابر ۱۰۰ گرم است، پس مقدار نمکی که می‌تواند حل شود هم ۲٫۵ برابر ۳۶ گرم، یعنی ۹۰ گرم است.'),
], { l1: ['مرجع: ۱۰۰ g آب', 'نمک حل‌شده: ۳۶ g'], l2: ['۲۵۰ g آب', 'نمک حل‌شده: ۹۰ g'], w1: 100, d1: 36, h1: 0, w2: 250, d2: 90, h2: 0, unit: 6, frac: ['36', '100', 'x', '250'], ans: '90', hot1: 20, hot2: 20 });
const p2 = prob('مسئله ۲: جرم حلال لازم', [
  Q('انحلال‌پذیری ماده‌ای در ۲۵°C برابر ۲۰ گرم در ۱۰۰ گرم آب است. برای حل کردن ۵۰ گرم از آن به چند گرم آب نیاز داریم؟'),
  G('انحلال‌پذیری: ۲۰ گرم در ۱۰۰ گرم آب · جرم حل‌شونده: ۵۰ گرم · مجهول: جرم آب ($x$).'),
  R('حل‌شونده و حلال متناسب‌اند:'),
  F('20 g / 100 g = 50 g / x'),
  S('طرفین وسطین:'),
  F('x = (100 × 50) ÷ 20 = 5000 ÷ 20 = 250 g'),
  A('حداقل ۲۵۰ گرم آب.'),
  Y('۵۰ گرم برابر ۲٫۵ برابر ۲۰ گرم است؛ پس حلال لازم هم ۲٫۵ برابر ۱۰۰ گرم، یعنی ۲۵۰ گرم است. با آب کمتر، بخشی از ماده حل نمی‌شود.'),
], { l1: ['مرجع: ۱۰۰ g آب', 'حل‌شده: ۲۰ g'], l2: ['۲۵۰ g آب', 'حل‌شده: ۵۰ g'], w1: 100, d1: 20, h1: 0, w2: 250, d2: 50, h2: 0, unit: 4, frac: ['20', '100', '50', 'x'], ans: '250', hot1: 25, hot2: 25 });
const p3 = prob('مسئله ۳: جرم محلول سیرشده', [
  Q('انحلال‌پذیری ماده‌ای در دمای معین ۵۰ گرم در ۱۰۰ گرم آب است. در ۳۰۰ گرم از محلول سیرشدهٔ آن چند گرم حل‌شونده و چند گرم آب وجود دارد؟'),
  G('۱۰۰ گرم آب + ۵۰ گرم ماده = ۱۵۰ گرم محلول سیرشده · محلول موردنظر: ۳۰۰ گرم.'),
  R('جرم حل‌شونده به جرم محلول متناسب است:'),
  F('50 g / 150 g = x / 300 g'),
  S('محاسبه:'),
  F('x = (50 × 300) ÷ 150 = 100 g'),
  A('۱۰۰ گرم حل‌شونده و $300 − 100 = 200$ گرم آب.'),
  Y('۳۰۰ گرم محلول دو برابر ۱۵۰ گرم است؛ پس مقدار حل‌شونده و آب هر دو دو برابر می‌شوند: ۱۰۰ و ۲۰۰ گرم.'),
], { l1: ['۱۵۰ g محلول', '۵۰ g حل‌شونده + ۱۰۰ g آب'], l2: ['۳۰۰ g محلول', '۱۰۰ g حل‌شونده + ۲۰۰ g آب'], w1: 100, d1: 50, h1: 0, w2: 200, d2: 100, h2: 0, unit: 8, frac: ['50', '150', 'x', '300'], ans: '100' });
const p4 = prob('مسئله ۴: تعیین نوع محلول و رسوب', [
  Q('انحلال‌پذیری ماده‌ای در دمای معین ۴۰ گرم در ۱۰۰ گرم آب است. اگر ۳۰ گرم از آن را در ۵۰ گرم آب بریزیم، همه حل می‌شود؟'),
  G('انحلال‌پذیری: ۴۰ گرم در ۱۰۰ گرم آب · آب: ۵۰ گرم · ماده: ۳۰ گرم · مجهول: بیشینهٔ ماده در ۵۰ گرم آب ($x$).'),
  R('بیشینهٔ ماده قابل حل در ۵۰ گرم آب:'),
  F('40 g / 100 g = x / 50 g'),
  S('محاسبه و مقایسه:'),
  F('x = (40 × 50) ÷ 100 = 20 g'),
  A('فقط ۲۰ گرم حل می‌شود و $30 − 20 = 10$ گرم ته‌نشین می‌شود؛ محلول سیرشده با رسوب است.'),
  Y('مقدار ماده (۳۰ g) بیشتر از ظرفیت آب (۲۰ g) است. مقدار اضافه در محلول حل نمی‌شود و رسوب می‌کند.'),
], { l1: ['مرجع: ۱۰۰ g آب', 'حل‌شده: ۴۰ g'], l2: ['۵۰ g آب', 'حل‌شده: ۲۰ g · رسوب: ۱۰ g'], w1: 100, d1: 40, h1: 0, w2: 50, d2: 20, h2: 10, unit: 3, frac: ['40', '100', 'x', '50'], ans: '20' });
const p5 = prob('مسئله ۵: رسوب هنگام سرد کردن', [
  Q('انحلال‌پذیری $KNO_{3}$ در ۶۰°C برابر ۱۱۰ و در ۲۰°C برابر ۳۲ گرم در ۱۰۰ گرم آب است. ۲۰۰ گرم آب را در ۶۰°C با آن سیر کرده و تا ۲۰°C سرد می‌کنیم. چند گرم رسوب می‌شود؟'),
  G('۶۰°C: ۱۱۰ g در ۱۰۰ g آب · ۲۰°C: ۳۲ g در ۱۰۰ g آب · آب: ۲۰۰ g.'),
  R('ابتدا مقدار حل‌شده را در هر دما حساب می‌کنیم:'),
  F('110 / 100 = x / 200  ⇒  x = 220 g'),
  S('در ۲۰°C:'),
  F('32 / 100 = y / 200  ⇒  y = 64 g'),
  S('مقدار رسوب = حل‌شده در ۶۰°C − حل‌شده در ۲۰°C:'),
  F('220 − 64 = 156 g'),
  A('۱۵۶ گرم بلور $KNO_{3}$ رسوب می‌کند.'),
  Y('با سرد شدن، انحلال‌پذیری کم می‌شود و آب نمی‌تواند همهٔ ماده را نگه دارد؛ مقدار اضافی (تفاضل دو ظرفیت) به‌صورت بلور خارج می‌شود.'),
], { l1: ['۶۰°C · ۲۰۰ g آب', 'حل‌شده: ۲۲۰ g (سیرشده)'], l2: ['۲۰°C · ۲۰۰ g آب', 'حل‌شده: ۶۴ g · رسوب: ۱۵۶ g'], w1: 200, d1: 220, h1: 0, w2: 200, d2: 64, h2: 156, unit: 12, frac: ['110', '100', 'x', '200'], ans: '220', hot1: 60, hot2: 20 });
const p6 = prob('مسئله ۶: ماده قابل حل هنگام گرم کردن', [
  Q('۵۰ گرم آب در ۲۰°C با $KNO_{3}$ سیر شده است. اگر آن را تا ۶۰°C گرم کنیم، چند گرم $KNO_{3}$ دیگر می‌تواند در آن حل شود؟ (۳۲ و ۱۱۰ گرم در ۱۰۰ گرم آب)'),
  G('آب: ۵۰ g · انحلال‌پذیری در ۲۰°C: ۳۲ g/100 g · در ۶۰°C: ۱۱۰ g/100 g.'),
  R('حل‌شده در ۲۰°C و در ۶۰°C برای ۵۰ گرم آب:'),
  F('32 / 100 = x / 50  ⇒  x = 16 g'),
  S('در ۶۰°C:'),
  F('110 / 100 = y / 50  ⇒  y = 55 g'),
  S('ماده‌ی اضافه قابل حل:'),
  F('55 − 16 = 39 g'),
  A('۳۹ گرم دیگر.'),
  Y('با گرم کردن، انحلال‌پذیری بیشتر می‌شود و محلول سیرشده به محلول سیرنشده تبدیل می‌شود؛ تفاوت ظرفیت دو دما همان مقدار قابل حل بیشتر است.'),
], { l1: ['۲۰°C · ۵۰ g آب', 'حل‌شده: ۱۶ g (سیرشده)'], l2: ['۶۰°C · ۵۰ g آب', 'می‌تواند ۵۵ g حل کند'], w1: 50, d1: 16, h1: 0, w2: 50, d2: 55, h2: 0, unit: 3, frac: ['32', '100', 'x', '50'], ans: '16', hot1: 20, hot2: 60 });
const p7 = prob('مسئله ۷: تحلیل نمودار و رسوب', [
  Q('با توجه به نمودار $KNO_{3}$ (۵۰°C: ۸۵ و ۳۰°C: ۴۶ گرم در ۱۰۰ گرم آب)، اگر ۲۰۰ گرم آب سیرشده در ۵۰°C را تا ۳۰°C سرد کنیم، چند گرم رسوب می‌شود؟'),
  G('از نمودار: S(۵۰°C) = ۸۵ و S(۳۰°C) = ۴۶ گرم در ۱۰۰ گرم آب · آب: ۲۰۰ گرم.'),
  R('مقدار حل‌شده در هر دما برای ۲۰۰ گرم آب (دو برابر ۱۰۰ گرم):'),
  S('در ۵۰°C:'),
  F('85 × 2 = 170 g'),
  S('در ۳۰°C:'),
  F('46 × 2 = 92 g'),
  S('رسوب:'),
  F('170 − 92 = 78 g'),
  A('۷۸ گرم رسوب.'),
  Y('نقطهٔ محلول با سرد شدن به چپ حرکت می‌کند و بالای منحنی قرار می‌گیرد؛ فاصلهٔ آن تا منحنی (برای ۲۰۰ گرم آب) همان رسوب است.'),
], { l1: ['۵۰°C · ۲۰۰ g آب', 'حل‌شده: ۱۷۰ g'], l2: ['۳۰°C · ۲۰۰ g آب', 'حل‌شده: ۹۲ g · رسوب: ۷۸ g'], w1: 200, d1: 170, h1: 0, w2: 200, d2: 92, h2: 78, unit: 10, frac: ['85', '100', 'x', '200'], ans: '170', hot1: 50, hot2: 30 });
const p8 = prob('مسئله ۸: نقطه‌ای روی نمودار', [
  Q('محلولی شامل ۱۰۰ گرم $KNO_{3}$ در ۱۰۰ گرم آب با دمای ۶۰°C داریم. نوع این محلول چیست؟ اگر آن را تا ۲۰°C سرد کنیم چه می‌شود؟'),
  G('نقطه: (۶۰°C، ۱۰۰ g) · از نمودار: S(۶۰°C) = ۱۱۰ و S(۲۰°C) = ۳۲.'),
  R('مقایسهٔ مقدار حل‌شونده با انحلال‌پذیری در همان دما:'),
  F('100 g < 110 g'),
  S('نقطه زیر منحنی است. سپس در ۲۰°C:'),
  F('100 g − 32 g = 68 g'),
  A('در ۶۰°C محلول سیرنشده است (می‌تواند ۱۰ گرم دیگر حل کند). با سرد شدن تا ۲۰°C، ۶۸ گرم رسوب می‌کند.'),
  Y('نقطهٔ زیر منحنی یعنی سیرنشده. سرد کردن نقطه را به چپ می‌برد؛ حدود ۵۶°C به منحنی می‌رسد و زیر آن مقدار اضافه نسبت به S به‌صورت رسوب خارج می‌شود.'),
], { l1: ['۶۰°C · ۱۰۰ g آب', '۱۰۰ g حل‌شده · سیرنشده'], l2: ['۲۰°C · ۱۰۰ g آب', 'حل‌شده: ۳۲ g · رسوب: ۶۸ g'], w1: 100, d1: 100, h1: 0, w2: 100, d2: 32, h2: 68, unit: 6, frac: ['100', '110', '68', 'x'], ans: '68', hot1: 60, hot2: 20 });

export const ch08: ChapterDef = {
  num: 8,
  name: 'حل مسئله‌های انحلال‌پذیری',
  short: 'حل مسئله‌ها',
  accent: AC8,
  bg: ['#2a0b1c', '#4a1230'],
  goals: ['از تناسب برای محاسبهٔ حل‌شونده و حلال استفاده کنیم.', 'جرم محلول سیرشده را محاسبه کنیم.', 'رسوب هنگام سرد کردن را بیابیم.', 'مسئله‌های نموداری را تحلیل کنیم.'],
  emblem: emblems.calc,
  scenes: [method, p1, p2, p3, p4, p5, p6, p7, p8],
};
void pill;
void DF;
void EX;
void N;
void TG;

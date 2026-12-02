import { ChapterDef, SceneDef } from '../engine/scene';
import { Ctx, E, seg, clamp, lerp, hash, wander, label, rr, glass, sphere, rgba, arrow, pill, mixHex } from '../engine/core';
import { beaker, conical, roundFlask, tube, burner, flame, thermometer, dots, bubblesUp, box3, spark, GLASS } from '../engine/gfx';
import { COL, emblems, T, card } from './kit';
import { drawTable } from './table';
import { Anim } from '../engine/scene';

const AC = '#a3e635';
const EQ = (t: string) => T('وسایل', t);
const ST = (n: number, t: string) => T(`مرحله ${['۱', '۲', '۳', '۴'][n - 1]}`, t);
const WHY = (t: string) => T('دلیل علمی', t);
const APP = (t: string) => T('کاربرد', t);
const RES = (t: string) => T('نتیجه', t);

type P = [number, number];
function along(pts: P[], s: number): P {
  let tot = 0;
  const L: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    L.push(d);
    tot += d;
  }
  let d = clamp(s) * tot;
  for (let i = 0; i < L.length; i++) {
    if (d <= L[i]) {
      const u = d / L[i];
      return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)];
    }
    d -= L[i];
  }
  return pts[pts.length - 1];
}
const eqAlpha = (a: Anim) => E.out(seg(a.t, 0.5, 1.3)) * (1 - seg(a.sp, 0.85, 1.2));
function tag(c: Ctx, a: Anim, text: string, tx: number, ty: number, px: number, py: number, col = '#fbbf24') {
  const al = eqAlpha(a);
  if (al <= 0) return;
  c.save();
  c.globalAlpha *= al;
  c.strokeStyle = col;
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(px, py);
  c.lineTo(tx, ty);
  c.stroke();
  c.beginPath();
  c.arc(px, py, 6, 0, 7);
  c.fillStyle = col;
  c.fill();
  pill(c, text, tx, ty, col, 22, 'center');
  c.restore();
}
function stand(c: Ctx, x: number, y0: number, y1: number, ringY: number, ringW: number) {
  c.fillStyle = '#64748b';
  c.fillRect(x - 6, y0, 12, y1 - y0);
  rr(c, x - 120, y1, 240, 16, 6);
  c.fill();
  c.strokeStyle = '#94a3b8';
  c.lineWidth = 8;
  c.beginPath();
  c.moveTo(x + 6, ringY);
  c.lineTo(x + ringW, ringY);
  c.stroke();
}

// ---------- مرور ----------
const overview: SceneDef = {
  title: 'کدام روش برای کدام مخلوط؟',
  layout: 'full',
  bullets: [
    'اجزای هر مخلوط ویژگی‌های خود را حفظ می‌کنند؛ پس اگر در یکی از ویژگی‌ها (اندازهٔ ذره، نقطهٔ جوش، انحلال‌پذیری، چگالی...) تفاوتی باشد، می‌توان از آن برای جدا کردن آن‌ها استفاده کرد.',
    'در این بخش هفت روش جداسازی را با آزمایش بررسی می‌کنیم: صاف کردن، تقطیر ساده، تقطیر جزءبه‌جزء، تبلور، قیف جداکننده، تبخیر و کروماتوگرافی.',
    'در هر آزمایش به‌ترتیب وسایل، مراحل انجام، دلیل علمی، یک کاربرد واقعی و نتیجه را می‌بینیم. همهٔ این روش‌ها فیزیکی‌اند و ماهیت اجزا را تغییر نمی‌دهند.',
  ],
  draw: (c, a) =>
    drawTable(
      c,
      a,
      ['روش جداسازی', 'اساس جداسازی', 'نمونهٔ مخلوط'],
      [
        ['صاف کردن', 'تفاوت اندازهٔ ذره‌ها', 'آب و گل'],
        ['تقطیر ساده', 'تفاوت زیاد نقطهٔ جوش', 'آب و نمک'],
        ['تقطیر جزءبه‌جزء', 'تفاوت اندک نقطهٔ جوش مایع‌ها', 'اتانول و آب، نفت خام'],
        ['تبلور', 'کاهش انحلال‌پذیری با سرد شدن', 'محلول سیرشدهٔ مس(II) سولفات'],
        ['قیف جداکننده', 'تفاوت چگالی مایع‌های مخلوط‌نشدنی', 'آب و روغن'],
        ['تبخیر', 'فرار بودن حلال و غیرفرار بودن حل‌شونده', 'آب دریا (نمک‌زار)'],
        ['کروماتوگرافی', 'تفاوت سرعت حرکت و میزان جذب', 'رنگدانه‌های جوهر'],
      ],
      [AC, '#fbbf24', '#38bdf8'],
      [430, 760, 600],
      72,
      30
    ),
};

// ---------- ۱. صاف کردن ----------
const filtration: SceneDef = {
  title: 'آزمایش ۱: صاف کردن',
  bullets: [
    EQ('بشر محتوی مخلوط آب و گل، قیف، کاغذ صافی، بشر زیر قیف، پایه و حلقه، میلهٔ همزن.'),
    ST(1, 'کاغذ صافی را مخروطی تا می‌کنیم، درون قیف می‌گذاریم و با کمی آب به قیف می‌چسبانیم. قیف را روی حلقه و بشر خالی را زیر آن قرار می‌دهیم.'),
    ST(2, 'مخلوط را با کمک میلهٔ شیشه‌ای به‌آرامی روی کاغذ صافی می‌ریزیم.'),
    ST(3, 'آب (حلال و حل‌شونده‌های ریز) از منفذهای کاغذ می‌گذرد و ذره‌های جامد درشت روی کاغذ می‌مانند.'),
    WHY('منفذهای کاغذ صافی از ذره‌های جامد درشت کوچک‌تر و از مولکول‌های آب بزرگ‌تر است؛ پس فقط ذره‌های ریز عبور می‌کنند.'),
    APP('تصفیهٔ آب شهری (صافی‌های شنی)، قهوه‌ساز و صافی چای، صافی هوا در موتور خودرو.'),
    RES('در بشر زیرین آب زلال و روی کاغذ صافی باقی‌ماندهٔ گل را داریم. این روش مخلوط ناهمگن را جدا می‌کند، نه محلول را.'),
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 420;
    const prog = clamp(seg(a.sp, 2, 4));
    stand(c, x + 700, y + 130, y + 790, y + 380, -280);
    // قیف
    const ft = y + 330;
    c.save();
    c.beginPath();
    c.moveTo(cx - 190, ft);
    c.lineTo(cx + 190, ft);
    c.lineTo(cx + 22, ft + 190);
    c.lineTo(cx + 22, ft + 290);
    c.lineTo(cx - 22, ft + 290);
    c.lineTo(cx - 22, ft + 190);
    c.closePath();
    c.fillStyle = 'rgba(255,255,255,0.07)';
    c.fill();
    c.restore();
    // کاغذ صافی
    const pa = E.out(seg(a.sp, 1, 1.6));
    if (pa > 0) {
      c.beginPath();
      c.moveTo(cx - 170, ft + 4);
      c.lineTo(cx + 170, ft + 4);
      c.lineTo(cx + 6, ft + 180);
      c.lineTo(cx - 6, ft + 180);
      c.closePath();
      c.fillStyle = `rgba(250,250,245,${0.78 * pa})`;
      c.fill();
      // رسوب روی کاغذ
      const n = Math.round(40 * prog);
      for (let i = 0; i < n; i++) {
        const u = hash(i * 3.3);
        const py = ft + 20 + u * 120 * (0.4 + 0.6 * prog);
        const half = lerp(160, 10, (py - ft) / 180);
        sphere(c, cx + (hash(i * 7) - 0.5) * 2 * half * 0.9, py + 6, 8, '#92400e');
      }
      if (prog > 0.05) {
        c.fillStyle = `rgba(96,165,250,${0.4 * Math.min(1, prog * 3)})`;
        c.fillRect(cx - 120, ft + 20, 240, 8);
      }
    }
    c.beginPath();
    c.moveTo(cx - 190, ft);
    c.lineTo(cx - 22, ft + 190);
    c.lineTo(cx - 22, ft + 290);
    c.moveTo(cx + 190, ft);
    c.lineTo(cx + 22, ft + 190);
    c.lineTo(cx + 22, ft + 290);
    c.strokeStyle = GLASS;
    c.lineWidth = 5;
    c.stroke();
    // قطره‌ها
    if (prog > 0.03 && prog < 0.98)
      for (let i = 0; i < 4; i++) {
        const p = (a.t * 1.3 + i / 4) % 1;
        sphere(c, cx, ft + 290 + p * 150, 7, '#7dd3fc');
      }
    // بشر پایین
    beaker(c, cx - 140, y + 640, 280, 190, 0.05 + 0.5 * prog, '#7dd3fc', a.t, { alpha: 0.5 });
    // بشر گل‌آلود و ریختن
    const tilt = E.io(seg(a.sp, 2, 2.25)) * (1 - E.io(seg(a.sp, 3.6, 3.95)));
    const px = cx + 150,
      py = y + 150;
    c.save();
    c.translate(px, py);
    c.rotate(-tilt * 0.95);
    beaker(c, 0, 0, 230, 250, lerp(0.8, 0.15, E.io(seg(a.sp, 2.2, 3.7))), '#a16207', a.t, { alpha: 0.85 });
    c.restore();
    if (tilt > 0.5 && prog < 0.97) {
      c.strokeStyle = 'rgba(180,120,30,0.9)';
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(px + 6, py + 48);
      c.quadraticCurveTo(px - 20, py + 80, cx + 10, ft + 20);
      c.stroke();
    }
    if (prog > 0.97) label(c, 'آب زلال', cx, y + 610, 28, '#7dd3fc', 'center', 800);
    tag(c, a, 'قیف', cx - 250, ft + 120, cx - 150, ft + 60);
    tag(c, a, 'پایه و حلقه', x + 810, y + 300, x + 760, y + 380);
    tag(c, a, 'بشر گل‌آلود', px + 130, py - 40, px + 120, py + 40);
    tag(c, a, 'بشر خالی', cx + 230, y + 760, cx + 130, y + 760);
    if (a.sp >= 4.7) label(c, 'باقی‌مانده روی صافی', cx - 330, ft + 70, 24, '#fbbf24', 'center', 700);
  },
};

// ---------- دستگاه تقطیر ----------
function distill(c: Ctx, a: Anim, fractional: boolean) {
  const { x, y } = a.box;
  const fx = x + 190;
  const p0 = fractional ? 0 : 0;
  const heat = clamp(seg(a.sp, 1.0, 1.6));
  const run = clamp(seg(a.sp, 1.6, 4));
  const phase2 = fractional ? seg(run, 0.5, 0.6) : 0;
  const fy = fractional ? y + 610 : y + 570;
  const r = fractional ? 95 : 105;
  const level = 0.62 - 0.35 * run;
  const mixCol = fractional ? mixHex('#fcd34d', '#38bdf8', clamp(run * 1.4)) : '#7dd3fc';
  // مسیر بخار
  const top = fractional ? y + 170 : y + 300;
  const endP: P = fractional ? [x + 700, y + 400] : [x + 740, y + 500];
  const vpath: P[] = [[fx, fy - r], [fx, top], [x + 330, top], endP];
  // ستون
  if (fractional) {
    tube(c, fx, top, 74, fy - r - top + 20, 0, null, a.t, (v) => {
      for (let i = 0; i < 26; i++) {
        c.beginPath();
        c.arc(v.ix + 12 + hash(i) * 50, top + 14 + (i / 26) * (fy - r - top - 10), 8, 0, 7);
        c.strokeStyle = 'rgba(190,225,255,0.55)';
        c.lineWidth = 2;
        c.stroke();
      }
      const H = fy - r - top;
      // اتانول بالا می‌رود، آب برمی‌گردد
      if (heat > 0.2) {
        for (let i = 0; i < 8; i++) {
          const up = clamp(run * 3 - hash(i) * 0.5) ;
          const yy = lerp(fy - r - 10, top + 20, E.out(clamp(up))) + Math.sin(a.t * 6 + i) * 3;
          if (run < 0.6 || phase2 < 0.5) sphere(c, v.cx + (hash(i * 3) - 0.5) * 36, yy, 6, '#fbbf24', phase2 < 1 ? 1 : 0);
          const wy = (fy - r - 20) - ((a.t * 0.6 + i * 0.13) % 1) * H * (0.2 + (phase2 > 0 ? 1 : 0) * 0.8) ;
          sphere(c, v.cx + (hash(i * 5) - 0.5) * 36, wy + 5, 6, '#38bdf8', heat);
        }
      }
    });
  } else {
    c.strokeStyle = GLASS;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(fx - 28, top);
    c.lineTo(fx - 28, fy - r + 6);
    c.moveTo(fx + 28, top);
    c.lineTo(fx + 28, fy - r + 6);
    c.stroke();
  }
  roundFlask(c, fx, fy, r, 56, fractional ? fy - r - 20 : top + 90, level, mixCol, a.t, (v) => {
    if (heat > 0.1) bubblesUp(c, v.ix, v.top, v.iw, v.bottom - v.top, 10, a.t, 2.5, 6, 0.8);
    if (!fractional) for (let i = 0; i < Math.round(12 * run); i++) sphere(c, fx - 60 + ((i * 29) % 120), fy + r - 14 - (i % 2) * 10, 9, '#f8fafc');
  });
  burner(c, fx, fy + r + 55, a.t, a.sp >= 1, 34);
  // دماسنج
  const tval = fractional ? (run < 0.5 ? lerp(25, 78, E.out(clamp(run * 3))) : lerp(78, 100, E.io(seg(run, 0.55, 0.65)))) : lerp(25, 100, E.out(heat));
  const tv = (tval - 20) / 90;
  thermometer(c, fx + 90, fractional ? top + 10 : y + 200, 110, tv, `${Math.round(tval)}°C`.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]), '#ef4444');
  // مبرد
  const [sx, sy] = vpath[2];
  const [ex, ey] = endP;
  const ang = Math.atan2(ey - sy, ex - sx);
  c.save();
  c.translate(sx, sy);
  c.rotate(ang);
  const len = Math.hypot(ex - sx, ey - sy);
  rr(c, 0, -46, len, 92, 14);
  c.fillStyle = 'rgba(56,189,248,0.2)';
  c.fill();
  c.strokeStyle = GLASS;
  c.lineWidth = 4;
  c.stroke();
  rr(c, -20, -12, len + 40, 24, 8);
  c.fillStyle = 'rgba(255,255,255,0.08)';
  c.fill();
  c.stroke();
  c.restore();
  if (a.sp >= 1.6) {
    for (let i = 0; i < 6; i++) {
      const p = (a.t * 0.5 + i / 6) % 1;
      const wx = sx + 40 + (len - 80) * (1 - p),
        wy = sy + 40 * 0 + (wx - sx) * Math.tan(ang) + 28;
      sphere(c, wx, wy - 20, 5, '#7dd3fc', 0.8);
    }
  }
  // بخار
  if (heat > 0.3 && run < 0.995) {
    for (let i = 0; i < 16; i++) {
      const s = (a.t * 0.22 + i / 16) % 1;
      const [px, py] = along(vpath, s);
      const col = fractional && phase2 < 0.5 ? '#fbbf24' : '#e0f2fe';
      sphere(c, px + wander(i, a.t, 1).x * 3, py + wander(i, a.t, 1).y * 3, s > 0.7 ? 5 : 7, col, 0.85);
    }
  }
  // دریافت‌کننده
  const rcx = fractional ? [x + 780, x + 920] : [x + 800];
  const dropX = fractional ? (phase2 > 0.5 ? rcx[1] - 40 : rcx[0] - 40) : rcx[0] - 40;
  rcx.forEach((cx2, k) => {
    const lvl = fractional ? (k === 0 ? 0.55 * E.out(clamp(run * 2)) : 0.55 * clamp(seg(run, 0.55, 1))) : 0.6 * run;
    conical(c, cx2, y + 570, 50, 170, 230, lvl + 0.02, fractional && k === 0 ? '#fcd34d' : '#bae6fd', a.t);
  });
  if (heat > 0.3 && run < 0.99) {
    for (let i = 0; i < 3; i++) {
      const p = (a.t * 1.4 + i / 3) % 1;
      sphere(c, dropX + 40 - (fractional && phase2 > 0.5 ? 0 : 0), endP[1] + 30 + p * (570 - endP[1] - 10), 6, '#e0f2fe');
    }
  }
  void p0;
  void flame;
}

const simple: SceneDef = {
  title: 'آزمایش ۲: تقطیر ساده',
  bullets: [
    EQ('بالن ته‌گرد با آب نمک، دماسنج، لولهٔ خروجی و مبرد (خنک‌کننده)، ظرف جمع‌کننده، چراغ گرم‌کننده.'),
    ST(1, 'آب نمک را در بالن می‌ریزیم و آن را گرم می‌کنیم. دمای آن به نزدیکی ۱۰۰ درجهٔ سلسیوس می‌رسد.'),
    ST(2, 'آب می‌جوشد و به بخار تبدیل می‌شود، اما نمک فرار نیست و در بالن می‌ماند. بخار آب وارد مبرد می‌شود.'),
    ST(3, 'آب سرد دور لولهٔ مبرد می‌چرخد و بخار را سرد و میعان می‌کند؛ قطره‌های آب خالص‌تر درون ظرف جمع می‌شوند.'),
    WHY('نقطهٔ جوش آب (۱۰۰°C) بسیار کمتر از نمک است. با گرم کردن، فقط آب تبخیر می‌شود و بخار با سرد شدن دوباره مایع می‌شود.'),
    APP('تهیهٔ آب مقطر و تبدیل آب شور دریا به آب شیرین در کشتی‌ها و آب‌شیرین‌کن‌ها.'),
    RES('در ظرف جمع‌کننده آب خالص‌تر (مقطر) و در بالن نمک باقی‌مانده است. تقطیر ساده برای جدا کردن مایع از جامد حل‌شده یا مایع‌هایی با نقطهٔ جوش بسیار متفاوت مناسب است.'),
  ],
  draw: (c, a) => {
    distill(c, a, false);
    const { x, y } = a.box;
    tag(c, a, 'دماسنج', x + 330, y + 130, x + 280, y + 280);
    tag(c, a, 'مبرد', x + 540, y + 250, x + 520, y + 400);
    tag(c, a, 'بالن', x + 50, y + 440, x + 100, y + 540);
    tag(c, a, 'ظرف جمع‌کننده', x + 780, y + 810, x + 800, y + 740);
    if (a.sp >= 5.5) label(c, 'آب مقطر', x + 800, y + 800, 28, '#7dd3fc', 'center', 800);
  },
};

const fractional: SceneDef = {
  title: 'آزمایش ۳: تقطیر جزءبه‌جزء',
  bullets: [
    EQ('بالن با مخلوط اتانول و آب، ستون تقطیر پر از دانه‌های شیشه‌ای، دماسنج، مبرد، دو ظرف جمع‌کننده و چراغ.'),
    ST(1, 'مخلوط را گرم می‌کنیم. اتانول در ۷۸ درجه می‌جوشد و آب در ۱۰۰ درجه؛ بخار هر دو با هم وارد ستون می‌شود.'),
    ST(2, 'در ستون، بخار آب (با نقطهٔ جوش بالاتر) روی دانه‌ها زودتر میعان می‌شود و به بالن برمی‌گردد؛ بخار اتانول بالاتر می‌رود و دما در بالای ستون روی ۷۸°C می‌ماند.'),
    ST(3, 'بخار اتانول در مبرد مایع می‌شود و در ظرف اول جمع می‌شود. پس از پایان اتانول، دما تا ۱۰۰°C بالا می‌رود و آب در ظرف دوم جمع می‌شود.'),
    WHY('ستون سطح بسیار زیادی برای میعان و تبخیر مکرر می‌دهد؛ هر بار، بخار از جزء با نقطهٔ جوش پایین‌تر غنی‌تر می‌شود. به همین دلیل مایع‌هایی که نقطهٔ جوش نزدیک دارند هم جدا می‌شوند.'),
    APP('پالایشگاه‌ها: نفت خام در برج تقطیر به گاز، بنزین، نفت سفید، گازوئیل و قیر جدا می‌شود؛ هرچه نقطهٔ جوش کمتر، برداشت از بالاتر.'),
    RES('جزء با نقطهٔ جوش کمتر (اتانول) زودتر و تقریباً خالص جمع می‌شود و جزء دیگر (آب) پس از آن. این روش برای مخلوط همگن مایع‌ها به کار می‌رود.'),
  ],
  draw: (c, a) => {
    if (a.sp >= 6) {
      const { x, y } = a.box;
      const cx = x + 380;
      const items = [['گاز مایع‌شده', '#e2e8f0'], ['بنزین', '#fcd34d'], ['نفت سفید', '#fb923c'], ['گازوئیل', '#d97706'], ['نفت کوره و قیر', '#78350f']];
      rr(c, cx - 110, y + 80, 220, 700, 40);
      c.fillStyle = 'rgba(255,255,255,0.07)';
      c.fill();
      c.strokeStyle = GLASS;
      c.lineWidth = 5;
      c.stroke();
      items.forEach(([nm, col], i) => {
        const yy = y + 160 + i * 130;
        const ap = E.out(seg(a.sp, 6 + i * 0.1, 6.5 + i * 0.1));
        c.globalAlpha = ap;
        c.fillStyle = 'rgba(255,255,255,0.35)';
        c.fillRect(cx - 110, yy + 40, 220, 5);
        arrow(c, cx + 110, yy, cx + 330, yy, col, 5);
        pill(c, nm, cx + 460, yy, col, 28, 'center');
        label(c, `${['۲۰', '۷۰', '۱۷۰', '۲۷۰', '۳۵۰ <'][i]}°C`.replace('<', '+'), cx + 640, yy, 24, '#cbd5e1', 'center', 600);
        c.globalAlpha = 1;
      });
      c.globalAlpha = 1;
      label(c, 'برج تقطیر نفت خام', cx, y + 40, 30, AC, 'center', 800);
      label(c, 'دمای تقریبی بخش‌ها', cx + 640, y + 80, 22, '#94a3b8', 'center', 600);
      flame(c, cx, y + 830, 36, a.t);
      return;
    }
    distill(c, a, true);
    const { x, y } = a.box;
    tag(c, a, 'ستون تقطیر', x + 380, y + 250, x + 230, y + 330);
    tag(c, a, 'دماسنج', x + 400, y + 130, x + 285, y + 190);
    tag(c, a, 'مبرد', x + 560, y + 190, x + 500, y + 300);
  },
};

// ---------- تبلور ----------
const crystal: SceneDef = {
  title: 'آزمایش ۴: تبلور',
  bullets: [
    EQ('بشر، آب، مس(II) سولفات (نمک آبی‌رنگ)، همزن، چراغ، دماسنج و نخ آویز.'),
    ST(1, 'آب را گرم می‌کنیم و مس(II) سولفات را کم‌کم در آن حل می‌کنیم تا محلول در دمای بالا سیرشده شود.'),
    ST(2, 'محلول را از روی چراغ برمی‌داریم و بدون تکان دادن، آهسته سرد می‌کنیم. می‌توانیم نخی را درون آن آویزان کنیم.'),
    ST(3, 'با کاهش دما، انحلال‌پذیری کم می‌شود. مقدار اضافه از حل‌شونده به‌صورت بلورهای منظم روی نخ و کف ظرف جدا می‌شود.'),
    WHY('انحلال‌پذیری بیشتر نمک‌ها با کاهش دما کمتر می‌شود. محلول گرم‌ِ سیرشده با سرد شدن فراسیرشده می‌شود و مقدار اضافه به‌صورت بلور خارج می‌شود. سرد کردن آهسته، بلورهای درشت‌تر و منظم‌تر می‌دهد.'),
    APP('تهیهٔ نبات و بلور شکر، جدا کردن نمک‌ها از محلول، تولید داروها و نمک‌های خالص‌سازی‌شده.'),
    RES('بلورهای آبی منظم با سطح‌های صاف و زاویه‌های مشخص تشکیل می‌شود و محلول رویی ماده‌ی حل‌شده‌ی کمتری دارد.'),
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 400;
    const heat = clamp(seg(a.sp, 1, 2));
    const cool = clamp(seg(a.sp, 2, 4));
    const T = a.sp < 2 ? lerp(25, 80, heat) : lerp(80, 20, E.io(cool));
    const col = '#2563eb';
    beaker(c, cx - 190, y + 160, 380, 420, 0.8, col, a.t, {
      alpha: 0.7,
      draw: (v) => {
        dots(c, v.ix, v.top, v.iw, v.bottom - v.top, Math.round(8 + 22 * heat * (1 - cool * 0.55)), a.t, ['#bfdbfe'], 8, { amp: 16 * (1 + (1 - cool) * 0.8), seed: 2, speed: 1 + (1 - cool) });
      },
    });
    // نخ
    c.strokeStyle = '#e2e8f0';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(cx + 40, y + 120);
    c.lineTo(cx + 40, y + 440);
    c.stroke();
    c.fillRect(cx - 120, y + 114, 200, 8);
    // بلورها
    const g = E.out(cool);
    if (a.sp >= 2.4) {
      [[cx + 40, y + 440, 38], [cx + 20, y + 360, 26], [cx + 62, y + 400, 22], [cx - 80, y + 540, 40], [cx + 90, y + 545, 32], [cx - 10, y + 550, 28]].forEach(([bx, by, s], i) => {
        const sz = s * clamp(g * 1.5 - i * 0.1);
        if (sz > 1) box3(c, bx, by, sz, sz * 0.8, sz * 0.9, a.t * 0.5 + i, 0.5, '#3b82f6');
      });
    }
    burner(c, cx, y + 650, a.t, a.sp >= 1 && a.sp < 2, 32);
    thermometer(c, cx + 270, y + 220, 200, (T - 15) / 75, `${Math.round(T)}°C`.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]), T > 50 ? '#ef4444' : '#38bdf8');
    label(c, a.sp < 2 ? 'محلول گرم، تقریباً سیرشده' : a.sp < 3 ? 'سرد شدن آهسته' : 'تشکیل بلور', cx, y + 760, 30, '#fff', 'center', 800);
    tag(c, a, 'بشر', cx - 260, y + 250, cx - 190, y + 300);
    tag(c, a, 'نخ آویز', cx - 160, y + 70, cx + 40, y + 160);
    tag(c, a, 'چراغ', cx - 200, y + 690, cx - 20, y + 670);
  },
};

// ---------- قیف جداکننده ----------
const sepFunnel: SceneDef = {
  title: 'آزمایش ۵: قیف جداکننده',
  bullets: [
    EQ('قیف جداکننده با شیر (درپوش و شیر پایین)، پایه و حلقه، مخلوط آب و روغن، بشر.'),
    ST(1, 'مخلوط آب و روغن را درون قیف می‌ریزیم. شیر بسته است. قیف را به‌آرامی تکان می‌دهیم و سپس می‌گذاریم بایستد.'),
    ST(2, 'پس از مدتی، دو لایهٔ جدا دیده می‌شود: روغن (چگالی کمتر) بالا و آب (چگالی بیشتر) پایین.'),
    ST(3, 'درپوش را برمی‌داریم و شیر را باز می‌کنیم. آب پایینی در بشر جمع می‌شود. هنگامی که سطح جداکننده به شیر رسید، آن را می‌بندیم.'),
    WHY('آب و روغن در هم حل نمی‌شوند (مخلوط‌نشدنی‌اند) و چگالی متفاوتی دارند: آب حدود یک و روغن حدود ۰٫۹ گرم بر سانتی‌مترمکعب است؛ پس روغن روی آب می‌ایستد.'),
    APP('جدا کردن روغن از آب در صنایع غذایی، جداسازی نفت از آب در پالایشگاه‌ها و استخراج مواد در آزمایشگاه.'),
    RES('آب در بشر و روغن در قیف باقی می‌ماند. این روش فقط برای مایع‌های مخلوط‌نشدنی با چگالی متفاوت کارساز است.'),
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 420;
    const shake = clamp(seg(a.sp, 1, 1.6));
    const sep = E.io(seg(a.sp, 1.6, 2.4));
    const drain = E.io(seg(a.sp, 3, 3.9));
    const top = y + 80,
      by = y + 560;
    const waterH = 0.52 * (1 - drain);
    const oilH = 0.32;
    stand(c, x + 720, y + 100, y + 790, y + 240, -300);
    const path = () => {
      c.beginPath();
      c.moveTo(cx - 24, top);
      c.lineTo(cx - 24, top + 70);
      c.bezierCurveTo(cx - 170, top + 130, cx - 190, top + 330, cx - 22, by);
      c.lineTo(cx - 22, by + 90);
      c.lineTo(cx + 22, by + 90);
      c.lineTo(cx + 22, by);
      c.bezierCurveTo(cx + 190, top + 330, cx + 170, top + 130, cx + 24, top + 70);
      c.lineTo(cx + 24, top);
    };
    const H = by - (top + 90);
    const wTop = by - waterH * H * 1.0;
    const oTop = wTop - oilH * H * 0.9;
    c.save();
    path();
    c.fillStyle = 'rgba(255,255,255,0.05)';
    c.fill();
    c.clip();
    if (a.sp >= 0.9) {
      // مخلوط
      if (sep < 1) {
        c.fillStyle = `rgba(250,204,21,${0.35 * (1 - sep)})`;
        c.fillRect(cx - 200, oTop, 400, by - oTop);
        for (let i = 0; i < 24; i++) {
          const w = wander(i, a.t * 1.5, 5);
          const yy = lerp(oTop + 20 + hash(i * 3) * (by - oTop - 40) + w.y * 12 * shake, oTop + 10 + hash(i) * 40, sep);
          sphere(c, cx + (hash(i * 7) - 0.5) * 220 * (yy > oTop + 120 ? 0.6 : 1) + w.x * 10, yy, 11, '#fcd34d', 1 - sep);
        }
      }
      c.fillStyle = `rgba(56,189,248,${0.7 * sep + 0.35 * (1 - sep)})`;
      c.fillRect(cx - 200, lerp(oTop, wTop, sep), 400, by + 100);
      c.fillStyle = `rgba(250,204,21,${0.75 * sep})`;
      c.fillRect(cx - 200, oTop, 400, lerp(oTop, wTop, sep) - oTop + 2);
    }
    c.restore();
    path();
    c.strokeStyle = GLASS;
    c.lineWidth = 5;
    c.stroke();
    // شیر
    c.save();
    c.translate(cx, by + 20);
    rr(c, -50, -8, 100, 16, 6);
    c.fillStyle = '#94a3b8';
    c.fill();
    c.rotate(a.sp >= 3 && a.sp < 3.9 ? Math.PI / 2 : 0);
    rr(c, -8, -30, 16, 60, 6);
    c.fillStyle = '#ef4444';
    c.fill();
    c.restore();
    if (drain > 0 && drain < 0.99) for (let i = 0; i < 4; i++) sphere(c, cx, by + 100 + ((a.t * 1.6 + i / 4) % 1) * 90, 7, '#38bdf8');
    beaker(c, cx - 120, y + 680, 240, 150, 0.04 + 0.55 * drain, '#38bdf8', a.t, { alpha: 0.6 });
    if (sep > 0.9) {
      label(c, 'روغن · چگالی کمتر', cx + 270, oTop + 50, 26, '#fcd34d', 'center', 800);
      label(c, 'آب · چگالی بیشتر', cx + 270, lerp(wTop + 100, wTop, 0) + 60, 26, '#7dd3fc', 'center', 800);
    }
    tag(c, a, 'قیف جداکننده', cx - 300, y + 230, cx - 150, y + 300);
    tag(c, a, 'شیر', cx - 190, by + 60, cx - 40, by + 20);
    tag(c, a, 'درپوش', cx + 200, top, cx + 24, top);
  },
};

// ---------- تبخیر ----------
const evap: SceneDef = {
  title: 'آزمایش ۶: تبخیر',
  bullets: [
    EQ('ظرف تبخیر (کاسهٔ چینی)، آب نمک، سه‌پایه و توری، چراغ گرم‌کننده یا گرمای خورشید.'),
    ST(1, 'آب نمک را درون ظرف تبخیر می‌ریزیم و زیر آن را گرم می‌کنیم (یا در نمک‌زار زیر آفتاب قرار می‌دهیم).'),
    ST(2, 'آب (حلال) کم‌کم تبخیر می‌شود و بخار آب به هوا می‌رود. سطح محلول پایین می‌آید و غلظت آن زیاد می‌شود.'),
    ST(3, 'پس از تبخیر کامل آب، حل‌شونده (نمک) به‌صورت بلورهای جامد در ظرف باقی می‌ماند.'),
    WHY('آب فرار است و با گرما تبخیر می‌شود، ولی نمک غیرفرار است و در ظرف می‌ماند. تفاوت اصلی با تقطیر این است که در تبخیر، بخار حلال جمع‌آوری نمی‌شود.'),
    APP('تولید نمک از آب دریا در نمک‌زارها و دریاچه‌های شور (مانند دریاچهٔ ارومیه و دریاچهٔ نمک)، و تهیهٔ نمک خوراکی.'),
    RES('نمک خشک و بلوری در ظرف باقی می‌ماند. روش تبخیر برای جدا کردن حل‌شوندهٔ جامد از حلال به کار می‌رود، وقتی نیازی به حلال نداریم.'),
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 480;
    const heat = a.sp >= 1;
    const ev = clamp(seg(a.sp, 1.2, 3.8));
    // سه‌پایه
    c.strokeStyle = '#64748b';
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(cx - 240, y + 520);
    c.lineTo(cx - 280, y + 700);
    c.moveTo(cx + 240, y + 520);
    c.lineTo(cx + 280, y + 700);
    c.moveTo(cx - 260, y + 524);
    c.lineTo(cx + 260, y + 524);
    c.stroke();
    // ظرف
    const dish = (fill: boolean) => {
      c.beginPath();
      c.moveTo(cx - 230, y + 400);
      c.quadraticCurveTo(cx - 230, y + 520, cx, y + 520);
      c.quadraticCurveTo(cx + 230, y + 520, cx + 230, y + 400);
      if (fill) c.closePath();
    };
    c.save();
    dish(true);
    c.clip();
    const lvl = y + 440 + ev * 76;
    c.fillStyle = 'rgba(125,211,252,0.55)';
    if (ev < 0.98) c.fillRect(cx - 240, lvl, 480, 140);
    for (let i = 0; i < Math.round(26 * ev); i++) sphere(c, cx - 150 + ((i * 41) % 300), y + 505 - (i % 3) * 8, 11, '#f8fafc');
    c.restore();
    dish(false);
    c.strokeStyle = GLASS;
    c.lineWidth = 6;
    c.stroke();
    burner(c, cx, y + 640, a.t, heat && ev < 1, 40);
    // بخار
    if (heat && ev < 0.99)
      for (let i = 0; i < 14; i++) {
        const p = (a.t * 0.3 + i / 14) % 1;
        sphere(c, cx - 150 + hash(i * 3) * 300 + Math.sin(a.t * 2 + i) * 14, lvl - p * 280, 8 + p * 8, '#e0f2fe', 0.7 * (1 - p));
      }
    label(c, ev < 0.98 ? 'آب در حال تبخیر' : 'بلورهای نمک باقی می‌ماند', cx, y + 760, 30, '#fff', 'center', 800);
    tag(c, a, 'ظرف تبخیر', cx + 330, y + 360, cx + 200, y + 450);
    tag(c, a, 'سه‌پایه', cx + 380, y + 640, cx + 270, y + 650);
    tag(c, a, 'آب نمک', cx - 330, y + 380, cx - 140, y + 470);
    if (a.sp >= 4.8) {
      label(c, '$H_{2}O$ ↑ (بخار)', cx + 250, y + 180, 26, '#7dd3fc', 'center', 700);
    }
  },
};

// ---------- کروماتوگرافی ----------
const chroma: SceneDef = {
  title: 'آزمایش ۷: کروماتوگرافی',
  bullets: [
    EQ('نوار کاغذ صافی، جوهر (ماژیک سیاه)، بشر یا ظرف، حلال (آب یا الکل) و گیرهٔ نگهدارنده.'),
    ST(1, 'روی نوار کاغذ، نزدیک لبهٔ پایین، یک لکهٔ کوچک از جوهر می‌زنیم و آن را طوری آویزان می‌کنیم که لبهٔ کاغذ در حلال باشد، ولی لکه بالای سطح حلال بماند.'),
    ST(2, 'حلال به‌آرامی در کاغذ بالا می‌رود و رنگدانه‌های جوهر را با خود می‌برد.'),
    ST(3, 'رنگدانه‌های مختلف با سرعت‌های متفاوت حرکت می‌کنند و به‌صورت لکه‌های رنگی جدا از هم روی کاغذ دیده می‌شوند.'),
    WHY('هر رنگدانه به نسبت متفاوت در حلال حل می‌شود و به کاغذ می‌چسبد. ماده‌ای که بیشتر در حلال حل شود و کمتر به کاغذ بچسبد، سریع‌تر و بالاتر می‌رود.'),
    APP('تشخیص جوهر در جرم‌شناسی، بررسی رنگ‌های خوراکی، آزمایش‌های دوپینگ و جداسازی رنگیزه‌های گیاهان.'),
    RES('جوهر سیاه مخلوطی از چند رنگدانه است که روی کاغذ از هم جدا می‌شوند: زرد بالاتر، قرمز میانه و آبی پایین‌تر. کروماتوگرافی برای مخلوط‌های رنگی و بسیار کم‌مقدار مناسب است.'),
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 400;
    const run = E.out(clamp(seg(a.sp, 2, 4.2)));
    const sepP = clamp(seg(a.sp, 2.6, 4.2));
    const pTop = y + 120,
      pBot = y + 600;
    const startY = pBot - 70;
    beaker(c, cx - 190, y + 480, 380, 330, 0.28, '#7dd3fc', a.t, { alpha: 0.4 });
    // کاغذ
    const pw = 200;
    c.save();
    c.beginPath();
    c.rect(cx - pw / 2, pTop, pw, pBot + 100 - pTop);
    c.fillStyle = 'rgba(250,250,245,0.9)';
    c.fill();
    c.restore();
    const rise = pBot - (pBot - pTop - 40) * run * 0.96;
    // خیس شدن
    if (a.sp >= 1) {
      c.fillStyle = 'rgba(125,211,252,0.45)';
      const front = a.sp < 2 ? pBot - 20 : rise;
      c.fillRect(cx - pw / 2, front, pw, pBot + 100 - front);
      c.strokeStyle = 'rgba(56,189,248,0.8)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(cx - pw / 2, front);
      c.lineTo(cx + pw / 2, front);
      c.stroke();
    }
    c.strokeStyle = '#475569';
    c.lineWidth = 3;
    c.setLineDash([8, 6]);
    c.beginPath();
    c.moveTo(cx - pw / 2, startY);
    c.lineTo(cx + pw / 2, startY);
    c.stroke();
    c.setLineDash([]);
    // لکه‌ها
    const comp: [string, number][] = [['#facc15', 0.88], ['#ef4444', 0.62], ['#2563eb', 0.34]];
    if (a.sp < 2.6 && a.sp >= 0.5) {
      circle0(c, cx, startY, 18, '#111827');
    }
    if (a.sp >= 2.6 || a.sp >= 0.5) {
      comp.forEach(([col, f], i) => {
        const yy = startY - (startY - (pTop + 60)) * f * sepP * run;
        c.save();
        c.globalAlpha = sepP > 0 ? 1 : 0;
        c.beginPath();
        c.ellipse(cx + (i - 1) * 6, yy, 28 + (i === 2 ? 4 : 0), 16 + sepP * 6, 0, 0, 7);
        c.fillStyle = rgba(col, 0.85);
        c.fill();
        c.restore();
      });
    }
    // خط جبهه حلال
    label(c, 'خط شروع (لکه)', cx + 250, startY, 24, '#cbd5e1', 'center', 600);
    if (a.sp >= 1) label(c, 'جبههٔ حلال', cx + 250, rise, 24, '#38bdf8', 'center', 700);
    if (sepP > 0.9) {
      ['زرد: سریع‌ترین', 'قرمز: متوسط', 'آبی: کندترین'].forEach((t, i) => label(c, t, cx - 270, startY - (startY - (pTop + 60)) * comp[i][1] * run, 26, comp[i][0], 'center', 800));
    }
    tag(c, a, 'نوار کاغذ', cx - 280, y + 160, cx - 100, y + 200);
    tag(c, a, 'حلال', cx - 270, y + 740, cx - 170, y + 700);
    tag(c, a, 'لکهٔ جوهر', cx + 250, y + 520, cx + 20, startY);
  },
};
function circle0(c: Ctx, x: number, y: number, r: number, col: string) {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = col;
  c.fill();
}

export const ch04: ChapterDef = {
  num: 4,
  name: 'روش‌های جداسازی مخلوط‌ها',
  short: 'روش‌های جداسازی',
  accent: AC,
  bg: ['#0e1f0a', '#1b3a12'],
  goals: ['هفت روش جداسازی را با آزمایش ببینیم.', 'وسایل و مراحل هر روش را بشناسیم.', 'دلیل علمی هر جداسازی را بفهمیم.', 'کاربردهای واقعی را بشناسیم.'],
  emblem: emblems.funnel,
  scenes: [overview, filtration, simple, fractional, crystal, sepFunnel, evap, chroma],
};
void glass;
void arrow;
void spark;
void COL;
void card;

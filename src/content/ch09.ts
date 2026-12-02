import { ChapterDef, SceneDef } from '../engine/scene';
import { Ctx, E, seg, clamp, lerp, hash, wander, label, rr, glass, sphere, rgba, arrow, pill, ramp, fa, faNum, mixHex } from '../engine/core';
import { beaker, tube, dots, Vessel } from '../engine/gfx';
import { emblems, N } from './kit';
import { drawTable } from './table';

const AC9 = '#fb7185';
const AC10 = '#facc15';

export const UNI: [number, string][] = [[0, '#e11d1d'], [1, '#ec2b2b'], [2, '#f04e23'], [3, '#f47a20'], [4, '#f6a21f'], [5, '#f2c61f'], [6, '#d4d82a'], [7, '#4fbf4f'], [8, '#2fb7a0'], [9, '#2a8fd0'], [10, '#3a63d8'], [11, '#5a45c8'], [12, '#6f35b8'], [14, '#6b21a8']];

const ionName = (k: number) => (k === 0 ? '$H^{+}$' : '$OH^{-}$');
const def9: SceneDef = {
  title: 'اسید، باز و ماده خنثی',
  bullets: [
    'اسید: ماده‌ای که در آب یون هیدروژن ($H^{+}$) آزاد می‌کند؛ مزهٔ ترش دارد و بسیاری از فلزها را می‌خورد. مثال‌ها: آب‌لیمو، سرکه و شیرهٔ معده.',
    'باز: ماده‌ای که در آب یون هیدروکسید ($OH^{-}$) آزاد می‌کند؛ مزهٔ تلخ دارد و روی پوست لیز و صابونی حس می‌شود. مثال‌ها: صابون، شیر منیزی و پاک‌کننده‌های آمونیاکی.',
    'ماده خنثی: نه اسید است و نه باز؛ مقدار $H^{+}$ و $OH^{-}$ در آن برابر است. مثال‌ها: آب خالص، محلول شکر و محلول نمک خوراکی.',
    'هشدار ایمنی: هرگز مواد آزمایشگاهی را نچشید و لمس نکنید؛ اسیدها و بازهای قوی خورنده‌اند. مزه و لمس برای شناسایی روش درست و ایمنی نیست.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const info = [
      ['اسید', '#fb7185', 14, 2, '$HCl → H^{+} + Cl^{-}$', '#fde68a'],
      ['خنثی', '#34d399', 6, 6, 'آب خالص', '#bae6fd'],
      ['باز', '#38bdf8', 2, 14, '$NaOH → Na^{+} + OH^{-}$', '#a5b4fc'],
    ] as [string, string, number, number, string, string][];
    info.forEach(([nm, col, nh, no, f, liq], k) => {
      const cx = x + 830 - k * 330;
      const act = a.sp >= 1 ? Math.floor(a.sp) - 1 === k : true;
      c.save();
      c.globalAlpha *= E.out(seg(a.t, 0.3 + 0.2 * k, 1 + 0.2 * k)) * (act || a.sp >= 4 ? 1 : 0.4);
      beaker(c, cx - 140, y + 90, 280, 360, 0.7, liq, a.t, {
        alpha: 0.4,
        draw: (v: Vessel) => {
          for (let i = 0; i < nh + no; i++) {
            const w = wander(i, a.t, k * 3);
            const px = v.ix + 24 + hash(i * 3 + k) * (v.iw - 48) + w.x * 12,
              py = v.top + 24 + hash(i * 7 + k) * (v.bottom - v.top - 48) + w.y * 12;
            const isH = i < nh;
            sphere(c, px, py, isH ? 13 : 16, isH ? '#ef4444' : '#2563eb');
            label(c, isH ? '+' : '−', px, py, 20, '#fff', 'center', 800);
          }
        },
      });
      label(c, nm, cx, y + 500, 44, col, 'center', 800);
      label(c, f, cx, y + 560, 26, '#e2e8f0', 'center', 600);
      label(c, `${ionName(0)} بیشتر`.replace('بیشتر', nh > no ? 'بیشتر' : nh === no ? '= ' : 'کمتر'), cx, y + 620, 28, '#fca5a5', 'center', 700);
      label(c, `${ionName(1)} ${nh < no ? 'بیشتر' : nh === no ? '= $H^{+}$' : 'کمتر'}`, cx, y + 665, 28, '#93c5fd', 'center', 700);
      c.restore();
    });
  },
};

const props: SceneDef = {
  title: 'ویژگی‌های اسیدها و بازها',
  layout: 'full',
  bullets: [
    'ویژگی‌های اسیدها و بازها را در یک جدول مقایسه می‌کنیم. در هر ردیف، یکی از ویژگی‌های مفید برای شناسایی آمده است.',
    'اسیدها فلزهای فعال را حل می‌کنند و گاز هیدروژن آزاد می‌کنند؛ بازها معمولاً با این فلزها واکنش نمی‌دهند.',
    'اسیدها کاغذ تورنسل آبی را قرمز و بازها کاغذ تورنسل قرمز را آبی می‌کنند. محلول‌های اسیدی و بازی رسانای جریان برق‌اند.',
    'اسید و باز یکدیگر را خنثی می‌کنند: اگر مقدار مناسبی از آن‌ها را مخلوط کنیم، محلولی با ویژگی‌های کمتر اسیدی و بازی (نزدیک خنثی) به دست می‌آید.',
  ],
  draw: (c, a) =>
    drawTable(
      c,
      a,
      ['ویژگی', 'اسید', 'باز', 'خنثی'],
      [
        ['یون‌ها در آب', '$H^{+}$ بیشتر از $OH^{-}$', '$OH^{-}$ بیشتر از $H^{+}$', '$H^{+}$ و $OH^{-}$ برابر'],
        ['pH (در ۲۵°C)', 'کمتر از ۷', 'بیشتر از ۷', 'برابر ۷'],
        ['اثر بر فلزهای فعال', 'حل می‌کند و گاز $H_{2}$ می‌دهد', 'معمولاً واکنشی ندارد', 'واکنشی ندارد'],
        ['کاغذ تورنسل', 'آبی ← قرمز', 'قرمز ← آبی', 'بدون تغییر'],
        ['مثال', 'آب‌لیمو، سرکه، شیرهٔ معده', 'صابون، شیر منیزی، آمونیاک', 'آب خالص، محلول شکر'],
      ],
      ['#e2e8f0', '#fb7185', '#38bdf8', '#34d399'],
      [380, 520, 520, 400],
      100,
      30
    ),
};

const SUB: [string, number][] = [['اسید باتری', 0.5], ['شیرهٔ معده', 1.5], ['آب‌لیمو', 2.2], ['سرکه', 2.9], ['نوشابه', 3.4], ['قهوه', 5], ['باران عادی', 5.6], ['آب خالص', 7], ['خون', 7.4], ['جوش‌شیرین', 8.3], ['صابون', 10], ['شیر منیزی', 10.5], ['آمونیاک خانگی', 11.6], ['سفیدکننده', 12.5], ['سود سوزآور', 13.6]];
const phScale: SceneDef = {
  title: 'مقیاس pH',
  layout: 'full',
  bullets: [
    'مقیاس pH عددی است که میزان اسیدی یا بازی بودن یک محلول را نشان می‌دهد. در دمای ۲۵°C این مقیاس معمولاً از ۰ تا ۱۴ است.',
    'pH کمتر از ۷: محلول اسیدی است. هرچه عدد کوچک‌تر باشد، محلول اسیدی‌تر است.',
    'pH برابر ۷: محلول خنثی است، مانند آب خالص.',
    'pH بیشتر از ۷: محلول بازی است. هرچه عدد بزرگ‌تر باشد، محلول بازی‌تر است.',
    'جایگاه موادی که هر روز می‌بینیم روی مقیاس مشخص شده است (مقادیر تقریبی و وابسته به غلظت).',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const bx = x + 1730,
      bw = -1640,
      by = y + 280,
      bh = 100;
    const X = (p: number) => bx + (p / 14) * bw;
    const ptr = a.sp < 1 ? 0 : a.sp < 2 ? 7 * E.io(seg(a.sp, 1, 1.9)) : a.sp < 3 ? 7 : a.sp < 4 ? 7 + 7 * E.io(seg(a.sp, 3, 3.9)) : 14;
    const ap = E.out(seg(a.t, 0.3, 1));
    c.save();
    c.globalAlpha *= ap;
    for (let i = 0; i < 160; i++) {
      const p0 = (i / 160) * 14;
      c.fillStyle = ramp(UNI, p0 + 0.05);
      c.fillRect(X(p0 + 0.09), by, Math.abs(bw) / 160 + 1.5, bh);
    }
    c.restore();
    for (let p = 0; p <= 14; p++) {
      label(c, fa(p), X(p), by + bh + 30, 30, '#fff', 'center', 800);
      c.fillStyle = '#fff';
      c.fillRect(X(p) - 1, by + bh, 3, 10);
    }
    const reg = (p0: number, p1: number, t: string, col: string, k: number) => {
      const on = a.sp >= k && a.sp < k + 1 ? 1 : a.sp >= 5 ? 0.9 : 0.35;
      c.save();
      c.globalAlpha *= ap * on;
      rr(c, Math.min(X(p0), X(p1)) + 4, by - 70, Math.abs(X(p1) - X(p0)) - 8, 50, 14);
      c.fillStyle = rgba(col, 0.28);
      c.fill();
      c.strokeStyle = col;
      c.lineWidth = 3;
      c.stroke();
      label(c, t, (X(p0) + X(p1)) / 2, by - 45, 28, '#fff', 'center', 800);
      c.restore();
    };
    reg(0, 6.9, 'اسیدی · کمتر از ۷', '#fb7185', 1);
    reg(6.9, 7.1, '', '#34d399', 2);
    reg(7.1, 14, 'بازی · بیشتر از ۷', '#38bdf8', 3);
    label(c, 'خنثی · ۷', X(7), by - 100, 28, '#34d399', 'center', 800);
    // مواد
    SUB.forEach(([nm, p], i) => {
      const shown = ptr + 0.15 >= p && a.sp >= (p < 7 ? 1 : p < 7.2 ? 2 : 3);
      const al = shown ? E.out(clamp((ptr + 0.15 - p) * 2)) : 0;
      if (a.sp >= 4.5) {
        /* all visible */
      }
      if (al <= 0 && a.sp < 4.5) return;
      const up = i % 2 === 0;
      const row = Math.floor(i / 2) % 3;
      const ty = up ? by + bh + 100 + row * 70 : by + bh + 100 + (row + 0) * 70 + 35;
      c.save();
      c.globalAlpha *= a.sp >= 4.5 ? 1 : al;
      c.strokeStyle = rgba('#fff', 0.5);
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(X(p), by + bh + 10);
      c.lineTo(X(p), ty - 20);
      c.stroke();
      pill(c, `${nm} · ${faNum(p, p % 1 ? 1 : 0)}`, X(p), ty, ramp(UNI, p), 22, 'center', p > 3 && p < 9 ? '#0b1220' : '#fff');
      c.restore();
    });
    // نشانگر
    c.save();
    c.translate(X(ptr), by - 10);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-18, -34);
    c.lineTo(18, -34);
    c.closePath();
    c.fillStyle = '#fff';
    c.fill();
    c.restore();
    c.beginPath();
    c.arc(X(ptr), by + bh / 2, 18, 0, 7);
    c.fillStyle = '#fff';
    c.fill();
    label(c, `$pH = ${ptr.toFixed(1)}$`, X(ptr), by + bh / 2 + 1, 18, '#000', 'center', 800);
  },
};

// ================= فصل ۱۰ =================
const indIntro: SceneDef = {
  title: 'شناساگر چیست؟',
  bullets: [
    'شناساگر ماده‌ای است که رنگش در محیط اسیدی، خنثی و بازی فرق می‌کند و با آن نوع محلول را تشخیص می‌دهیم.',
    'کاغذ تورنسل: کاغذ آبی در اسید قرمز می‌شود و کاغذ قرمز در باز آبی می‌شود؛ در محلول خنثی هر دو بدون تغییر می‌مانند.',
    'شناساگر عمومی (جهانی): مخلوطی از چند شناساگر است که با تغییر pH رنگ‌های متوالی قرمز، نارنجی، زرد، سبز، آبی و بنفش می‌دهد و pH را تقریباً مشخص می‌کند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const names = ['اسید (pH=1)', 'خنثی (pH=7)', 'باز (pH=13)'];
    const phs = [1, 7, 13];
    [0, 1, 2].forEach((k) => {
      const cx = x + 830 - k * 330;
      const dip = E.io(seg(a.sp, 1, 1.6)) * (1 - E.io(seg(a.sp, 2.7, 3)));
      const lit = a.sp >= 1.5;
      const isBlue = (k: number, paper: number) => (paper === 0 ? (k === 0 ? '#ef4444' : '#2563eb') : k === 2 ? '#2563eb' : '#ef4444');
      void isBlue;
      // نوارهای تورنسل
      [0, 1].forEach((paper) => {
        const px = cx - 50 + paper * 100;
        const base = paper === 0 ? '#2563eb' : '#ef4444';
        const after = k === 0 ? '#ef4444' : k === 2 ? '#2563eb' : base;
        const colr = lit ? mixHex(base, after, E.out(seg(a.sp, 1.5, 2.2))) : base;
        const top = y + 110 + dip * 300;
        c.fillStyle = colr;
        c.fillRect(px - 16, top - 50, 32, 150);
      });
      const col = ramp(UNI, phs[k]);
      const ua = E.out(seg(a.sp, 3, 3.8));
      tube(c, cx, y + 300, 190, 400, 0.7, ua > 0 ? mixHex('#dbeafe', col, ua) : '#dbeafe', a.t);
      label(c, names[k], cx, y + 740, 28, '#fff', 'center', 800);
    });
    label(c, 'کاغذ تورنسل', x + 505, y + 10, 30, AC10, 'center', 800);
    label(c, a.sp >= 3 ? 'شناساگر عمومی' : 'محلول‌ها', x + 505, y + 280, 30, AC10, 'center', 800);
  },
};

interface Ind {
  title: string;
  bullets: SceneDef['bullets'];
  stops: [number, string][];
  ranges: [number, number][];
  names: [string, string, string];
}
function indScene(d: Ind): SceneDef {
  return {
    title: d.title,
    bullets: d.bullets,
    draw: (c, a) => {
      const { x, y } = a.box;
      const phs = [1, 7, 13];
      const lab = ['اسید', 'خنثی', 'باز'];
      [0, 1, 2].forEach((k) => {
        const cx = x + 830 - k * 330;
        const st = k + 1;
        const mix = E.out(seg(a.sp, st + 0.5, st + 1.2));
        const col = ramp(d.stops, phs[k]);
        const drop = seg(a.sp, st, st + 0.5);
        // قطره‌چکان
        if (a.sp >= st && a.sp < st + 1) {
          const dy = y + 100 + (1 - E.out(seg(a.sp, st, st + 0.4))) * -30;
          c.fillStyle = '#94a3b8';
          rr(c, cx - 16, dy - 80, 32, 90, 8);
          c.fill();
          c.beginPath();
          c.moveTo(cx - 8, dy + 10);
          c.lineTo(cx + 8, dy + 10);
          c.lineTo(cx, dy + 40);
          c.closePath();
          c.fill();
          if (drop > 0.2 && drop < 1) sphere(c, cx, dy + 50 + (drop - 0.2) * 300, 8, col);
        }
        tube(c, cx, y + 250, 110, 340, 0.72, a.sp >= st + 0.5 ? mixHex('#dbeafe', col, mix) : '#dbeafe', a.t, (v) => {
          if (mix > 0 && mix < 1) {
            c.fillStyle = rgba(col, 0.9 * (1 - mix));
            c.beginPath();
            c.ellipse(v.cx, v.top + 40 + mix * 100, 30 + mix * 40, 40 + mix * 80, 0, 0, 7);
            c.fill();
          }
        });
        label(c, `${lab[k]} (pH=${faNum(phs[k])})`.replace('(', '').replace(')', ''), cx, y + 630, 26, '#fff', 'center', 800);
        if (a.sp >= st + 1) label(c, d.names[k], cx, y + 675, 28, k === 0 || k === 1 ? '#fde68a' : '#fff', 'center', 800);
      });
      // نوار pH
      const bx = x + 80,
        bw = 860,
        by = y + 745;
      for (let i = 0; i < 140; i++) {
        c.fillStyle = ramp(d.stops, (i / 140) * 14);
        c.fillRect(bx + (i / 140) * bw, by, bw / 140 + 1, 34);
      }
      c.strokeStyle = '#fff';
      c.lineWidth = 2;
      c.strokeRect(bx, by, bw, 34);
      for (let p = 0; p <= 14; p += 2) label(c, fa(p), bx + (p / 14) * bw, by + 56, 20, '#cbd5e1', 'center', 700);
      const ra = E.out(seg(a.sp, 4, 4.6));
      d.ranges.forEach(([r0, r1]) => {
        c.save();
        c.globalAlpha *= ra;
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 5;
        c.strokeRect(bx + (r0 / 14) * bw, by - 8, ((r1 - r0) / 14) * bw, 50);
        label(c, `${faNum(r0, 1)} تا ${faNum(r1, 1)}`, bx + ((r0 + r1) / 28) * bw, by - 30, 24, '#fbbf24', 'center', 800);
        c.restore();
      });
      [1, 7, 13].forEach((p) => {
        sphere(c, bx + (p / 14) * bw, by + 17, 9, '#fff');
      });
    },
  };
}
const rep = (r: string) => r;
const phph = indScene({
  title: 'فنل‌فتالئین',
  bullets: [
    'فنل‌فتالئین در محیط اسیدی و خنثی بی‌رنگ است و در محیط بازی ارغوانی‌صورتی می‌شود. گستردهٔ تغییر رنگ آن تقریباً از pH برابر ۸٫۲ تا ۱۰ است.',
    'چند قطره در محلول اسیدی (pH=1) می‌چکانیم: بی‌رنگ می‌ماند.',
    'در آب خالص (pH=7): همچنان بی‌رنگ است؛ پس نمی‌تواند اسید را از ماده خنثی جدا کند.',
    'در محلول بازی (pH=13): رنگ ارغوانی‌صورتی ظاهر می‌شود.',
    'گستردهٔ تغییر رنگ (کادر زرد) فقط در ناحیهٔ بازی است؛ بنابراین این شناساگر برای تشخیص محلول‌های بازی مناسب است.',
  ],
  stops: [[0, '#e8f4fa'], [8.2, '#e8f4fa'], [10, '#d6249f'], [14, '#c2127f']],
  ranges: [[8.2, 10]],
  names: ['بی‌رنگ', 'بی‌رنگ', 'ارغوانی‌صورتی'],
});
const mo = indScene({
  title: 'متیل اورانژ',
  bullets: [
    'متیل اورانژ در pH کمتر از ۳٫۱ قرمز و در pH بیشتر از ۴٫۴ زرد است. گستردهٔ تغییر رنگ آن حدود ۳٫۱ تا ۴٫۴ است و در میانهٔ آن نارنجی دیده می‌شود.',
    'در اسید قوی (pH=1): رنگ قرمز.',
    'در آب خالص (pH=7): رنگ زرد.',
    'در محلول بازی (pH=13): همچنان زرد؛ پس متیل اورانژ بین خنثی و باز تفاوتی نشان نمی‌دهد.',
    'گستردهٔ تغییر رنگ در ناحیهٔ اسیدی است؛ بنابراین برای تشخیص اسیدهای نسبتاً قوی مناسب است.',
  ],
  stops: [[0, '#e11d2a'], [3.1, '#e11d2a'], [3.75, '#f28c28'], [4.4, '#f5c518'], [14, '#f5c518']],
  ranges: [[3.1, 4.4]],
  names: ['قرمز', 'زرد', 'زرد'],
});
const tb = indScene({
  title: 'تیمول بلو',
  bullets: [
    'تیمول بلو دو گستردهٔ تغییر رنگ دارد: از ۱٫۲ تا ۲٫۸ (قرمز ← زرد) و از ۸٫۰ تا ۹٫۶ (زرد ← آبی). در میانهٔ این دو (pH بین ۲٫۸ و ۸) زرد است.',
    'در اسید قوی (pH=1): قرمز.',
    'در آب خالص (pH=7): زرد.',
    'در باز قوی (pH=13): آبی.',
    'دو کادر زرد دو ناحیهٔ تغییر رنگ را نشان می‌دهند؛ این شناساگر هم برای ناحیهٔ اسیدی و هم برای ناحیهٔ بازی به کار می‌رود.',
  ],
  stops: [[0, '#e11d2a'], [1.2, '#e11d2a'], [2.8, '#f5d020'], [8, '#f5d020'], [9.6, '#2548c9'], [14, '#2548c9']],
  ranges: [[1.2, 2.8], [8, 9.6]],
  names: ['قرمز', 'زرد', 'آبی'],
});
const btb = indScene({
  title: 'برموتیمول بلو',
  bullets: [
    'برموتیمول بلو در pH کمتر از ۶٫۰ زرد و در pH بیشتر از ۷٫۶ آبی است. گستردهٔ تغییر رنگ آن حدود ۶٫۰ تا ۷٫۶ است و در محیط خنثی سبز دیده می‌شود.',
    'در اسید (pH=1): زرد.',
    'در آب خالص (pH=7): سبز، یعنی رنگی بین زرد و آبی.',
    'در باز (pH=13): آبی.',
    'چون گستردهٔ تغییر رنگ این شناساگر دور و بر pH برابر ۷ است، برای تشخیص خنثی بودن محلول ایده‌آل است.',
  ],
  stops: [[0, '#f5d020'], [6, '#f5d020'], [6.8, '#4fbf4f'], [7.6, '#2a5bd7'], [14, '#2a5bd7']],
  ranges: [[6, 7.6]],
  names: ['زرد', 'سبز', 'آبی'],
});
const pr = indScene({
  title: 'فنل قرمز',
  bullets: [
    'فنل قرمز در pH کمتر از ۶٫۸ زرد و در pH بیشتر از ۸٫۴ قرمز است. گستردهٔ تغییر رنگ آن حدود ۶٫۸ تا ۸٫۴ است و در میانه نارنجی می‌شود.',
    'در اسید (pH=1): زرد.',
    'در آب خالص (pH=7): زرد مایل به نارنجی، چون pH=7 در ابتدای گستره قرار دارد.',
    'در باز (pH=13): قرمز.',
    'این شناساگر برای مرز خنثی تا کمی بازی و بررسی pH خون و آب استخر کاربرد دارد.',
  ],
  stops: [[0, '#f5d020'], [6.8, '#f5d020'], [7.6, '#f28c28'], [8.4, '#e11d48'], [14, '#e11d48']],
  ranges: [[6.8, 8.4]],
  names: ['زرد', 'زرد مایل به نارنجی', 'قرمز'],
});
void rep;

const inds: [string, number, number, string][] = [['فنل‌فتالئین', 8.2, 10, '#d6249f'], ['متیل اورانژ', 3.1, 4.4, '#f28c28'], ['تیمول بلو (۱)', 1.2, 2.8, '#e11d2a'], ['تیمول بلو (۲)', 8, 9.6, '#2548c9'], ['برموتیمول بلو', 6, 7.6, '#2a8f6a'], ['فنل قرمز', 6.8, 8.4, '#e11d48']];
const combo: SceneDef = {
  title: 'مقایسهٔ گسترهٔ شناساگرها',
  layout: 'full',
  bullets: [
    'هر شناساگر در گستردهٔ pH مخصوص خود تغییر رنگ می‌دهد. نوار رنگی را روی مقیاس pH مقایسه می‌کنیم.',
    'با به‌کار بردن چند شناساگر می‌توان pH را محدود کرد. نمونه‌ای مجهول داریم: متیل اورانژ زرد است، پس pH بیشتر از ۴٫۴ است.',
    'برموتیمول بلو زرد است، پس pH کمتر از ۶٫۰ است. فنل قرمز هم زرد است، یعنی pH کمتر از ۶٫۸ است.',
    'نتیجه: pH نمونه بین ۴٫۴ و ۶٫۰ است. با شناساگرهای بیشتر، بازه باریک‌تر می‌شود، اما عدد دقیق به‌دست نمی‌آید.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const bx = x + 60,
      bw = 1450;
    const X = (p: number) => bx + (p / 14) * bw;
    const ap = E.out(seg(a.t, 0.3, 1));
    inds.forEach(([nm, r0, r1, col], i) => {
      const yy = y + 30 + i * 80;
      c.save();
      c.globalAlpha *= ap;
      rr(c, bx, yy, bw, 44, 10);
      c.fillStyle = 'rgba(255,255,255,0.06)';
      c.fill();
      rr(c, X(r0), yy, X(r1) - X(r0), 44, 10);
      c.fillStyle = col;
      c.fill();
      label(c, nm, bx + bw + 20, yy + 22, 26, '#fff', 'left', 700);
      label(c, `${faNum(r0, 1)}–${faNum(r1, 1)}`, (X(r0) + X(r1)) / 2, yy + 22, 22, '#fff', 'center', 800);
      c.restore();
    });
    for (let p = 0; p <= 14; p++) label(c, fa(p), X(p), y + 520, 24, '#cbd5e1', 'center', 700);
    c.fillStyle = 'rgba(255,255,255,0.4)';
    c.fillRect(bx, y + 495, bw, 3);
    const reg = E.out(seg(a.sp, 3, 3.7));
    const lo = a.sp >= 1 ? 4.4 : 0,
      hi = a.sp >= 2 ? 6 : 14;
    c.save();
    c.fillStyle = rgba('#34d399', 0.25 + 0.0);
    c.globalAlpha = a.sp >= 1 ? 1 : 0;
    c.fillRect(X(lo), y + 10, X(hi) - X(lo), 500);
    c.strokeStyle = '#34d399';
    c.lineWidth = 3;
    c.strokeRect(X(lo), y + 10, X(hi) - X(lo), 500);
    c.restore();
    if (a.sp >= 3) label(c, `pH نمونه: بین ${faNum(4.4, 1)} و ${faNum(6, 1)}`.replace('pH', '$pH$'), (X(4.4) + X(6)) / 2, y + 590, 36, '#34d399', 'center', 800);
    void reg;
  },
};

const meter: SceneDef = {
  title: 'شناساگر یا pH‌سنج؟',
  bullets: [
    'شناساگرها نوع محلول (اسیدی، خنثی یا بازی) یا بازهٔ تقریبی pH را با رنگ نشان می‌دهند؛ ارزان و سریع‌اند، ولی عدد دقیق نمی‌دهند.',
    'pH‌سنج (pH متر) دستگاهی الکترونیکی با الکترود شیشه‌ای است که pH را به‌صورت عددی و دقیق (مثلاً ۴٫۸۵) نشان می‌دهد. باید پیش از استفاده با محلول‌های استاندارد کالیبره شود.',
    'جمع‌بندی: برای تشخیص سریع اسیدی یا بازی بودن، شناساگر کافی است؛ برای اندازه‌گیری دقیق pH، از pH‌سنج استفاده می‌کنیم.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    // سمت شناساگر
    label(c, 'شناساگر عمومی', x + 770, y + 80, 32, AC10, 'center', 800);
    for (let i = 0; i < 100; i++) {
      c.fillStyle = ramp(UNI, (i / 100) * 14);
      c.fillRect(x + 570 + (i / 100) * 400, y + 130, 5, 70);
    }
    const q = E.out(seg(a.sp, 1, 1.6));
    c.save();
    c.globalAlpha *= q;
    c.strokeStyle = '#fff';
    c.lineWidth = 5;
    c.strokeRect(x + 570 + (4 / 14) * 400, y + 120, (2 / 14) * 400 * 1.0 + 0, 90);
    label(c, 'حدود pH ۴ تا ۶', x + 770, y + 250, 30, '#fff', 'center', 800);
    c.restore();
    // pH متر
    label(c, 'pH‌سنج', x + 270, y + 80, 32, '#38bdf8', 'center', 800);
    rr(c, x + 100, y + 130, 340, 220, 24);
    c.fillStyle = '#1e293b';
    c.fill();
    c.strokeStyle = '#475569';
    c.lineWidth = 4;
    c.stroke();
    rr(c, x + 130, y + 160, 280, 110, 12);
    c.fillStyle = '#86efac';
    c.fill();
    const rd = a.sp < 1 ? 7 : lerp(7, 4.85, E.io(seg(a.sp, 1, 2)));
    label(c, `$pH = ${rd.toFixed(2)}$`, x + 270, y + 215, 54, '#052e16', 'center', 800);
    c.strokeStyle = '#94a3b8';
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(x + 270, y + 350);
    c.lineTo(x + 270, y + 520);
    c.stroke();
    beaker(c, x + 160, y + 440, 220, 260, 0.7, mixHex('#dbeafe', ramp(UNI, 4.85), 0.9), a.t, { alpha: 0.7 });
    c.fillStyle = '#e2e8f0';
    rr(c, x + 254, y + 500, 32, 130, 12);
    c.fill();
    label(c, 'عدد دقیق', x + 270, y + 750, 30, '#fff', 'center', 800);
    label(c, 'بازهٔ تقریبی', x + 770, y + 750, 30, '#fff', 'center', 800);
  },
};

export const ch09: ChapterDef = {
  num: 9,
  name: 'اسیدها، بازها و مواد خنثی',
  short: 'اسید، باز، خنثی',
  accent: AC9,
  bg: ['#2a0a12', '#470f1e'],
  goals: ['اسید، باز و ماده خنثی را تعریف کنیم.', 'ویژگی‌های اسیدها و بازها را مقایسه کنیم.', 'مقیاس pH را بشناسیم.', 'جایگاه مواد روزمره را روی مقیاس ببینیم.'],
  emblem: emblems.ph,
  scenes: [def9, props, phScale],
};
export const ch10: ChapterDef = {
  num: 10,
  name: 'شناساگرها',
  short: 'شناساگرها',
  accent: AC10,
  bg: ['#241f05', '#3d3408'],
  goals: ['شناساگر و انواع آن را بشناسیم.', 'تغییر رنگ هر شناساگر را در محیط‌های مختلف ببینیم.', 'گستردهٔ pH هر شناساگر را مقایسه کنیم.', 'شناساگر را با pH‌سنج مقایسه کنیم.'],
  emblem: emblems.tubes,
  scenes: [indIntro, phph, mo, tb, btb, pr, combo, meter],
};
void glass;
void arrow;
void dots;
void N;

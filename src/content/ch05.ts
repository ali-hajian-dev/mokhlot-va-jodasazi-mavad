import { ChapterDef, SceneDef } from '../engine/scene';
import { Ctx, E, seg, clamp, lerp, hash, wander, label, rr, glass, sphere, rgba, arrow, pill, faNum, fa } from '../engine/core';
import { beaker, thermometer, dots, bubblesUp, box3, burner, spark, lens, Vessel } from '../engine/gfx';
import { COL, emblems, DF, EX, N, T, card } from './kit';
import { mol } from './mols';
import { drawTable } from './table';

const AC5 = '#fbbf24';
const AC6 = '#34d399';
const SOL = '#fde68a';

/** بشر محلول: n ذرهٔ حل‌شده، heap ذرهٔ ته‌نشین */
function solBeaker(c: Ctx, x: number, y: number, w: number, h: number, dis: number, heap: number, t: number, opts: { speed?: number; col?: string; level?: number; shake?: number } = {}) {
  return beaker(c, x, y, w, h, opts.level ?? 0.72, '#38bdf8', t, {
    alpha: 0.5,
    draw: (v: Vessel) => {
      dots(c, v.ix, v.top, v.iw, v.bottom - v.top - 10, Math.round(dis), t, [opts.col ?? SOL], 8, { amp: 16 + (opts.shake ?? 0), speed: opts.speed ?? 1, seed: 1 });
      for (let i = 0; i < heap; i++) sphere(c, v.ix + 16 + ((i * 23) % (v.iw - 32)), v.bottom - 12 - Math.floor((i * 23) / (v.iw - 32)) * 17, 9, opts.col ?? SOL);
    },
  });
}
const bar = (c: Ctx, x: number, y: number, w: number, v: number, limit: number, max: number, col = AC5) => {
  rr(c, x, y, w, 26, 13);
  c.fillStyle = 'rgba(255,255,255,0.1)';
  c.fill();
  rr(c, x + w - (w * clamp(v / max)), y, Math.max(26, w * clamp(v / max)), 26, 13);
  c.fillStyle = col;
  c.fill();
  const lx = x + w - (w * limit) / max;
  c.fillStyle = '#fff';
  c.fillRect(lx - 2, y - 12, 4, 50);
  label(c, 'حد انحلال‌پذیری', lx, y + 62, 22, '#fff', 'center', 700);
};

// ================= فصل ۵ =================
const def5: SceneDef = {
  title: 'انحلال‌پذیری چیست؟',
  bullets: [
    DF('انحلال‌پذیری: بیشترین جرم از یک ماده (حل‌شونده) که در ۱۰۰ گرم حلال، در دمای معین حل می‌شود و محلول سیرشده می‌دهد. یکای آن «گرم در ۱۰۰ گرم حلال» است.'),
    EX('نمک خوراکی را کم‌کم به ۱۰۰ گرم آب با دمای ۲۰°C می‌افزاییم و جرم نمک حل‌شده را می‌سنجیم.'),
    'تا حدود ۳۶ گرم، همهٔ نمک حل می‌شود. با افزودن بیشتر، نمک اضافه حل نمی‌شود و ته‌نشین می‌شود؛ پس انحلال‌پذیری نمک خوراکی در ۲۰°C حدود ۳۶ گرم در ۱۰۰ گرم آب است.',
    N('انحلال‌پذیری یک ماده در حلال و دمای معین مقداری ثابت است و ویژگی شناسایی آن به شمار می‌آید.'),
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const m = a.sp < 1 ? 0 : a.sp < 2 ? 36 * E.io(seg(a.sp, 1, 2)) * 0.9 : 36 * 0.9 + (E.io(seg(a.sp, 2, 3)) * 70);
    const mass = a.sp < 2 ? m : a.sp < 3 ? 32.4 + (E.io(seg(a.sp, 2, 3))) * 47.6 : 80;
    void mass;
    const added = a.sp < 1 ? 0 : a.sp < 2 ? 36 * E.io(seg(a.sp, 1, 2)) : a.sp < 3 ? 36 + 24 * E.io(seg(a.sp, 2, 3)) : 60;
    const dis = Math.min(added, 36);
    const heap = Math.max(0, added - 36);
    const bx = x + 280;
    // قاشق
    if (a.sp >= 1 && a.sp < 3) {
      const p = (a.sp * 3) % 1;
      const sx = bx + 200 + 90 * (1 - p),
        sy = y + 20 + 60 * Math.sin(p * Math.PI);
      c.fillStyle = '#e2e8f0';
      c.fillRect(sx, sy, 140, 10);
      for (let i = 0; i < 5; i++) sphere(c, sx - 10 + i * 8, sy - 8 + (i % 2) * 4, 7, '#fff');
      if (p > 0.5) for (let i = 0; i < 4; i++) sphere(c, bx + 200 - (p - 0.5) * 40 + i * 6, sy + 20 + (p - 0.5) * 220 + i * 7, 6, '#fff', 1 - (p - 0.5) * 1.6);
    }
    solBeaker(c, bx, y + 110, 400, 440, dis / 36 * 18, Math.round(heap / 24 * 14), a.t, { col: '#ffffff' });
    label(c, '۱۰۰ گرم آب · ۲۰°C', bx + 200, y + 590, 28, '#7dd3fc', 'center', 800);
    // ترازو
    rr(c, bx + 20, y + 640, 360, 130, 22);
    c.fillStyle = '#0f172a';
    c.fill();
    c.strokeStyle = AC5;
    c.lineWidth = 3;
    c.stroke();
    label(c, 'جرم نمک افزوده', bx + 200, y + 668, 22, '#94a3b8', 'center', 600);
    label(c, `$${Math.round(added)} g$`, bx + 200, y + 725, 56, AC5, 'center', 800);
    if (a.sp >= 1.9 && a.sp < 3) label(c, 'سیرشده: حد ۳۶ گرم', bx - 160, y + 330, 28, '#34d399', 'center', 800);
    if (a.sp >= 2.4) label(c, 'نمک اضافه ته‌نشین شد', bx - 160, y + 470, 26, '#fb7185', 'center', 800);
  },
};

const factors: SceneDef = {
  title: 'عوامل مؤثر بر انحلال‌پذیری',
  bullets: [
    'انحلال‌پذیری به سه عامل بستگی دارد: نوع حل‌شونده و حلال، دما و (برای گازها) فشار.',
    'نوع ماده‌ها: نمک و شکر در آب خوب حل می‌شوند ولی در روغن نه؛ هر حلالی همهٔ مواد را حل نمی‌کند و هر ماده انحلال‌پذیری ویژهٔ خود را دارد.',
    'هم‌زدن، پودر کردن و خرد کردن حل‌شونده فقط سرعت انحلال را زیاد می‌کند؛ مقدار بیشینهٔ ماده‌ای که می‌تواند حل شود (انحلال‌پذیری) را تغییر نمی‌دهد.',
    'دما بر انحلال‌پذیری جامدها و گازها اثر می‌گذارد، اما فشار تقریباً فقط بر انحلال‌پذیری گازها اثر دارد. در بخش‌های بعد هر کدام را می‌بینیم.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const show = a.sp >= 1 ? 1 : 0;
    [0, 1].forEach((k) => {
      const bx = x + 90 + k * 460;
      c.save();
      c.globalAlpha *= E.out(seg(a.t, 0.3, 1)) * (a.sp >= 3 ? 0.25 : 1);
      beaker(c, bx, y + 60, 340, 340, 0.7, k ? '#fbbf24' : '#38bdf8', a.t, {
        alpha: k ? 0.7 : 0.5,
        draw: (v) => {
          if (k === 0) dots(c, v.ix, v.top, v.iw, v.bottom - v.top, 18, a.t, ['#f9a8d4'], 8, { amp: 16 * show + 4 });
          else for (let i = 0; i < 12; i++) sphere(c, v.ix + 20 + ((i * 29) % (v.iw - 40)), v.bottom - 14 - (i % 3) * 16, 9, '#f9a8d4');
        },
      });
      label(c, k ? 'شکر در روغن: حل نمی‌شود' : 'شکر در آب: حل می‌شود', bx + 170, y + 440, 28, k ? '#fb7185' : '#34d399', 'center', 800);
      c.restore();
    });
    // سرعت انحلال
    const p2 = E.out(seg(a.sp, 2, 2.5)) * (1 - seg(a.sp, 3, 3.4));
    c.save();
    c.globalAlpha *= p2;
    card(c, x + 50, y + 500, 910, 300, 'همزدن و پودر کردن', AC5, 1, 30);
    label(c, 'سرعت انحلال بیشتر می‌شود ✔', x + 505, y + 620, 32, '#34d399', 'center', 800);
    label(c, 'انحلال‌پذیری تغییر نمی‌کند ✘', x + 505, y + 690, 32, '#fb7185', 'center', 800);
    c.restore();
    const p3 = E.out(seg(a.sp, 3, 3.5));
    c.save();
    c.globalAlpha *= p3;
    ['نوع حل‌شونده و حلال', 'دما', 'فشار (فقط گازها)'].forEach((t, i) => {
      card(c, x + 60 + (2 - i) * 320, y + 130, 290, 500, '', [COL.cl, '#fb923c', '#38bdf8'][i], 1, 26);
      label(c, t, x + 205 + (2 - i) * 320, y + 160, 28, [COL.cl, '#fb923c', '#38bdf8'][i], 'center', 800);
      const cx = x + 205 + (2 - i) * 320;
      if (i === 0) {
        sphere(c, cx - 50, y + 340, 40, '#f9a8d4');
        sphere(c, cx + 50, y + 340, 40, '#fde68a');
        label(c, 'مثل حل می‌کند', cx, y + 450, 26, '#fff', 'center', 700);
      } else if (i === 1) {
        thermometer(c, cx, y + 240, 220, 0.5 + 0.4 * Math.sin(a.t * 2), '', '#ef4444');
      } else {
        for (let k = 0; k < 8; k++) mol.co2(c, cx + wander(k, a.t, 4).x * 60, y + 330 + wander(k, a.t, 4).y * 90, k, 0.8);
      }
    });
    c.restore();
  },
};

const solidT: SceneDef = {
  title: 'تأثیر دما بر انحلال‌پذیری جامدات',
  bullets: [
    'برای بیشتر جامدها، با افزایش دما انحلال‌پذیری بیشتر می‌شود. انحلال‌پذیری پتاسیم نیترات ($KNO_{3}$) در ۲۰°C حدود ۳۲ و در ۶۰°C حدود ۱۱۰ گرم در ۱۰۰ گرم آب است.',
    'در بشر، ۱۰۰ گرم آب و مقداری $KNO_{3}$ داریم که در ۲۰°C همه‌اش حل نمی‌شود و بخشی در کف می‌ماند.',
    'اگر محلول را گرم کنیم، ذره‌ها تندتر حرکت می‌کنند و رسوب کف بشر کم‌کم حل می‌شود؛ یعنی در دمای بالاتر ماده بیشتری در همان ۱۰۰ گرم آب حل می‌شود.',
    'چنین مواد انحلال گرماگیر دارند: هنگام حل شدن گرما می‌گیرند؛ پس گرم کردن حل شدن را آسان‌تر می‌کند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const heat = E.io(seg(a.sp, 2, 3.6));
    const T = lerp(20, 60, heat);
    const S = lerp(32, 110, heat);
    const total = 60;
    const dis = Math.min(total, S);
    const heap = total - dis;
    const bx = x + 90;
    solBeaker(c, bx, y + 120, 380, 430, dis / 32 * 8, Math.round(heap / 4), a.t, { speed: 1 + heat * 2.2, col: '#fcd34d' });
    burner(c, bx + 190, y + 640, a.t, a.sp >= 2 && a.sp < 3.7, 34);
    thermometer(c, bx + 460, y + 200, 250, (T - 10) / 60, `${faNum(T, 0)}°C`, T > 40 ? '#ef4444' : '#38bdf8');
    label(c, '۱۰۰ گرم آب · ۶۰ گرم $KNO_{3}$ افزوده', bx + 190, y + 585, 24, '#cbd5e1', 'center', 600);
    // ستون‌ها
    const gx = x + 640;
    [['۲۰°C', 32], ['۶۰°C', 110]].forEach(([nm, v], i) => {
      const hgt = ((v as number) / 110) * 380 * E.out(seg(a.sp, 1 + i * 1.6, 1.6 + i * 1.6));
      rr(c, gx + i * 150, y + 600 - hgt, 100, hgt, 10);
      c.fillStyle = i ? '#ef4444' : '#38bdf8';
      c.fill();
      if (hgt > 5) label(c, `${fa(v as number)} g`, gx + i * 150 + 50, y + 570 - hgt, 28, '#fff', 'center', 800);
      label(c, nm as string, gx + i * 150 + 50, y + 640, 28, '#cbd5e1', 'center', 700);
    });
    label(c, 'انحلال‌پذیری ($g/100g$ آب)', gx + 100, y + 150, 26, AC5, 'center', 800);
  },
};

const curveMini = (c: Ctx, x: number, y: number, w: number, h: number, f: (u: number) => number, col: string, p: number) => {
  c.strokeStyle = 'rgba(255,255,255,0.6)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x + w, y);
  c.lineTo(x + w, y + h);
  c.lineTo(x, y + h);
  c.stroke();
  c.beginPath();
  for (let i = 0; i <= 50 * p; i++) {
    const u = i / 50;
    const px = x + w - u * w * 0.95,
      py = y + h - f(u) * h * 0.9 - 6;
    if (i) c.lineTo(px, py);
    else c.moveTo(px, py);
  }
  c.strokeStyle = col;
  c.lineWidth = 6;
  c.stroke();
};
const endoExo: SceneDef = {
  title: 'انحلال گرماگیر، گرماده و تغییر ناچیز',
  layout: 'full',
  bullets: [
    'مواد را از نظر اثر دما بر انحلال‌پذیری به سه گروه تقسیم می‌کنیم. محور افقی دما و محور عمودی انحلال‌پذیری است.',
    'انحلال گرماگیر (بیشتر جامدها): با افزایش دما انحلال‌پذیری بیشتر می‌شود؛ مانند $KNO_{3}$ و $NH_{4}Cl$. هنگام حل شدن آمونیوم نیترات دمای آب کم می‌شود (کیسهٔ سرد).',
    'انحلال گرماده (شمار کمی از جامدها): با افزایش دما انحلال‌پذیری کم می‌شود؛ مانند $Ce_{2}(SO_{4})_{3}$ ، $Li_{2}CO_{3}$ و $Ca(OH)_{2}$.',
    'تغییر ناچیز: انحلال‌پذیری برخی مواد مانند نمک خوراکی ($NaCl$) با دما تقریباً ثابت می‌ماند: حدود ۳۶ گرم در ۲۰°C و حدود ۳۸ گرم در ۸۰°C.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const defs: [string, string, (u: number) => number, string, string][] = [
      ['انحلال گرماگیر', '#ef4444', (u) => 0.08 + Math.pow(u, 1.8) * 0.9, '$KNO_{3}$ ، $NH_{4}Cl$', 'دما ↑ ⇒ انحلال‌پذیری ↑'],
      ['انحلال گرماده', '#38bdf8', (u) => 0.95 - Math.pow(u, 1.3) * 0.8, '$Ce_{2}(SO_{4})_{3}$ ، $Ca(OH)_{2}$', 'دما ↑ ⇒ انحلال‌پذیری ↓'],
      ['تغییر ناچیز', '#a3e635', (u) => 0.5 + u * 0.07, '$NaCl$', 'دما ↑ ⇒ تقریباً ثابت'],
    ];
    defs.forEach(([nm, col, f, ex, rule], i) => {
      const cx = x + 1820 - 300 - i * 600;
      const act = a.sp >= i + 1 && a.sp < i + 2;
      const ap = E.out(seg(a.sp, i + 1, i + 1.4));
      c.save();
      c.globalAlpha *= ap * (act || a.sp >= 4 ? 1 : 0.5);
      card(c, cx - 280, y + 30, 560, 660, nm, col, 1, 32);
      curveMini(c, cx - 200, y + 150, 400, 320, f, col, E.io(seg(a.sp, i + 1.1, i + 2)));
      label(c, 'دما →', cx - 200, y + 500, 22, '#cbd5e1', 'left');
      label(c, 'انحلال‌پذیری', cx + 200, y + 130, 22, '#cbd5e1', 'right');
      label(c, ex, cx, y + 560, 30, '#fff', 'center', 800);
      label(c, rule, cx, y + 630, 26, col, 'center', 700);
      c.restore();
    });
  },
};

const gasT: SceneDef = {
  title: 'تأثیر دما بر انحلال‌پذیری گازها',
  bullets: [
    'برخلاف بیشتر جامدها، انحلال‌پذیری گازها در مایع‌ها با افزایش دما کم می‌شود.',
    'آب سرد را با گاز حل‌شده (مثلاً $CO_{2}$ یا $O_{2}$) در نظر بگیرید. مولکول‌های گاز به‌خوبی درون آب مانده‌اند.',
    'هنگام گرم شدن آب، مولکول‌های گاز انرژی بیشتری می‌گیرند، سریع‌تر حرکت می‌کنند و از مایع فرار می‌کنند؛ گاز حل‌شده کم می‌شود و حباب‌هایی پیش از جوشیدن دیده می‌شود.',
    'نمونه‌ها: نوشابهٔ گرم زودتر گاز خود را از دست می‌دهد؛ و ماهی‌ها در آب گرم دریاچه‌ها، به دلیل کمبود اکسیژن حل‌شده، دچار مشکل می‌شوند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const heat = E.io(seg(a.sp, 2, 3.4));
    [0, 1].forEach((k) => {
      const bx = x + 80 + k * 470;
      const hot = k === 1 ? heat : 0;
      const n = Math.round(lerp(16, 5, hot));
      beaker(c, bx, y + 90, 330, 400, 0.75, hot > 0.5 ? '#7dd3fc' : '#38bdf8', a.t, {
        alpha: 0.45,
        draw: (v) => {
          for (let i = 0; i < n; i++) {
            const w = wander(i, a.t * (1 + hot * 2), 3);
            mol.co2(c, v.ix + 30 + hash(i * 3) * (v.iw - 60) + w.x * 14, v.top + 40 + hash(i * 7) * (v.bottom - v.top - 80) + w.y * 14, w.x * 3, 0.8);
          }
          if (k === 1 && hot > 0.1) bubblesUp(c, v.ix, v.top, v.iw, v.bottom - v.top, Math.round(18 * hot), a.t, 2.5, 7, 0.85);
        },
      });
      if (k === 1 && hot > 0.05) {
        for (let i = 0; i < 6; i++) {
          const p = (a.t * 0.6 + i / 6) % 1;
          mol.co2(c, bx + 60 + i * 42, y + 90 + 0.2 * 400 - p * 150, i + p * 4, 0.7, hot * (1 - p));
        }
        burner(c, bx + 165, y + 590, a.t, true, 30);
      }
      thermometer(c, bx + 290, y + 130, 200, k === 0 ? 0.15 : lerp(0.15, 0.75, hot), k === 0 ? '۵°C' : `${faNum(lerp(5, 60, hot), 0)}°C`, k ? '#ef4444' : '#38bdf8');
      label(c, k === 0 ? 'آب سرد · گاز بیشتر حل شده' : 'آب گرم · گاز کمتر', bx + 165, y + 540, 26, k ? '#fb923c' : '#38bdf8', 'center', 800);
    });
    label(c, 'دما ↑  ⇒  انحلال‌پذیری گاز ↓', x + 505, y + 790, 36, AC5, 'center', 800);
  },
};

const gasP: SceneDef = {
  title: 'تأثیر فشار؛ آب گازدار',
  bullets: [
    'انحلال‌پذیری گازها با افزایش فشار بیشتر می‌شود: هرچه فشار گاز روی مایع بیشتر باشد، گاز بیشتری در آن حل می‌شود.',
    'در کارخانه گاز $CO_{2}$ را زیر فشار زیاد در نوشابه حل می‌کنند و در بطری را می‌بندند؛ فشار درون بطری بیشتر از فشار هواست.',
    'هنگام باز کردن در بطری، فشار ناگهان به فشار هوا کاهش می‌یابد، انحلال‌پذیری $CO_{2}$ کم می‌شود و گاز اضافی به‌صورت حباب از محلول خارج می‌شود (فس‌فس کردن).',
    'اثر دما و فشار با هم: نوشابهٔ گرم‌تر هنگام باز شدن، گاز بیشتری آزاد می‌کند و شدیدتر کف می‌کند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const open = E.out(seg(a.sp, 2.3, 2.9));
    const rel = E.io(seg(a.sp, 2.5, 3.9));
    const pr = lerp(4, 1, rel);
    const cx = x + 330;
    // بطری
    const top = y + 70,
      bot = y + 790;
    const path = () => {
      c.beginPath();
      c.moveTo(cx - 40, top);
      c.lineTo(cx - 40, top + 150);
      c.bezierCurveTo(cx - 40, top + 220, cx - 110, top + 230, cx - 110, top + 330);
      c.lineTo(cx - 110, bot - 30);
      c.quadraticCurveTo(cx - 110, bot, cx - 80, bot);
      c.lineTo(cx + 80, bot);
      c.quadraticCurveTo(cx + 110, bot, cx + 110, bot - 30);
      c.lineTo(cx + 110, top + 330);
      c.bezierCurveTo(cx + 110, top + 230, cx + 40, top + 220, cx + 40, top + 150);
      c.lineTo(cx + 40, top);
    };
    c.save();
    path();
    c.fillStyle = 'rgba(255,255,255,0.05)';
    c.fill();
    c.clip();
    c.fillStyle = 'rgba(180,83,9,0.7)';
    c.fillRect(cx - 120, top + 270, 240, 560);
    const n = Math.round(lerp(26, 8, rel));
    for (let i = 0; i < n; i++) {
      const w = wander(i, a.t * 1.2, 5);
      mol.co2(c, cx - 70 + hash(i * 3) * 140 + w.x * 8, top + 320 + hash(i * 7) * 400 + w.y * 10, w.x * 3, 0.55);
    }
    if (rel > 0 && rel < 1) bubblesUp(c, cx - 100, top + 270, 200, 520, 30, a.t, 4, 8, 0.8);
    // گاز بالای مایع
    const gn = Math.round(lerp(6, 3, rel));
    for (let i = 0; i < gn; i++) mol.co2(c, cx - 20 + wander(i, a.t * 2, 8).x * 22, top + 210 + wander(i, a.t * 2, 8).y * 25, i, 0.5);
    c.restore();
    path();
    c.strokeStyle = 'rgba(190,225,255,0.6)';
    c.lineWidth = 5;
    c.stroke();
    // درپوش
    c.save();
    c.translate(cx, top - 12 - open * 140);
    c.rotate(open * 0.9);
    rr(c, -52, -16, 104, 32, 8);
    c.fillStyle = '#ef4444';
    c.fill();
    c.restore();
    if (open > 0 && rel < 0.9) for (let i = 0; i < 10; i++) {
      const p = (a.t * 1.5 + i / 10) % 1;
      mol.co2(c, cx + wander(i, a.t, 2).x * 30, top - 20 - p * 160, i, 0.6, 1 - p);
    }
    // فشارسنج
    const gx = x + 780,
      gy = y + 260;
    c.beginPath();
    c.arc(gx, gy, 110, 0, 7);
    c.fillStyle = '#0f172a';
    c.fill();
    c.strokeStyle = '#94a3b8';
    c.lineWidth = 6;
    c.stroke();
    for (let i = 0; i <= 8; i++) {
      const ang = Math.PI * (0.8 + (i / 8) * 1.4);
      c.strokeStyle = '#64748b';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(gx + Math.cos(ang) * 90, gy + Math.sin(ang) * 90);
      c.lineTo(gx + Math.cos(ang) * 104, gy + Math.sin(ang) * 104);
      c.stroke();
    }
    const ang = Math.PI * (0.8 + ((pr - 0.5) / 4) * 1.4);
    arrow(c, gx, gy, gx + Math.cos(ang) * 85, gy + Math.sin(ang) * 85, '#fb7185', 6, 14);
    label(c, 'فشار درون بطری', gx, gy + 150, 26, '#fff', 'center', 700);
    label(c, `$${pr.toFixed(1)} atm$`, gx, gy + 190, 34, AC5, 'center', 800);
    label(c, open > 0.1 ? 'در باز شد: فشار کم، گاز خارج می‌شود' : 'در بسته: فشار زیاد، گاز بیشتر حل شده', x + 640, y + 600, 28, '#fff', 'center', 800);
    if (a.sp >= 3.5) label(c, 'فشار ↓  ⇒  انحلال‌پذیری گاز ↓', x + 640, y + 680, 30, AC5, 'center', 800);
    void spark;
  },
};

const sum5: SceneDef = {
  title: 'جمع‌بندی عوامل مؤثر',
  layout: 'full',
  bullets: [
    'اثر دما و فشار بر انحلال‌پذیری انواع حل‌شونده‌ها را در یک جدول مرور می‌کنیم.',
    'جامدها: فشار تأثیری بر انحلال‌پذیری ندارد و دما بسته به نوع انحلال (گرماگیر، گرماده یا ناچیز) اثر متفاوتی دارد.',
    'گازها: با بالا رفتن دما انحلال‌پذیری کم و با بالا رفتن فشار زیاد می‌شود؛ به همین دلیل نوشابه را سرد و در بسته نگه می‌دارند.',
  ],
  draw: (c, a) =>
    drawTable(
      c,
      a,
      ['نوع حل‌شونده', 'با افزایش دما', 'با افزایش فشار'],
      [
        ['جامد با انحلال گرماگیر', 'انحلال‌پذیری بیشتر می‌شود', 'اثر چشمگیری ندارد'],
        ['جامد با انحلال گرماده', 'انحلال‌پذیری کمتر می‌شود', 'اثر چشمگیری ندارد'],
        ['جامد مانند $NaCl$', 'تغییر ناچیز', 'اثر چشمگیری ندارد'],
        ['گاز در مایع', 'انحلال‌پذیری کمتر می‌شود', 'انحلال‌پذیری بیشتر می‌شود'],
      ],
      [AC5, '#ef4444', '#38bdf8'],
      [520, 640, 640],
      110,
      32
    ),
};

export const ch05: ChapterDef = {
  num: 5,
  name: 'انحلال‌پذیری',
  short: 'انحلال‌پذیری',
  accent: AC5,
  bg: ['#241a05', '#3d2b08'],
  goals: ['انحلال‌پذیری را تعریف کنیم.', 'اثر دما بر جامدات و گازها را بررسی کنیم.', 'انحلال گرماگیر و گرماده را تشخیص دهیم.', 'اثر فشار را با آب گازدار ببینیم.'],
  emblem: emblems.dissolve,
  scenes: [def5, factors, solidT, endoExo, gasT, gasP, sum5],
};

// ================= فصل ۶ =================
const three6: SceneDef = {
  title: 'سیرنشده و سیرشده',
  bullets: [
    'در دمای ثابت، پتاسیم نیترات را کم‌کم به ۱۰۰ گرم آب ۲۰°C می‌افزاییم. انحلال‌پذیری آن ۳۲ گرم در ۱۰۰ گرم آب است. سه حالت پیش می‌آید.',
    'محلول سیرنشده: مقدار حل‌شونده کمتر از انحلال‌پذیری است (مثلاً ۱۶ گرم). همهٔ ماده حل می‌شود و محلول هنوز می‌تواند ماده بیشتری در خود حل کند.',
    'محلول سیرشده: مقدار حل‌شونده برابر انحلال‌پذیری است (۳۲ گرم). محلول دیگر توان حل کردن ماده اضافه را ندارد و ذره‌های حل‌شده و رسوب‌کرده در تعادلند.',
    'اگر باز هم ماده اضافه کنیم (مثلاً ۱۰ گرم)، فقط ۳۲ گرم حل می‌شود و ۱۰ گرم باقی‌مانده به‌صورت رسوب ته‌نشین می‌شود؛ محلول همچنان سیرشده است.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const added = a.sp < 1 ? 0 : a.sp < 2 ? 16 * E.io(seg(a.sp, 1, 1.7)) : a.sp < 3 ? 16 + 16 * E.io(seg(a.sp, 2, 2.7)) : 32 + 10 * E.io(seg(a.sp, 3, 3.7));
    const dis = Math.min(32, added),
      heap = Math.max(0, added - 32);
    const bx = x + 90;
    solBeaker(c, bx, y + 90, 380, 440, dis / 32 * 15, Math.round(heap * 1.6), a.t, { col: '#fcd34d' });
    const st = added < 31.9 ? 'سیرنشده' : added < 32.1 ? 'سیرشده' : 'سیرشده + رسوب';
    const col = added < 31.9 ? '#38bdf8' : '#34d399';
    label(c, a.sp < 1 ? '۱۰۰ گرم آب · ۲۰°C' : st, bx + 190, y + 585, 34, col, 'center', 800);
    bar(c, x + 560, y + 250, 400, added, 32, 50, '#fcd34d');
    label(c, `$${Math.round(added)} g$`, x + 760, y + 160, 56, '#fff', 'center', 800);
    label(c, 'جرم افزوده', x + 760, y + 210, 24, '#94a3b8', 'center', 600);
    if (heap > 0) label(c, `رسوب: ${fa(Math.round(heap))} گرم`, x + 760, y + 400, 32, '#fb7185', 'center', 800);
    else if (a.sp >= 1) label(c, added < 31.9 ? 'می‌تواند بیشتر حل کند' : 'حداکثر حل شده', x + 760, y + 400, 30, col, 'center', 800);
  },
};

const super6: SceneDef = {
  title: 'محلول فراسیرشده',
  bullets: [
    'محلول فراسیرشده: محلولی که در دمای معین، حل‌شونده‌ای بیشتر از انحلال‌پذیری خود دارد. چنین محلولی ناپایدار است.',
    'ساخت: ابتدا در ۶۰°C محلول سیرشده می‌سازیم. در این دما ۱۰۰ گرم آب تا ۱۱۰ گرم $KNO_{3}$ را حل می‌کند.',
    'سپس محلول را بدون تکان دادن و بدون وجود بلور، آهسته تا ۲۰°C سرد می‌کنیم. انحلال‌پذیری به ۳۲ گرم می‌رسد، اما ماده‌ای رسوب نمی‌کند؛ ۷۸ گرم اضافه حل‌شده می‌ماند و محلول فراسیرشده است.',
    'با افزودن یک بلور کوچک (هستهٔ بلور) یا ضربه زدن، ماده اضافه ناگهان به‌صورت بلور رسوب می‌کند و محلول به حالت سیرشده برمی‌گردد. گرم‌کن‌های دستی بر این اساس کار می‌کنند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cool = E.io(seg(a.sp, 2, 3.2));
    const seed = E.out(seg(a.sp, 3.3, 3.5));
    const crash = E.io(seg(a.sp, 3.5, 4.0));
    const Tm = lerp(60, 20, cool);
    const S = lerp(110, 32, cool);
    const have = a.sp < 1 ? 0 : a.sp < 2 ? 110 * E.io(seg(a.sp, 1, 2)) : 110;
    const dissolved = lerp(have, 32, crash);
    const heap = have - dissolved;
    const bx = x + 90;
    solBeaker(c, bx, y + 110, 380, 440, dissolved / 110 * 30, Math.round(heap / 6), a.t, { col: '#fcd34d', speed: lerp(2.2, 1, cool) });
    if (seed > 0) {
      const sy = lerp(y + 40, y + 200, seed);
      box3(c, bx + 190, sy, 10, 10, 10, a.t * 3, 0.5, '#fff');
      if (crash < 1 && crash > 0) for (let i = 0; i < 10; i++) spark(c, bx + 80 + hash(i) * 220, y + 230 + hash(i * 3) * 250, 10, 1 - crash, '#fff');
    }
    thermometer(c, bx + 470, y + 190, 260, (Tm - 10) / 60, `${faNum(Tm, 0)}°C`, Tm > 40 ? '#ef4444' : '#38bdf8');
    const status = a.sp < 2 ? 'سیرنشده یا سیرشده' : cool < 1 ? 'فراسیرشده (ناپایدار)' : crash < 1 ? 'فراسیرشده (ناپایدار)' : 'سیرشده + بلور';
    label(c, status, bx + 190, y + 610, 34, crash >= 1 ? '#34d399' : cool > 0.9 ? '#f472b6' : '#fbbf24', 'center', 800);
    bar(c, x + 580, y + 440, 400, dissolved, S, 120, '#fcd34d');
    label(c, `حل‌شده: ${fa(Math.round(dissolved))} گرم`, x + 780, y + 380, 28, '#fff', 'center', 800);
    if (a.sp >= 3.5) label(c, 'ماده‌ی اضافه ناگهان بلور می‌شود', x + 780, y + 610, 26, '#fb7185', 'center', 700);
  },
};

const cmp6: SceneDef = {
  title: 'مقایسهٔ سه نوع محلول',
  layout: 'full',
  bullets: [
    'سه محلول را در یک دمای ثابت کنار هم می‌گذاریم. فاصلهٔ مقدار حل‌شونده تا حد انحلال‌پذیری، نوع محلول را مشخص می‌کند.',
    'سیرنشده: مقدار حل‌شونده کمتر از انحلال‌پذیری؛ پایدار؛ می‌تواند ماده بیشتری حل کند. سیرشده: برابر انحلال‌پذیری؛ پایدار؛ ماده اضافه رسوب می‌کند.',
    'فراسیرشده: بیشتر از انحلال‌پذیری؛ ناپایدار؛ با افزودن بلور یا ضربه، مقدار اضافی رسوب می‌کند و محلول سیرشده می‌شود.',
    'دما نقش مهمی دارد: گرم کردن محلول سیرشدهٔ یک جامد گرماگیر آن را سیرنشده می‌کند، و سرد کردن آن بلور (رسوب) تشکیل می‌دهد یا به محلول فراسیرشده می‌رسد.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const names = ['سیرنشده', 'سیرشده', 'فراسیرشده'];
    const cols = ['#38bdf8', '#34d399', '#f472b6'];
    const amount = [16, 32, 50];
    const desc = ['کمتر از حد · پایدار', 'برابر حد · پایدار', 'بیشتر از حد · ناپایدار'];
    [0, 1, 2].forEach((k) => {
      const cx = x + 1820 - 300 - k * 600;
      const ap = E.out(seg(a.t, 0.3 + k * 0.2, 1 + k * 0.2));
      c.save();
      c.globalAlpha *= ap * (a.sp >= 1 && Math.min(2, Math.floor(a.sp) - 1) !== k && a.sp < 4 ? 0.5 : 1);
      solBeaker(c, cx - 150, y + 20, 300, 370, k === 0 ? 8 : k === 1 ? 15 : 22, k === 1 ? 2 : 0, a.t, { col: '#fcd34d', shake: k === 2 ? 14 : 0, speed: k === 2 ? 1.8 : 1 });
      label(c, names[k], cx, y + 440, 38, cols[k], 'center', 800);
      label(c, desc[k], cx, y + 485, 24, '#cbd5e1', 'center', 600);
      bar(c, cx - 200, y + 540, 400, amount[k], 32, 55, cols[k]);
      label(c, `${fa(amount[k])} گرم در ۱۰۰ گرم آب`, cx, y + 640, 26, '#fff', 'center', 700);
      c.restore();
    });
  },
};

export const ch06: ChapterDef = {
  num: 6,
  name: 'محلول سیرنشده، سیرشده و فراسیرشده',
  short: 'سیرنشده، سیرشده، فراسیرشده',
  accent: AC6,
  bg: ['#04201a', '#063a2d'],
  goals: ['محلول سیرنشده و سیرشده را تشخیص دهیم.', 'تشکیل رسوب و بلور را توضیح دهیم.', 'شرایط تشکیل محلول فراسیرشده را بدانیم.', 'نقش دما را بررسی کنیم.'],
  emblem: emblems.stack,
  scenes: [three6, super6, cmp6],
};
void pill;
void glass;
void rgba;
void lens;
void T;
void card;

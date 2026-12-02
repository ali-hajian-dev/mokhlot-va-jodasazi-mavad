import { ChapterDef, SceneDef } from '../engine/scene';
import { E, seg, clamp, lerp, hash, wander, label, rr, glass, sphere, rgba, arrow, rng, circle, paragraph } from '../engine/core';
import { lens, beaker, dots, spark, bubblesUp, GLASS } from '../engine/gfx';
import { COL, emblems, card } from './kit';
import { mol } from './mols';
import { drawTable } from './table';

const AC = '#f472b6';

const parts: SceneDef = {
  title: 'ساختار کلوئید: فاز و محیط',
  bullets: [
    'کلوئید مخلوطی است که در آن ذره‌های ریزِ یک ماده (با اندازهٔ حدود ۱ تا ۱۰۰۰ نانومتر) در ماده‌ای دیگر پراکنده شده‌اند.',
    'ماده‌ای که به‌صورت ذره‌های ریز پخش شده «فاز پراکنده‌شونده» نام دارد و ماده‌ای که ذره‌ها در آن پخش شده‌اند «محیط پراکنده‌کننده» است.',
    'در شیر، قطره‌های بسیار ریز چربی فاز پراکنده‌شونده و آب محیط پراکنده‌کننده است. فاز و محیط می‌توانند هر کدام جامد، مایع یا گاز باشند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 480,
      cy = y + 400,
      R = 340;
    lens(
      c,
      cx,
      cy,
      R,
      () => {
        for (let i = 0; i < 70; i++) {
          const w = wander(i, a.t * 0.9, 4);
          mol.h2o(c, cx + (hash(i * 3) - 0.5) * R * 1.9 + w.x * 12, cy + (hash(i * 7) - 0.5) * R * 1.9 + w.y * 12, w.x * 3 + i, 0.8, 0.7);
        }
        for (let i = 0; i < 9; i++) {
          const w = wander(i + 50, a.t * 0.5, 2);
          sphere(c, cx + (hash(i * 11) - 0.5) * R * 1.3 + w.x * 22, cy + (hash(i * 13) - 0.5) * R * 1.3 + w.y * 22, 28 + hash(i) * 14, '#fde68a');
        }
      },
      AC
    );
    const p1 = E.out(seg(a.sp, 1, 1.5)),
      p2 = E.out(seg(a.sp, 1.5, 2));
    card(c, x + 570, y + 20, 420, 76, 'فاز پراکنده‌شونده', '#fde68a', p1, 28);
    arrow(c, x + 700, y + 98, cx + 60, cy - 90, rgbaS('#fde68a', p1), 4);
    card(c, x + 570, y + 700, 420, 76, 'محیط پراکنده‌کننده', COL.water, p2, 28);
    arrow(c, x + 760, y + 698, cx + 150, cy + 160, rgbaS(COL.water, p2), 4);
    label(c, 'نمای میکروسکوپی شیر', cx - 120, y + 790, 26, '#cbd5e1', 'center', 600);
  },
};
const rgbaS = (col: string, a: number) => rgba(col, clamp(a));

const types: SceneDef = {
  title: 'انواع کلوئیدها بر اساس حالت فازها',
  layout: 'full',
  bullets: [
    'کلوئیدها را بر اساس حالت فیزیکی فاز پراکنده‌شونده و محیط پراکنده‌کننده دسته‌بندی می‌کنند.',
    'هواپخش (آیروسل) و کف: در هواپخش، ذره‌های مایع یا جامد در گاز پراکنده‌اند (مه، ابر، دود)؛ در کف، حباب‌های گاز در مایع پخش شده‌اند (کف صابون، خامهٔ زده‌شده).',
    'امولسیون و سل: در امولسیون، قطره‌های یک مایع در مایعی دیگر پخش‌اند (شیر، مایونز)؛ در سل، ذره‌های جامد در مایع پراکنده‌اند (رنگ، جوهر).',
    'ژل و کف جامد: در ژل، مایع در جامد پراکنده است (ژله، پنیر)؛ در کف جامد، گاز در جامد پراکنده است (اسفنج، سنگ‌پا).',
  ],
  draw: (c, a) =>
    drawTable(
      c,
      a,
      ['نوع کلوئید', 'فاز پراکنده', 'محیط پراکنده', 'مثال‌ها'],
      [
        ['هواپخش مایع', 'مایع', 'گاز', 'مه، ابر، اسپری'],
        ['هواپخش جامد', 'جامد', 'گاز', 'دود، غبار در هوا'],
        ['کف', 'گاز', 'مایع', 'کف صابون، خامهٔ زده‌شده'],
        ['امولسیون', 'مایع', 'مایع', 'شیر، مایونز، کرم'],
        ['سل', 'جامد', 'مایع', 'رنگ، جوهر'],
        ['ژل', 'مایع', 'جامد', 'ژله، پنیر، کره'],
        ['کف جامد', 'گاز', 'جامد', 'اسفنج، سنگ‌پا'],
      ],
      ['#e2e8f0', '#fde68a', COL.water, '#34d399'],
      [380, 330, 330, 700],
      74,
      30,
      0
    ),
};

const emulsion: SceneDef = {
  title: 'امولسیون و امولسیون‌کننده',
  bullets: [
    'امولسیون کلوئیدی است که در آن قطره‌های یک مایع در مایع دیگر پراکنده شده‌اند؛ مانند شیر، مایونز و بسیاری از کرم‌ها.',
    'روغن و آب مخلوط نمی‌شوند. اگر آن‌ها را به هم بزنیم، قطره‌های روغن پس از مدتی دوباره به هم می‌پیوندند و دو لایه ایجاد می‌شود.',
    'امولسیون‌کننده (مانند صابون یا زردهٔ تخم‌مرغ) مولکول‌هایی دارد که یک سرشان به آب و سر دیگرشان به روغن می‌چسبد. دور قطره‌های روغن را می‌گیرد و مانع به هم پیوستن آن‌ها می‌شود.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const shake = clamp(seg(a.sp, 1, 1.6));
    const sep = E.io(seg(a.sp, 1.6, 2));
    [0, 1].forEach((k) => {
      const bx = x + 80 + k * 300;
      beaker(c, bx, y + 30, 240, 320, 0.8, '#7dd3fc', a.t, {
        alpha: 0.45,
        draw: (v) => {
          const oilTop = v.top;
          for (let i = 0; i < 26; i++) {
            const w = wander(i, a.t * 1.5, k + 3);
            const rad = 8 + hash(i) * 12;
            const hx = v.ix + 22 + hash(i * 3) * (v.iw - 44) + w.x * 8 * shake;
            const hy = v.top + 22 + hash(i * 5) * (v.bottom - v.top - 44) + w.y * 8 * shake;
            const px = hx,
              py = k === 0 ? lerp(hy, oilTop + 10 + hash(i) * 36, sep) : hy;
            sphere(c, px, py, k === 0 ? lerp(rad, rad * 1.3, sep) : rad, '#fcd34d', shake > 0 ? 1 : 0);
          }
          if (k === 0 && sep > 0) {
            c.fillStyle = `rgba(252,211,77,${0.7 * sep})`;
            c.fillRect(v.ix, v.top, v.iw, 28 * sep);
          }
        },
      });
      label(c, k === 0 ? 'بدون امولسیون‌کننده' : 'با امولسیون‌کننده', bx + 120, y + 390, 26, k ? '#34d399' : '#fb7185', 'center', 800);
      if (a.sp >= 2) label(c, k ? 'پایدار می‌ماند' : 'دو لایه می‌شود', bx + 120, y + 430, 26, '#fff', 'center', 600);
    });
    const lx = x + 505,
      ly = y + 640,
      R = 160;
    const e = E.out(seg(a.sp, 2, 2.6));
    c.save();
    c.globalAlpha *= e;
    lens(
      c,
      lx,
      ly,
      R,
      () => {
        sphere(c, lx, ly, 70, '#fcd34d');
        for (let i = 0; i < 18; i++) {
          const ang = (i / 18) * 6.283 + a.t * 0.3;
          const px = lx + Math.cos(ang) * 92,
            py = ly + Math.sin(ang) * 92;
          // سر آبدوست (بیرون) و دم روغن‌دوست (درون)
          c.strokeStyle = '#fff';
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(px, py);
          c.lineTo(lx + Math.cos(ang) * 68, ly + Math.sin(ang) * 68);
          c.stroke();
          circle(c, px, py, 9, '#38bdf8');
        }
      },
      '#34d399'
    );
    label(c, 'سر آبدوست (آبی) · دم روغن‌دوست', lx, ly + R + 36, 24, '#34d399', 'center', 700);
    c.restore();
  },
};

// مسیر براونی از پیش محاسبه‌شده
const walk: [number, number][] = [];
{
  const r = rng(11);
  let px = 0,
    py = 0;
  for (let i = 0; i < 4000; i++) {
    px += (r() - 0.5) * 70;
    py += (r() - 0.5) * 70;
    const d = Math.hypot(px, py);
    if (d > 200) {
      px *= 0.9;
      py *= 0.9;
    }
    walk.push([px, py]);
  }
}
const wpos = (t: number): [number, number] => {
  const f = t * 8,
    i = Math.floor(f),
    u = f - i;
  const s = u * u * (3 - 2 * u);
  const A = walk[i % 4000],
    B = walk[(i + 1) % 4000];
  return [lerp(A[0], B[0], s), lerp(A[1], B[1], s)];
};

const brown: SceneDef = {
  title: 'حرکت براونی',
  bullets: [
    'اگر ذره‌های کلوئید را با میکروسکوپ ببینیم، پیوسته در حال حرکتی نامنظم و زیگزاگی هستند. این حرکت را نخستین‌بار رابرت براون در سال ۱۸۲۷ در دانه‌های گردهٔ شناور در آب دید.',
    'مسیر ذره هیچ الگوی ثابتی ندارد: جهت و تندی حرکتش مدام و ناگهانی عوض می‌شود.',
    'علت: مولکول‌های بسیار ریز و پرجنب‌وجوش حلال از همهٔ سو به ذرهٔ کلوئید برخورد می‌کنند. چون برخوردها در هر لحظه یکسان نیست، ذره به سمتی که برآیند ضربه‌هاست رانده می‌شود.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 505,
      cy = y + 420,
      R = 380;
    lens(
      c,
      cx,
      cy,
      R,
      () => {
        const [bx, by] = wpos(a.t);
        const px = cx + bx,
          py = cy + by;
        const hit = a.sp >= 2;
        for (let i = 0; i < 70; i++) {
          const w = wander(i, a.t * 1.8, 8);
          mol.h2o(c, cx + (hash(i * 3) - 0.5) * R * 1.9 + w.x * 30, cy + (hash(i * 7) - 0.5) * R * 1.9 + w.y * 30, w.x * 6 + i, 0.7, hit ? 0.9 : 0.5);
        }
        if (a.sp >= 1) {
          c.beginPath();
          for (let k = 0; k < 60; k++) {
            const [qx, qy] = wpos(Math.max(0, a.t - k * 0.12));
            if (k) c.lineTo(cx + qx, cy + qy);
            else c.moveTo(cx + qx, cy + qy);
          }
          c.strokeStyle = 'rgba(251,191,36,0.85)';
          c.lineWidth = 4;
          c.lineJoin = 'round';
          c.stroke();
        }
        if (hit) {
          for (let k = 0; k < 7; k++) {
            const ang = (k / 7) * 6.283 + a.t * 1.7;
            const L = 40 + 24 * Math.abs(Math.sin(a.t * 6 + k * 2));
            arrow(c, px + Math.cos(ang) * (70 + L), py + Math.sin(ang) * (70 + L), px + Math.cos(ang) * 58, py + Math.sin(ang) * 58, '#fb7185', 4, 12);
          }
        }
        sphere(c, px, py, 46, '#f472b6');
      },
      AC
    );
    label(c, 'ذرهٔ کلوئید در میان مولکول‌های آب (بزرگ‌نمایی بسیار زیاد)', cx, cy + R + 50, 26, AC, 'center', 700);
  },
};

const stable: SceneDef = {
  title: 'چرا ذره‌های کلوئید ته‌نشین نمی‌شوند؟',
  bullets: [
    'ذره‌های سوسپانسیون سنگین و درشت‌اند و گرانش آن‌ها را به سمت کف می‌کشد؛ اما ذره‌های کلوئید بسیار کوچک‌اند.',
    'دلیل اول: حرکت براونی. برخوردهای پیوستهٔ مولکول‌های حلال، ذره‌های کلوئید را در سراسر مخلوط پراکنده نگه می‌دارد و اثر گرانش را خنثی می‌کند.',
    'دلیل دوم: ذره‌های یک کلوئید معمولاً بار الکتریکی هم‌نام دارند و یکدیگر را دفع می‌کنند. بنابراین به هم نمی‌چسبند، درشت نمی‌شوند و ته‌نشین نمی‌شوند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const fall = E.in(seg(a.sp, 0.8, 1.8));
    [0, 1].forEach((k) => {
      const bx = x + 30 + (1 - k) * 500,
        by = y + 90,
        bw = 450,
        bh = 580;
      card(c, bx, by - 30, bw, bh + 40, k === 0 ? 'سوسپانسیون' : 'کلوئید', k === 0 ? '#fb923c' : AC, 1, 30);
      c.save();
      rr(c, bx, by + 30, bw, bh - 30, 0);
      c.clip();
      const n = k === 0 ? 8 : 10;
      const pts: [number, number][] = [];
      for (let i = 0; i < n; i++) {
        if (k === 0) {
          const px = bx + 50 + (i % 4) * 100 + hash(i) * 30;
          const py = lerp(by + 90 + hash(i * 3) * 280, by + bh - 40 - Math.floor(i / 4) * 70, fall);
          pts.push([px, py]);
          sphere(c, px, py, 32, '#b45309');
        } else {
          const w = wander(i, a.t * 0.9, 12);
          const px = bx + 60 + hash(i * 3) * (bw - 120) + w.x * 40,
            py = by + 100 + hash(i * 7) * (bh - 200) + w.y * 60;
          pts.push([px, py]);
          sphere(c, px, py, 28, '#f9a8d4');
          if (a.sp >= 2) label(c, '−', px, py, 34, '#7f1d1d', 'center', 800);
        }
      }
      if (k === 1 && a.sp >= 2.4) {
        pts.forEach((p, i) =>
          pts.forEach((q, j) => {
            if (j <= i) return;
            const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
            if (d < 130) {
              const ux = (q[0] - p[0]) / d,
                uy = (q[1] - p[1]) / d;
              arrow(c, p[0] - ux * 36, p[1] - uy * 36, p[0] - ux * 62, p[1] - uy * 62, '#fb7185', 4, 10);
              arrow(c, q[0] + ux * 36, q[1] + uy * 36, q[0] + ux * 62, q[1] + uy * 62, '#fb7185', 4, 10);
            }
          })
        );
      }
      c.restore();
      label(c, k === 0 ? 'ته‌نشین می‌شود' : a.sp >= 2 ? 'دفع الکتریکی + حرکت براونی' : 'پایدار می‌ماند', bx + bw / 2, by + bh + 50, 28, '#fff', 'center', 700);
    });
  },
};

const floc: SceneDef = {
  title: 'لخته‌شدن کلوئیدها',
  bullets: [
    'اگر بار الکتریکی ذره‌های کلوئید از بین برود یا کم شود، دیگر یکدیگر را دفع نمی‌کنند؛ به هم می‌چسبند، درشت می‌شوند و ته‌نشین می‌شوند. به این فرایند «لخته‌شدن» می‌گویند.',
    'افزودن نمک، اسید یا گرم کردن می‌تواند کلوئید را لخته کند؛ مانند ترش شدن و دلمه بستن شیر با آبلیمو.',
    'کاربردها: تصفیهٔ آب با زاج سفید، تهیهٔ پنیر، لخته شدن خون برای بند آمدن خونریزی و تشکیل دلتا در محل برخورد آب شیرین رودخانه با آب شور دریا.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const add = E.out(seg(a.sp, 1, 1.5));
    const clump = E.io(seg(a.sp, 1.4, 2.2));
    const sink = E.io(seg(a.sp, 2.2, 2.95));
    beaker(c, x + 160, y + 120, 690, 560, 0.85, '#e5e7eb', a.t, {
      alpha: 0.35,
      draw: (v) => {
        const n = 14;
        for (let i = 0; i < n; i++) {
          const w = wander(i, a.t * 0.9, 20);
          const home = [v.ix + 60 + hash(i * 3) * (v.iw - 120) + w.x * 28, v.top + 50 + hash(i * 7) * 250 + w.y * 28];
          const grp = i % 3;
          const cxp = v.ix + 150 + grp * 200,
            cyp = v.top + 150 + (i % 2) * 40 + sink * (v.bottom - v.top - 220);
          const px = lerp(home[0], cxp + ((i * 37) % 60) - 30, clump),
            py = lerp(home[1], cyp + ((i * 53) % 50) - 25, clump) + sink * 0;
          sphere(c, px, py + sink * (v.bottom - v.top - 240) * (1 - clump * 0), 26, '#f9a8d4');
          if (clump < 0.6) label(c, '−', px, py, 30, '#7f1d1d', 'center', 800);
        }
        for (let i = 0; i < 22; i++) {
          const w = wander(i, a.t * 1.3, 33);
          const py = lerp(v.top - 120, v.top + 40 + hash(i * 9) * (v.bottom - v.top - 80), add);
          sphere(c, v.ix + 20 + hash(i * 5) * (v.iw - 40) + w.x * 10, py + w.y * 10, 8, i % 2 ? COL.na : COL.cl, add);
        }
      },
    });
    label(c, a.sp < 1 ? 'کلوئید پایدار' : a.sp < 1.5 ? 'افزودن نمک یا اسید (یون‌ها)' : a.sp < 2.2 ? 'بار ذره‌ها خنثی می‌شود' : 'لخته‌ها ته‌نشین می‌شوند', x + 505, y + 40, 32, AC, 'center', 800);
    void spark;
  },
};

const daily: SceneDef = {
  title: 'کلوئیدها در زندگی روزمره',
  layout: 'full',
  bullets: [
    'کلوئیدها همه‌جا هستند: غذاهایی مثل شیر، مایونز و ژله، پدیده‌هایی مثل مه و ابر، و موادی مثل رنگ، دود و کف صابون.',
    'هر کدام را می‌توان با فاز و محیطش شناخت: شیر امولسیون، مه هواپخش مایع، ژله ژل، کف صابون کف و دود هواپخش جامد است.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const items = [
      ['شیر', 'امولسیون', '#fde68a'],
      ['مه و ابر', 'هواپخش مایع', '#bae6fd'],
      ['ژله', 'ژل', '#fb7185'],
      ['کف صابون', 'کف', '#a5b4fc'],
      ['دود', 'هواپخش جامد', '#94a3b8'],
      ['رنگ', 'سل', '#34d399'],
    ];
    items.forEach(([nm, ty, col], i) => {
      const cx = x + 1820 - 150 - (i % 3) * 610 - 150 + 150,
        cy = y + 60 + Math.floor(i / 3) * 340;
      const ap = E.out(seg(a.t, 0.3 + i * 0.15, 1 + i * 0.15));
      c.save();
      c.globalAlpha *= ap;
      const w = 520;
      glass(c, cx - w / 2 - 20, cy, w, 310, 26, 0.07, rgba(col, 0.6));
      const ix = cx - 20,
        iy = cy + 120;
      c.save();
      c.translate(0, Math.sin(a.t * 1.5 + i) * 5);
      if (i === 0) {
        rr(c, ix - 50, iy - 70, 100, 140, 16);
        c.fillStyle = '#f8fafc';
        c.fill();
        c.fillStyle = '#93c5fd';
        c.fillRect(ix - 50, iy - 70, 100, 40);
      } else if (i === 1) {
        [[-50, 10, 50], [0, -25, 60], [55, 10, 46]].forEach(([dx, dy, r]) => circle(c, ix + dx, iy + dy, r, 'rgba(226,240,255,0.92)'));
      } else if (i === 2) {
        c.beginPath();
        c.moveTo(ix - 50, iy + 70);
        c.lineTo(ix - 70, iy - 10);
        c.quadraticCurveTo(ix, iy - 110, ix + 70, iy - 10);
        c.lineTo(ix + 50, iy + 70);
        c.closePath();
        c.fillStyle = 'rgba(251,113,133,0.85)';
        c.fill();
      } else if (i === 3) {
        for (let k = 0; k < 9; k++) {
          const w2 = wander(k, a.t, 5);
          c.beginPath();
          c.arc(ix + (k % 3 - 1) * 45 + w2.x * 5, iy + (Math.floor(k / 3) - 1) * 40 + w2.y * 5, 22 + (k % 2) * 8, 0, 7);
          c.strokeStyle = 'rgba(199,210,254,0.95)';
          c.lineWidth = 3;
          c.fillStyle = 'rgba(165,180,252,0.18)';
          c.fill();
          c.stroke();
        }
      } else if (i === 4) {
        for (let k = 0; k < 14; k++) {
          const ph = (a.t * 0.25 + k / 14) % 1;
          circle(c, ix + Math.sin(k * 2 + a.t) * 30 + (k % 3) * 8, iy + 80 - ph * 170, 12 + ph * 24, `rgba(148,163,184,${0.7 - ph * 0.55})`);
        }
      } else {
        rr(c, ix - 55, iy - 35, 110, 100, 10);
        c.fillStyle = '#10b981';
        c.fill();
        rr(c, ix - 62, iy - 55, 124, 26, 6);
        c.fillStyle = '#e2e8f0';
        c.fill();
      }
      c.restore();
      label(c, nm, cx - 20, cy + 235, 38, '#fff', 'center', 800);
      label(c, ty, cx - 20, cy + 280, 26, col, 'center', 700);
      c.restore();
    });
    void paragraph;
    void bubblesUp;
    void dots;
    void GLASS;
  },
};

export const ch03: ChapterDef = {
  num: 3,
  name: 'کلوئیدها',
  short: 'کلوئیدها',
  accent: AC,
  bg: ['#240a1d', '#40102f'],
  goals: ['فاز پراکنده‌شونده و محیط پراکنده‌کننده را بشناسیم.', 'انواع کلوئید و امولسیون را بررسی کنیم.', 'حرکت براونی را ببینیم.', 'لخته‌شدن و پایداری کلوئیدها را توضیح دهیم.'],
  emblem: emblems.brown,
  scenes: [parts, types, emulsion, brown, stable, floc, daily],
};

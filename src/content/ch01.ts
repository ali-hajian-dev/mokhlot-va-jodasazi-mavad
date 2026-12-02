import { ChapterDef, SceneDef, phase } from '../engine/scene';
import { Ctx, E, seg, clamp, lerp, hash, wander, label, paragraph, rr, glass, sphere, rgba, mixHex, arrow, fa } from '../engine/core';
import { lens, beaker, dots, thermometer, lattice3, spark, bubblesUp, tube } from '../engine/gfx';
import { COL, emblems, card } from './kit';
import { mol } from './mols';

const AC = '#38bdf8';

// ---------- ۱. درخت دسته‌بندی ----------
const tree: SceneDef = {
  title: 'دسته‌بندی مواد اطراف ما',
  layout: 'full',
  bullets: [
    'همهٔ مواد اطراف ما را می‌توان در دو گروه کلی جای داد: ماده خالص و ماده ناخالص (مخلوط).',
    'ماده خالص فقط از یک نوع ماده ساخته شده و ترکیب و ویژگی‌های ثابتی دارد؛ مانند آب مقطر، طلا و نمک خوراکی.',
    'ماده خالص خود دو دسته است: عنصر (فقط یک نوع اتم) و ترکیب (دست‌کم دو نوع اتم متصل به هم).',
    'ماده ناخالص یا مخلوط از دو یا چند ماده خالص ساخته شده است که با هم ترکیب شیمیایی نداده‌اند.',
    'مخلوط‌ها دو دسته‌اند: مخلوط همگن (یکنواخت) و مخلوط ناهمگن (غیریکنواخت).',
  ],
  draw: (c, a) => {
    const { x: ox, y: oy } = a.box;
    const N = [
      { t: 'مواد', x: 910, y: 80, col: '#e2e8f0', at: 0, par: -1, sub: '', ex: '' },
      { t: 'ماده خالص', x: 480, y: 250, col: '#38bdf8', at: 0, par: 0, sub: 'ترکیب و ویژگی‌های ثابت', ex: '' },
      { t: 'ماده ناخالص (مخلوط)', x: 1340, y: 250, col: '#fb923c', at: 0, par: 0, sub: 'ترکیب متغیر · اجزای جداشدنی', ex: '' },
      { t: 'عنصر', x: 250, y: 440, col: '#34d399', at: 2, par: 1, sub: 'یک نوع اتم', ex: 'آهن · اکسیژن · طلا · کربن' },
      { t: 'ترکیب', x: 710, y: 440, col: '#a78bfa', at: 2, par: 1, sub: 'چند نوع اتم متصل', ex: 'آب · نمک خوراکی · کربن دی‌اکسید' },
      { t: 'مخلوط همگن', x: 1130, y: 440, col: '#22d3ee', at: 4, par: 2, sub: 'یکنواخت', ex: 'آب نمک · هوای پاک · سرکه · برنج' },
      { t: 'مخلوط ناهمگن', x: 1570, y: 440, col: '#f472b6', at: 4, par: 2, sub: 'غیریکنواخت', ex: 'آب و روغن · خاک · سالاد · گرانیت' },
    ];
    const focus = [[0, 1, 2], [1], [3, 4], [2], [5, 6]][Math.min(a.step, 4)];
    N.forEach((n, i) => {
      const ap = Math.max(E.out(seg(a.sp, n.at, n.at + 0.35)), n.at === 0 ? E.out(seg(a.t, 0.3 + i * 0.12, 1.1 + i * 0.12)) : 0);
      if (ap <= 0) return;
      const p = N[n.par];
      if (p) {
        const lp = E.io(ap);
        c.strokeStyle = rgba(n.col, 0.7);
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(ox + p.x, oy + p.y + 46);
        c.lineTo(ox + lerp(p.x, n.x, lp), oy + lerp(p.y + 46, n.y - 46, lp));
        c.stroke();
      }
      c.save();
      const on = focus.includes(i) || a.step >= 4 ? 1 : 0.55;
      c.globalAlpha *= ap * on;
      const w = 360,
        h = 92;
      const glow = focus.includes(i) ? 1 : 0;
      rr(c, ox + n.x - w / 2, oy + n.y - h / 2 + (1 - ap) * 20, w, h, 22);
      c.fillStyle = rgba(n.col, 0.18 + glow * 0.12);
      c.fill();
      c.strokeStyle = n.col;
      c.lineWidth = 3 + glow * 2;
      c.stroke();
      label(c, n.t, ox + n.x, oy + n.y - 12 + (1 - ap) * 20, 34, '#fff', 'center', 800);
      if (n.sub) label(c, n.sub, ox + n.x, oy + n.y + 24 + (1 - ap) * 20, 22, n.col, 'center', 600);
      if (n.ex) {
        card(c, ox + n.x - 205, oy + n.y + 90, 410, 130, 'نمونه‌ها', n.col, 1, 24);
        paragraph(c, n.ex.replace(/ · /g, '، '), ox + n.x, oy + n.y + 160, { size: 26, align: 'center', w: 370, color: '#f1f5f9', lh: 1.5 });
      }
      c.restore();
    });
  },
};

// ---------- ۲. عنصر، ترکیب، مخلوط در مقیاس ذرات ----------
const particles: SceneDef = {
  title: 'عنصر، ترکیب و مخلوط در دنیای ذره‌ها',
  bullets: [
    'اگر با یک ذره‌بین بسیار قوی به ماده‌ها نگاه کنیم، تفاوت آن‌ها در نوع و چینش ذره‌ها آشکار می‌شود.',
    'عنصر: ماده‌ای خالص که فقط از یک نوع اتم ساخته شده است؛ مانند آهن، مس، اکسیژن و طلا. تاکنون حدود ۱۱۸ عنصر شناخته شده است.',
    'ترکیب: ماده‌ای خالص که از اتصال شیمیایی اتم‌های دو یا چند عنصر با نسبت ثابت ساخته شده است؛ مانند آب با فرمول $H_{2}O$.',
    'مخلوط: ذره‌های چند ماده کنار هم قرار دارند اما به هم نچسبیده‌اند و نسبت اجزا ثابت نیست؛ مانند هوا که شامل $N_{2}$ و $O_{2}$ و گازهای دیگر است.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const R = 148;
    const cxs = [x + 505, x + 505, x + 505];
    const cys = [y + 175, y + 405, y + 635];
    void cxs;
    const act = a.step >= 1 ? a.step - 1 : -1;
    const pos = [[x + 185, y + 330], [x + 505, y + 330], [x + 825, y + 330]];
    void cys;
    const names = ['عنصر', 'ترکیب', 'مخلوط'];
    const cols = [COL.cu, '#a78bfa', '#fb923c'];
    const subs = ['فقط یک نوع اتم', 'اتم‌های متفاوت، متصل به هم', 'مولکول‌های جدا از چند ماده'];
    [0, 1, 2].forEach((k) => {
      const [cx, cy] = pos[k];
      const ap = E.out(seg(a.t, 0.4 + k * 0.25, 1.2 + k * 0.25));
      const dim = act >= 0 && act !== k ? 0.35 : 1;
      c.save();
      c.globalAlpha *= ap * dim;
      lens(
        c,
        cx,
        cy,
        R,
        () => {
          for (let i = 0; i < 16; i++) {
            const base = { x: cx + (hash(i * 2 + k * 40) - 0.5) * R * 1.45, y: cy + (hash(i * 5 + k * 40) - 0.5) * R * 1.45 };
            if (k === 0) {
              const gx = cx + ((i % 4) - 1.5) * 62 + wander(i, a.t * 2, 1).x * 5,
                gy = cy + (Math.floor(i / 4) - 1.5) * 62 + wander(i, a.t * 2, 1).y * 5;
              sphere(c, gx, gy, 27, COL.cu);
            } else if (k === 1) {
              const w = wander(i, a.t * 0.8, 3);
              mol.h2o(c, base.x + w.x * 18, base.y + w.y * 18, w.x * 2 + i, 1.05);
            } else {
              const w = wander(i, a.t * 0.8, 9);
              const px = base.x + w.x * 22,
                py = base.y + w.y * 22;
              if (i % 3 === 0) mol.o2(c, px, py, w.y * 3 + i, 1);
              else if (i % 3 === 1) mol.n2(c, px, py, w.x * 3 + i, 1);
              else sphere(c, px, py, 14, '#c084fc');
            }
          }
        },
        cols[k]
      );
      label(c, names[k], cx, cy + R + 50, 38, cols[k], 'center', 800);
      label(c, subs[k], cx, cy + R + 92, 22, 'rgba(255,255,255,0.75)', 'center', 500);
      c.restore();
    });
    // نمونه‌ها
    const ex = ['$Fe$ · $Cu$ · $O_{2}$ · $Au$', '$H_{2}O$ · $NaCl$ · $CO_{2}$', 'هوا · آب نمک · خاک'];
    [0, 1, 2].forEach((k) => {
      const [cx] = pos[k];
      const ap = E.out(seg(a.sp, k + 1, k + 1.4));
      c.save();
      c.globalAlpha *= ap;
      label(c, ex[k], cx, y + 640, 28, '#f1f5f9', 'center', 600);
      c.restore();
    });
    // پیام پایین
    const pm = E.out(seg(a.sp, 3.2, 3.7));
    c.save();
    c.globalAlpha *= pm;
    card(c, x + 60, y + 720, 890, 80, 'ماده خالص = عنصر یا ترکیب · مخلوط = ماده ناخالص', AC, 1, 28);
    c.restore();
  },
};

// ---------- ۳. واکنش سدیم + کلر ----------
const nacl: SceneDef = {
  title: 'ترکیب، ماده‌ای تازه با ویژگی‌های تازه',
  bullets: [
    'ویژگی‌های یک ترکیب با ویژگی‌های عنصرهای سازنده‌اش بسیار تفاوت دارد.',
    'سدیم فلزی نرم و بسیار واکنش‌پذیر و کلر گازی زرد‌مایل‌به‌سبز و سمی است؛ اما از واکنش آن‌ها، نمک خوراکی ($NaCl$) یعنی ماده‌ای سفید و خوراکی به دست می‌آید.',
    'نسبت اتم‌ها در یک ترکیب ثابت است: در آب به ازای هر ۲ اتم هیدروژن، ۱ اتم اکسیژن وجود دارد و نسبت جرمی هیدروژن به اکسیژن همیشه ۱ به ۸ است.',
    'ترکیب‌ها را فقط با روش‌های شیمیایی (مثل برق‌کافت آب) می‌توان به عنصرهای سازنده تجزیه کرد؛ اما مخلوط‌ها با روش‌های فیزیکی جدا می‌شوند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 505;
    const p01 = phase(a, 0, 1.2);
    const react = E.io(seg(a.sp, 1.0, 1.9));
    if (a.sp < 2) {
      // سدیم و کلر
      const gap = lerp(300, 30, react);
      const k = 1 - E.out(seg(a.t, 0.2, 1.2));
      for (let i = 0; i < 6; i++) {
        const w = wander(i, a.t * 1.2, 4);
        const px = cx - gap - 40 + (i % 3) * 52 + w.x * 4 - k * 200,
          py = y + 270 + Math.floor(i / 3) * 52 + w.y * 4;
        sphere(c, px, py, 25, COL.na, 1 - react * 0.0);
      }
      for (let i = 0; i < 6; i++) {
        const w = wander(i, a.t * 1.5, 8);
        const px = cx + gap + 120 + (i % 3) * 50 + w.x * 10 + k * 200,
          py = y + 270 + Math.floor(i / 3) * 52 + w.y * 10;
        sphere(c, px, py, 28, COL.cl, 1 - react * 0.0);
      }
      label(c, 'سدیم $Na$', cx - 230, y + 130, 34, COL.na, 'center', 800);
      label(c, 'فلز نقره‌ای · نرم · واکنش‌پذیر', cx - 230, y + 172, 22, '#e2e8f0');
      label(c, 'کلر $Cl_{2}$', cx + 230, y + 130, 34, COL.cl, 'center', 800);
      label(c, 'گاز زرد‌مایل‌به‌سبز · سمی', cx + 230, y + 172, 22, '#e2e8f0');
      if (react > 0.7) {
        const fl = Math.sin(((react - 0.7) / 0.3) * Math.PI);
        c.fillStyle = `rgba(255,255,200,${fl * 0.5})`;
        c.beginPath();
        c.arc(cx, y + 300, 200 * fl + 30, 0, 7);
        c.fill();
        spark(c, cx, y + 300, 120 * fl, fl, '#fff');
      }
    } else {
      // شبکهٔ نمک
      const q = E.out(seg(a.sp, 1.9, 2.4));
      const fade = a.sp > 2 ? 1 : 0;
      c.save();
      c.globalAlpha *= fade * q;
      lattice3(c, cx, y + 250, 4, 84, a.t * 0.5, 0.7, 20, 13, COL.na, COL.cl);
      label(c, 'نمک خوراکی $NaCl$ · بلور سفید و خوراکی', cx, y + 50, 32, '#fff', 'center', 800);
      c.restore();
      void p01;
    }
    // آب: H2O
    const w2 = E.out(seg(a.sp, 2, 2.4));
    if (a.sp >= 1.9) {
      c.save();
      c.globalAlpha *= w2;
      const ty = y + 470;
      mol.h2o(c, cx - 300, ty + 50, 0, 2);
      label(c, '$H_{2}O$', cx - 300, ty + 130, 36, '#fff', 'center', 800);
      // نسبت جرمی
      const bw = E.out(seg(a.sp, 2.3, 2.9)) * 360;
      label(c, 'نسبت جرمی ثابت', cx + 190, ty - 20, 28, '#fbbf24', 'center', 700);
      rr(c, cx + 10, ty + 20, bw * (1 / 9), 44, 8);
      c.fillStyle = COL.h;
      c.fill();
      rr(c, cx + 10 + bw / 9, ty + 20, bw * (8 / 9), 44, 8);
      c.fillStyle = COL.o;
      c.fill();
      label(c, '$H : O = 1 : 8$', cx + 190, ty + 100, 34, '#fff', 'center', 800);
      c.restore();
    }
    // برق‌کافت
    const ep = E.out(seg(a.sp, 3, 3.5));
    if (a.sp >= 3) {
      c.save();
      c.globalAlpha *= ep;
      const ty = y + 690;
      card(c, x + 40, ty - 20, 930, 150, 'تجزیهٔ شیمیایی (برق‌کافت) آب', '#f472b6', 1, 26);
      const p = seg(a.sp, 3.3, 4);
      mol.h2o(c, cx - 330, ty + 80, 0, 1.5);
      arrow(c, cx - 250, ty + 80, cx - 120, ty + 80, '#f472b6', 5);
      for (let i = 0; i < 3; i++) {
        const w = wander(i, a.t, 1);
        mol.h2(c, cx - 20 + i * 70 + w.x * 6, ty + 70 + w.y * 6 - p * 8, w.x, 1.5);
      }
      for (let i = 0; i < 2; i++) {
        const w = wander(i + 4, a.t, 2);
        mol.o2(c, cx + 270 + i * 80 + w.x * 6, ty + 80 + w.y * 6, w.y, 1.5);
      }
      label(c, '← هیدروژن · اکسیژن →', cx + 120, ty + 125, 22, '#cbd5e1');
      c.restore();
    }
  },
};

// ---------- ۴. جدول عنصر و ترکیب ----------
const table: SceneDef = {
  title: 'مقایسهٔ عنصر و ترکیب',
  layout: 'full',
  bullets: [
    'عنصر و ترکیب هر دو ماده خالص‌اند، اما ساختار ذره‌ای متفاوتی دارند. این جدول را گام‌به‌گام بررسی می‌کنیم.',
    'ذره‌های سازنده: در عنصر فقط یک نوع اتم وجود دارد؛ در ترکیب دست‌کم دو نوع اتم، با نسبتی ثابت و پیوند شیمیایی، کنار هم قرار می‌گیرند.',
    'نمونه‌ها: آهن، مس، طلا، کربن و گاز اکسیژن عنصرند؛ آب، نمک خوراکی، کربن دی‌اکسید و قند ترکیب هستند.',
    'تجزیه: عنصر را با هیچ روش شیمیایی نمی‌توان به ماده‌ای ساده‌تر تبدیل کرد، ولی ترکیب را می‌توان به عنصرهای سازنده‌اش تجزیه کرد.',
    'نمایش: هر عنصر با یک نماد شیمیایی (مانند $Na$) و هر ترکیب با یک فرمول شیمیایی (مانند $NaCl$) نشان داده می‌شود.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const colW = [330, 745, 745];
    const xs = [x + 1820 - colW[0], x + 1820 - colW[0] - colW[1], x];
    const heads = ['ویژگی', 'عنصر', 'ترکیب'];
    const hc = ['#e2e8f0', COL.green, '#a78bfa'];
    const rows = [
      ['ذره‌های سازنده', 'فقط یک نوع اتم', 'دست‌کم دو نوع اتم متصل به هم'],
      ['نمونه‌ها', '$Fe$ ، $Cu$ ، $Au$ ، $C$ ، $O_{2}$', '$H_{2}O$ ، $NaCl$ ، $CO_{2}$ ، قند'],
      ['تجزیه', 'با روش شیمیایی تجزیه نمی‌شود', 'با روش شیمیایی به عنصرها تجزیه می‌شود'],
      ['نمایش', 'نماد شیمیایی: $Na$ ، $H$ ، $O$', 'فرمول شیمیایی: $NaCl$ ، $H_{2}O$'],
    ];
    const rh = 128;
    const ap = E.out(seg(a.t, 0.3, 1));
    c.save();
    c.globalAlpha *= ap;
    heads.forEach((hd, i) => {
      rr(c, xs[i] + 6, y + 10, colW[i] - 12, 80, 18);
      c.fillStyle = rgba(hc[i], 0.25);
      c.fill();
      c.strokeStyle = hc[i];
      c.lineWidth = 3;
      c.stroke();
      label(c, hd, xs[i] + colW[i] / 2, y + 52, 38, hc[i], 'center', 800);
    });
    c.restore();
    rows.forEach((r, ri) => {
      const rp = E.out(seg(a.sp, ri + 1, ri + 1.4));
      if (rp <= 0) return;
      c.save();
      c.globalAlpha *= rp;
      const yy = y + 110 + ri * (rh + 16) + (1 - rp) * 30;
      r.forEach((cell, i) => {
        rr(c, xs[i] + 6, yy, colW[i] - 12, rh, 18);
        c.fillStyle = a.step === ri + 1 ? 'rgba(255,255,255,0.13)' : 'rgba(255,255,255,0.06)';
        c.fill();
        if (a.step === ri + 1) {
          c.strokeStyle = rgba(hc[i], 0.7);
          c.lineWidth = 2.5;
          c.stroke();
        }
        const sz = i === 0 ? 32 : 31;
        const w = colW[i] - 50;
        const L = paragraph(c, cell, xs[i] + colW[i] / 2 + w / 2 - 0, yy + 8, { size: sz, w, align: 'right', alpha: 0 });
        void L;
        const lay = cell.length > 28 ? 2 : 1;
        paragraph(c, cell, xs[i] + colW[i] / 2, yy + rh / 2 - (lay === 2 ? 34 : 20), { size: sz, w, align: 'center', color: i === 0 ? '#e2e8f0' : '#fff', weight: i === 0 ? 800 : 600 });
      });
      c.restore();
    });
  },
};

// ---------- ۵. ماده خالص و ناخالص (نقطهٔ جوش) ----------
const pure: SceneDef = {
  title: 'ماده خالص در برابر ماده ناخالص',
  bullets: [
    'ماده خالص ترکیب ثابتی دارد و ویژگی‌هایش (مانند نقطهٔ ذوب، نقطهٔ جوش و چگالی) در شرایط معین ثابت است.',
    'آب خالص در فشار یک اتمسفر دقیقاً در ۱۰۰ درجهٔ سلسیوس می‌جوشد و تا پایان جوشیدن دمایش ثابت می‌ماند.',
    'مخلوط ترکیب ثابتی ندارد. نقطهٔ جوش آب نمک بالاتر از ۱۰۰ درجه است و هنگام جوشیدن، چون آب کم و غلظت نمک بیشتر می‌شود، دمای جوشش بالا می‌رود.',
    'بنابراین ثابت بودن نقطهٔ ذوب یا جوش یکی از نشانه‌های خالص بودن یک ماده است.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    // دو بشر
    const bx = [x + 90, x + 420];
    ['آب خالص', 'آب نمک'].forEach((nm, k) => {
      const v = beaker(c, bx[k], y + 80, 250, 260, 0.62, '#38bdf8', a.t, {
        draw: (v) => {
          if (k === 0) dots(c, v.ix, v.top, v.iw, v.bottom - v.top, 12, a.t, ['#7dd3fc'], 9, { amp: 14, shade: true });
          else dots(c, v.ix, v.top, v.iw, v.bottom - v.top, 22, a.t, ['#7dd3fc', COL.na, COL.cl], 8, { amp: 14, seed: 4 });
          if (a.sp >= 1) bubblesUp(c, v.ix, v.top, v.iw, v.bottom - v.top, 12, a.t, 2.2, 5, 0.75);
        },
      });
      void v;
      label(c, nm, bx[k] + 125, y + 380, 30, k ? '#fb923c' : '#38bdf8', 'center', 800);
    });
    // نمودار دما-زمان
    const gx = x + 60,
      gy = y + 440,
      gw = 900,
      gh = 330;
    glass(c, gx - 20, gy - 40, gw + 50, gh + 120, 22, 0.05);
    c.strokeStyle = 'rgba(255,255,255,0.65)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(gx + gw, gy);
    c.lineTo(gx + gw, gy + gh);
    c.lineTo(gx, gy + gh);
    c.stroke();
    label(c, 'دما (°C)', gx + gw - 20, gy - 10, 22, '#cbd5e1', 'right');
    label(c, 'زمان گرم کردن', gx + 80, gy + gh + 36, 22, '#cbd5e1', 'center');
    const T = (v: number) => gy + gh - ((v - 20) / 105) * gh;
    const tp = clamp(seg(a.sp, 0.8, 4));
    const X = (u: number) => gx + gw - 30 - u * (gw - 80);
    // خالص
    const curve = (f: (u: number) => number, col: string, p: number) => {
      c.beginPath();
      for (let i = 0; i <= 80 * p; i++) {
        const u = i / 80;
        if (i) c.lineTo(X(u), T(f(u)));
        else c.moveTo(X(u), T(f(u)));
      }
      c.strokeStyle = col;
      c.lineWidth = 6;
      c.stroke();
    };
    const fp = (u: number) => (u < 0.4 ? 25 + (75 * u) / 0.4 : 100);
    const fm = (u: number) => (u < 0.4 ? 25 + (78 * u) / 0.4 : 103 + (u - 0.4) * 6);
    if (a.sp >= 1) curve(fp, '#38bdf8', clamp(seg(a.sp, 1, 2)));
    if (a.sp >= 2) curve(fm, '#fb923c', clamp(seg(a.sp, 2, 3)));
    c.setLineDash([8, 8]);
    c.strokeStyle = 'rgba(255,255,255,0.4)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(gx, T(100));
    c.lineTo(gx + gw, T(100));
    c.stroke();
    c.setLineDash([]);
    label(c, '۱۰۰', gx + gw + 4, T(100), 20, '#cbd5e1', 'left');
    if (a.sp >= 1.9) label(c, 'ثابت می‌ماند (خالص)', X(0.8), T(100) + 34, 26, '#38bdf8', 'center', 700);
    if (a.sp >= 2.9) label(c, 'به‌تدریج بالا می‌رود (مخلوط)', X(0.7), T(106) - 44, 26, '#fb923c', 'center', 700);
    void tp;
  },
};

// ---------- ۶. مخلوط و ویژگی‌ها (آهن و گوگرد) ----------
const mixture: SceneDef = {
  title: 'مخلوط و ویژگی‌های آن',
  bullets: [
    'مخلوط از دو یا چند ماده تشکیل می‌شود و هر جزء ویژگی‌های خود را حفظ می‌کند.',
    'برای نمونه، اگر براده آهن و پودر گوگرد را با هم مخلوط کنیم، آهن هنوز آهنربایی و گوگرد هنوز زرد‌رنگ است.',
    'اجزای مخلوط می‌توانند به هر نسبتی با هم مخلوط شوند؛ نسبت ثابتی وجود ندارد.',
    'اجزای مخلوط را با روش‌های فیزیکی (مانند آهنربا، صاف کردن و تقطیر) می‌توان جدا کرد. اینجا آهنربا براده‌های آهن را از گوگرد جدا می‌کند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 505;
    const N = 70;
    const magnet = E.io(seg(a.sp, 3, 3.6));
    const mix = E.io(seg(a.sp, 0.6, 1.5));
    const mgY = y + 330;
    // ظرف
    const dishY = y + 520;
    rr(c, cx - 380, dishY, 760, 190, 40);
    c.fillStyle = 'rgba(255,255,255,0.07)';
    c.fill();
    c.strokeStyle = 'rgba(190,225,255,0.6)';
    c.lineWidth = 4;
    c.stroke();
    // ذرات
    for (let i = 0; i < N; i++) {
      const iron = i % 2 === 0;
      const sepX = iron ? -240 : 240;
      const rx = (hash(i * 1.1) - 0.5) * 300;
      const homeX = cx + lerp(sepX + rx * 0.5, (hash(i * 7.7) - 0.5) * 640, mix);
      const homeY = dishY + 150 - hash(i * 3.3) * lerp(60, 110, mix);
      let px = homeX + wander(i, a.t, 1).x * 3,
        py = homeY + wander(i, a.t, 1).y * 3;
      if (iron && magnet > 0) {
        const mag = E.out(clamp(magnet * 1.4 - hash(i) * 0.4));
        px = lerp(px, cx + (hash(i * 2.2) - 0.5) * 150, mag);
        py = lerp(py, mgY + 70 + hash(i * 8.8) * 50, mag);
      }
      sphere(c, px, py, 11, iron ? '#94a3b8' : COL.s);
    }
    // آهنربا
    c.save();
    c.translate(cx, mgY - (1 - magnet) * 40 - 20);
    c.globalAlpha *= clamp(E.out(seg(a.sp, 2.8, 3.3)));
    rr(c, -90, -36, 90, 72, 8);
    c.fillStyle = '#ef4444';
    c.fill();
    rr(c, 0, -36, 90, 72, 8);
    c.fillStyle = '#3b82f6';
    c.fill();
    label(c, 'N', -45, 0, 36, '#fff', 'center', 800);
    label(c, 'S', 45, 0, 36, '#fff', 'center', 800);
    c.restore();
    // برچسب‌ها
    const t0 = 1 - E.out(seg(a.sp, 0.5, 1.2));
    c.save();
    c.globalAlpha *= t0;
    label(c, 'براده آهن $Fe$', cx - 240, dishY - 40, 28, '#cbd5e1', 'center', 700);
    label(c, 'پودر گوگرد $S$', cx + 240, dishY - 40, 28, COL.s, 'center', 700);
    c.restore();
    if (a.sp >= 1.5 && a.sp < 3) {
      label(c, a.sp < 2.2 ? 'مخلوط آهن و گوگرد' : 'نسبت اجزا: هر نسبتی ممکن است', cx, dishY - 40, 30, '#fff', 'center', 800);
    }
    if (a.sp >= 2 && a.sp < 3) {
      c.save();
      c.globalAlpha *= E.out(seg(a.sp, 2, 2.4));
      [['۱ : ۱', 0.5], ['۱ : ۳', 0.25], ['۳ : ۱', 0.75]].forEach(([t, f], i) => {
        const bx = cx - 330 + i * 230;
        rr(c, bx, y + 40, 200, 40, 8);
        c.fillStyle = COL.s;
        c.fill();
        rr(c, bx, y + 40, 200 * (f as number), 40, 8);
        c.fillStyle = '#94a3b8';
        c.fill();
        label(c, t as string, bx + 100, y + 110, 26, '#fff', 'center', 700);
      });
      c.restore();
    }
  },
};

// ---------- ۷. همگن و ناهمگن ----------
const homo: SceneDef = {
  title: 'مخلوط همگن و ناهمگن',
  bullets: [
    'مخلوط همگن: اجزای آن به‌طور یکنواخت در هم پخش شده‌اند. در همهٔ نقاط آن ترکیب و ویژگی‌ها یکسان است و اجزا را نمی‌توان از هم تشخیص داد.',
    'مثال‌ها: آب نمک، شربت، هوای پاک، سرکه و آلیاژهایی مانند برنج. محلول‌ها همگی مخلوط همگن‌اند.',
    'مخلوط ناهمگن: اجزای آن یکنواخت پخش نشده‌اند. در نقاط مختلف ترکیب متفاوت است و اجزا را اغلب با چشم یا میکروسکوپ می‌توان دید.',
    'مثال‌ها: آب و روغن، آب و شن، خاک، سالاد و سنگ گرانیت.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const dim = (k: number) => (a.step === 0 || a.step === 1 ? (k === 0 ? 1 : 0.38) : a.step >= 2 ? (k === 1 ? 1 : 0.38) : 1);
    const dimv = (k: number) => lerp(0.38, 1, a.step === 0 && a.t < 1.3 ? 1 : dim(k) > 0.9 ? 1 : 0);
    [0, 1].forEach((k) => {
      const bx = x + 70 + k * 500;
      c.save();
      c.globalAlpha *= dimv(k);
      beaker(c, bx, y + 30, 360, 360, 0.7, k === 0 ? '#bae6fd' : '#38bdf8', a.t, {
        alpha: 0.6,
        draw: (v) => {
          if (k === 1) {
            for (let i = 0; i < 40; i++) {
              const px = v.ix + 12 + hash(i) * (v.iw - 24);
              const py = v.bottom - 12 - hash(i * 3) * 55;
              sphere(c, px + wander(i, a.t, 1).x * 1.5, py, 9 + hash(i * 7) * 7, '#b45309');
            }
          } else {
            dots(c, v.ix, v.top, v.iw, v.bottom - v.top, 36, a.t, ['#fff'], 5, { amp: 16, shade: false, alpha: 0.55 });
          }
        },
      });
      label(c, k === 0 ? 'آب نمک' : 'آب و شن', bx + 180, y + 430, 32, k === 0 ? '#22d3ee' : '#f472b6', 'center', 800);
      // ذره‌بین
      const lx = bx + 180,
        ly = y + 640;
      c.strokeStyle = 'rgba(255,255,255,0.4)';
      c.setLineDash([6, 8]);
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(bx + 180, y + 450);
      c.lineTo(lx, ly - 130);
      c.stroke();
      c.setLineDash([]);
      lens(
        c,
        lx,
        ly,
        125,
        () => {
          if (k === 0) {
            for (let i = 0; i < 14; i++) {
              const w = wander(i, a.t * 0.8, 3);
              const px = lx + (hash(i * 3) - 0.5) * 190 + w.x * 12,
                py = ly + (hash(i * 5) - 0.5) * 190 + w.y * 12;
              if (i % 2) mol.h2o(c, px, py, w.x * 3, 0.85);
              else {
                sphere(c, px, py, 13, i % 4 === 0 ? COL.na : COL.cl);
              }
            }
          } else {
            c.fillStyle = 'rgba(56,189,248,0.25)';
            c.fillRect(lx - 125, ly - 125, 250, 130);
            for (let i = 0; i < 9; i++) {
              const px = lx - 90 + (i % 5) * 42 + (Math.floor(i / 5) * 18) + wander(i, a.t, 5).x * 2;
              sphere(c, px, ly + 40 + (Math.floor(i / 5) * 42), 24, '#b45309');
            }
            for (let i = 0; i < 6; i++) mol.h2o(c, lx - 80 + i * 32, ly - 60 + wander(i, a.t, 2).y * 20, i, 0.6);
          }
        },
        k === 0 ? '#22d3ee' : '#f472b6'
      );
      label(c, k === 0 ? 'یکنواخت' : 'ناهمگن؛ لایه‌ای', lx, ly + 160, 26, k === 0 ? '#22d3ee' : '#f472b6', 'center', 700);
      c.restore();
    });
  },
};

// ---------- ۸. کارگاه دسته‌بندی ----------
const sorting: SceneDef = {
  title: 'کارگاه دسته‌بندی مواد',
  layout: 'full',
  bullets: [
    'حالا مهارت خود را می‌سنجیم: هر ماده را در دستهٔ درست قرار می‌دهیم.',
    'عنصر: آهن، گاز اکسیژن، طلا. ترکیب: آب مقطر، نمک خوراکی، کربن دی‌اکسید.',
    'مخلوط همگن: هوای پاک، شربت، آب نمک. مخلوط ناهمگن: خاک، آب و روغن، سالاد.',
    'یادآوری: ماده خالص یعنی عنصر یا ترکیب؛ مخلوط یعنی همگن یا ناهمگن. تفاوت اصلی در نوع و چینش ذره‌هاست.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const buckets = [
      { n: 'عنصر', col: COL.green },
      { n: 'ترکیب', col: '#a78bfa' },
      { n: 'مخلوط همگن', col: '#22d3ee' },
      { n: 'مخلوط ناهمگن', col: '#f472b6' },
    ];
    const items = [
      ['آهن', 0], ['آب نمک', 2], ['آب مقطر', 1], ['خاک', 3], ['گاز اکسیژن', 0], ['هوای پاک', 2],
      ['نمک خوراکی', 1], ['آب و روغن', 3], ['طلا', 0], ['شربت', 2], ['کربن دی‌اکسید', 1], ['سالاد', 3],
    ] as [string, number][];
    const bw = 410,
      bh = 360,
      by = y + 300;
    const bxs = buckets.map((_, i) => x + 1820 - (i + 1) * (bw + 60) + 60 - 0);
    buckets.forEach((b, i) => {
      const bx = bxs[i] - 0;
      const w = 410;
      const ap = E.out(seg(a.t, 0.3 + i * 0.1, 1 + i * 0.1));
      c.save();
      c.globalAlpha *= ap;
      card(c, bx, by, w, bh, b.n, b.col, 1, 30);
      c.restore();
    });
    const count = [0, 0, 0, 0];
    items.forEach(([nm, bk], i) => {
      const st = 0.7 + i * 0.22;
      const slot = count[bk]++;
      const bx = bxs[bk] + 205,
        ty = by + 110 + slot * 66;
      const p = E.io(seg(a.sp, st, st + 0.5));
      if (p <= 0) {
        // نوار نقاله
        const pre = seg(a.sp, st - 0.5, st);
        if (pre <= 0) return;
        const sx = x + 910 + (1 - pre) * 600;
        rr(c, sx - 100, y + 80, 200, 56, 28);
        c.fillStyle = 'rgba(255,255,255,0.12)';
        c.fill();
        label(c, nm, sx, y + 109, 26, '#fff', 'center', 700);
        return;
      }
      const px = lerp(x + 910, bx, p),
        py = lerp(y + 108, ty, p) - Math.sin(p * Math.PI) * 120;
      rr(c, px - 100, py - 28, 200, 56, 28);
      c.fillStyle = rgba(buckets[bk].col, 0.28);
      c.fill();
      c.strokeStyle = buckets[bk].col;
      c.lineWidth = 2.5;
      c.stroke();
      label(c, nm, px, py + 1, 26, '#fff', 'center', 700);
    });
  },
};

export const ch01: ChapterDef = {
  num: 1,
  name: 'دسته‌بندی مواد',
  short: 'دسته‌بندی مواد',
  accent: AC,
  bg: ['#06182f', '#0a2a4a'],
  goals: [
    'ماده خالص و ناخالص را تشخیص دهیم.',
    'عنصر و ترکیب را از هم تفکیک کنیم.',
    'مخلوط همگن و ناهمگن را بشناسیم.',
    'رفتار ذره‌ها را در هر دسته ببینیم.',
  ],
  emblem: emblems.classify,
  scenes: [tree, particles, nacl, table, pure, mixture, homo, sorting],
};
void fa;
void mixHex;
void bubblesUp;
void tube;
void thermometer;
void lattice3;

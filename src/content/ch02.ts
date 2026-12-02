import { ChapterDef, SceneDef, phase } from '../engine/scene';
import { E, seg, clamp, lerp, hash, wander, label, rr, glass, sphere, rgba, arrow } from '../engine/core';
import { lens, beaker, dots, spark, GLASS } from '../engine/gfx';
import { COL, emblems, card } from './kit';
import { mol } from './mols';
import { drawTable } from './table';

const AC = '#22d3ee';
const cols3 = ['#22d3ee', '#f472b6', '#fb923c'];

const what: SceneDef = {
  title: 'محلول، حلال و حل‌شونده',
  bullets: [
    'محلول مخلوطی همگن از دو یا چند ماده است. در محلول، ذره‌های حل‌شونده یکنواخت میان ذره‌های حلال پخش می‌شوند.',
    'حلال بخشی از محلول است که ماده‌ای را در خود حل می‌کند و معمولاً مقدارش بیشتر است؛ حل‌شونده ماده‌ای است که حل می‌شود. در آب نمک، آب حلال و نمک حل‌شونده است.',
    'مولکول‌های آب دور یون‌های نمک را می‌گیرند، آن‌ها را از بلور جدا می‌کنند و در همهٔ حلال پخش می‌کنند؛ به این ترتیب محلول همگن تشکیل می‌شود.',
    'ذره‌های حل‌شونده بسیار ریزند: دیده نمی‌شوند، ته‌نشین نمی‌شوند و محلول شفاف است. محلول همیشه مایع نیست؛ هوا محلولی گازی و برنج محلولی جامد است.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const k = clamp(seg(a.sp, 0.6, 2.8));
    const bx = x + 50,
      by = y + 120;
    beaker(c, bx, by, 400, 480, 0.75, '#38bdf8', a.t, {
      alpha: 0.55,
      draw: (v) => {
        // بلور در کف
        const n = Math.round(16 * (1 - k));
        for (let i = 0; i < n; i++) sphere(c, v.cx - 70 + (i % 4) * 36, v.bottom - 22 - Math.floor(i / 4) * 34, 17, i % 2 ? COL.na : COL.cl);
        for (let i = 0; i < 16 - n; i++) {
          const w = wander(i, a.t * 1.2, 2);
          const px = lerp(v.cx, v.ix + 30 + hash(i * 4) * (v.iw - 60), k) + w.x * 12,
            py = lerp(v.bottom - 30, v.top + 30 + hash(i * 9) * (v.bottom - v.top - 60), k) + w.y * 12;
          sphere(c, px, py, 12, i % 2 ? COL.na : COL.cl);
        }
        dots(c, v.ix, v.top, v.iw, v.bottom - v.top, 14, a.t, ['#bae6fd'], 8, { amp: 16, seed: 3, alpha: 0.7 });
      },
    });
    label(c, 'نمک (حل‌شونده) در آب (حلال)', bx + 200, by + 540, 28, '#fff', 'center', 700);
    const lx = x + 740,
      ly = y + 330;
    c.strokeStyle = 'rgba(255,255,255,0.35)';
    c.setLineDash([6, 8]);
    c.beginPath();
    c.moveTo(bx + 400, by + 200);
    c.lineTo(lx - 190, ly);
    c.stroke();
    c.setLineDash([]);
    lens(
      c,
      lx,
      ly,
      190,
      () => {
        for (let i = 0; i < 10; i++) {
          const w = wander(i, a.t * 0.9, 6);
          mol.h2o(c, lx + (hash(i * 2) - 0.5) * 300 + w.x * 12, ly + (hash(i * 7) - 0.5) * 300 + w.y * 12, w.x * 3 + i, 1.1);
        }
        for (let i = 0; i < 4; i++) {
          const w = wander(i + 20, a.t, 7);
          const px = lx + (hash(i * 5 + 1) - 0.5) * 200 + w.x * 10,
            py = ly + (hash(i * 3 + 2) - 0.5) * 200 + w.y * 10;
          sphere(c, px, py, 18, i % 2 ? COL.na : COL.cl);
          for (let j = 0; j < 5; j++) {
            const ang = (j / 5) * 6.28 + a.t * 0.6;
            mol.h2o(c, px + Math.cos(ang) * 50, py + Math.sin(ang) * 50, ang + 1.5, 0.6);
          }
        }
      },
      AC
    );
    label(c, 'یون‌های نمک با مولکول‌های آب احاطه شده‌اند', lx, ly + 240, 24, AC, 'center', 700);
  },
};

const three: SceneDef = {
  title: 'محلول، کلوئید و سوسپانسیون',
  layout: 'full',
  bullets: [
    'سه ظرف شفاف را کنار هم می‌بینیم: محلول (آب نمک)، کلوئید (مثل شیر رقیق) و سوسپانسیون (مخلوط آب و گل).',
    'هر سه را خوب هم می‌زنیم. در نگاه اول هر سه یکنواخت به نظر می‌رسند؛ تفاوت اصلی با گذشت زمان معلوم می‌شود.',
    'پس از مدتی ذره‌های درشت سوسپانسیون ته‌نشین می‌شوند، اما محلول و کلوئید پایدار می‌مانند و ته‌نشین نمی‌شوند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const settle = E.io(seg(a.sp, 2, 2.95));
    const names = ['محلول (آب نمک)', 'کلوئید (شیر رقیق)', 'سوسپانسیون (آب و گل)'];
    const liq = ['#bae6fd', '#e5e7eb', '#a16207'];
    [0, 1, 2].forEach((k) => {
      const bx = x + 1820 - (k + 1) * 560 + 130;
      const ap = E.out(seg(a.t, 0.3 + k * 0.2, 1 + k * 0.2));
      c.save();
      c.globalAlpha *= ap;
      const clarity = k === 2 ? settle : 0;
      beaker(c, bx, y + 50, 300, 400, 0.78, liq[k], a.t, {
        alpha: k === 0 ? 0.45 : k === 1 ? 0.88 : lerp(0.92, 0.28, clarity),
        draw: (v) => {
          if (k === 2) {
            for (let i = 0; i < 60; i++) {
              const bxp = v.ix + 14 + hash(i) * (v.iw - 28);
              const w = wander(i, a.t * (1 - settle), 3);
              const topY = v.top + 20 + hash(i * 3) * (v.bottom - v.top - 40) + w.y * 16 * (1 - settle);
              const py = lerp(topY, v.bottom - 12 - hash(i * 7) * 34, settle);
              sphere(c, bxp + w.x * 10 * (1 - settle), py, 9 + hash(i * 5) * 5, '#78350f');
            }
          } else if (k === 1) {
            dots(c, v.ix, v.top, v.iw, v.bottom - v.top, 50, a.t, ['#fff'], 4.5, { amp: 18, seed: 7, shade: false, alpha: 0.6 });
          } else dots(c, v.ix, v.top, v.iw, v.bottom - v.top, 40, a.t, ['#fff'], 2, { amp: 14, seed: 1, shade: false, alpha: 0.35 });
        },
      });
      label(c, names[k], bx + 150, y + 500, 30, cols3[k], 'center', 800);
      c.restore();
    });
    if (a.sp >= 2) {
      const st = ['پایدار', 'پایدار', 'ته‌نشین می‌شود'];
      st.forEach((t, k) => label(c, t, x + 1820 - (k + 1) * 560 + 280, y + 545, 26, k === 2 ? '#fb7185' : '#34d399', 'center', 700));
    }
  },
};

const sizes: SceneDef = {
  title: 'اندازهٔ ذره‌ها در سه نوع مخلوط',
  layout: 'full',
  bullets: [
    'مهم‌ترین تفاوت این سه مخلوط، اندازهٔ ذره‌های پراکنده در آن‌هاست. اندازهٔ ذره‌ها را با نانومتر ($nm$) می‌سنجند؛ هر نانومتر یک میلیاردیم متر است.',
    'محلول: ذره‌ها (اتم‌ها، مولکول‌ها یا یون‌ها) کوچک‌تر از حدود یک نانومتر هستند و حتی با میکروسکوپ نوری دیده نمی‌شوند.',
    'کلوئید: اندازهٔ ذره‌ها تقریباً از یک نانومتر تا هزار نانومتر است؛ از ذره‌های محلول بزرگ‌تر و از ذره‌های سوسپانسیون کوچک‌تر.',
    'سوسپانسیون: ذره‌ها بزرگ‌تر از حدود هزار نانومتر هستند، با میکروسکوپ یا حتی گاه با چشم دیده می‌شوند و در اثر گرانش ته‌نشین می‌شوند.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const x0 = x + 1700,
      x1 = x + 120,
      by = y + 110;
    const pos = (nm: number) => x0 + ((Math.log10(nm) + 1) / 5) * (x1 - x0);
    const ap = E.out(seg(a.t, 0.3, 1));
    c.save();
    c.globalAlpha *= ap;
    // نوار لگاریتمی
    const zones: [number, number, number][] = [[0.1, 1, 0], [1, 1000, 1], [1000, 10000, 2]];
    zones.forEach(([a0, b0, k]) => {
      const on = a.sp < 1 || Math.floor(a.sp) - 1 === k;
      c.globalAlpha = ap * (on ? 1 : 0.35);
      const xa = pos(a0),
        xb = pos(b0);
      rr(c, Math.min(xa, xb), by, Math.abs(xb - xa) - 4, 70, 14);
      c.fillStyle = rgba(cols3[k], 0.35);
      c.fill();
      c.strokeStyle = cols3[k];
      c.lineWidth = 3;
      c.stroke();
      label(c, ['محلول', 'کلوئید', 'سوسپانسیون'][k], (xa + xb) / 2, by + 36, 30, '#fff', 'center', 800);
    });
    c.globalAlpha = ap;
    [0.1, 1, 10, 100, 1000, 10000].forEach((v) => {
      c.fillStyle = '#cbd5e1';
      c.fillRect(pos(v) - 1, by + 76, 3, 16);
      label(c, `$${v >= 1 ? v : '0.1'} nm$`, pos(v), by + 118, 24, '#cbd5e1', 'center', 600);
    });
    c.restore();
    // ذره‌بین‌ها
    const R = 175;
    const rad = [3.5, 15, 42];
    [0, 1, 2].forEach((k) => {
      const cx = x + 1820 - (k + 1) * 560 + 280,
        cy = y + 470;
      const act = a.sp >= 1 ? Math.floor(a.sp) - 1 === k : true;
      c.save();
      c.globalAlpha *= E.out(seg(a.sp, 0.5 + k * 0.3, 1 + k * 0.3)) * (act ? 1 : 0.35);
      lens(
        c,
        cx,
        cy,
        R,
        () => {
          const n = [46, 14, 3][k];
          for (let i = 0; i < n; i++) {
            const w = wander(i, a.t * 0.8, k);
            const px = cx + (hash(i * 3 + k) - 0.5) * (R * 1.5) + w.x * 12,
              py = cy + (hash(i * 5 + k) - 0.5) * (R * 1.5) + w.y * 12;
            sphere(c, px, py, rad[k], [COL.na, '#f9a8d4', '#b45309'][k]);
          }
          if (k === 0) for (let i = 0; i < 8; i++) mol.h2o(c, cx + (hash(i) - 0.5) * 240, cy + (hash(i + 9) - 0.5) * 240, i, 0.7);
        },
        cols3[k]
      );
      label(c, ['کمتر از $1 nm$', 'حدود $1$ تا $1000 nm$', 'بیشتر از $1000 nm$'][k], cx, cy + R + 44, 28, cols3[k], 'center', 800);
      c.restore();
    });
  },
};

const tyndall: SceneDef = {
  title: 'اثر تیندال و پراکندگی نور',
  layout: 'full',
  bullets: [
    'یک پرتو نور را از میان سه ظرف می‌گذرانیم تا تفاوت ذره‌ها را با نور بسنجیم.',
    'در محلول، ذره‌ها آن‌قدر ریزند که نور را پراکنده نمی‌کنند؛ نور راست و بی‌اثر می‌گذرد و مسیر پرتو درون محلول دیده نمی‌شود.',
    'در کلوئید، ذره‌ها نور را در همهٔ جهت‌ها پراکنده می‌کنند و مسیر پرتو درون آن روشن دیده می‌شود. به این پدیده «اثر تیندال» می‌گویند؛ مانند پرتو نور در مه یا غبار.',
    'در سوسپانسیون، ذره‌های درشت نور را بازتاب می‌دهند و مخلوط کدر است؛ پرتو به‌سختی از آن عبور می‌کند. اثر تیندال راهی برای تشخیص محلول از کلوئید است.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const bys = y + 130,
      bh = 360,
      bw = 300;
    const bx = [0, 1, 2].map((k) => x + 1820 - (k + 1) * 540 + 90);
    const beamY = bys + 200;
    // چراغ‌قوه سمت راست
    const sx = x + 1790;
    c.save();
    c.translate(sx, beamY);
    rr(c, 0, -40, 120, 80, 14);
    c.fillStyle = '#475569';
    c.fill();
    rr(c, -30, -52, 40, 104, 8);
    c.fillStyle = '#94a3b8';
    c.fill();
    c.restore();
    const on = E.out(seg(a.sp, 0.6, 1.1));
    const strength = [0.1, 1, 0.55];
    const exitAlpha = [0.9, 0.85, 0.25];
    // پرتو
    c.save();
    c.globalCompositeOperation = 'lighter';
    let curA = on;
    let prevX = sx - 30;
    for (let k = 0; k < 3; k++) {
      const left = bx[k] + bw,
        right = bx[k];
      // فضای آزاد تا ظرف
      c.fillStyle = `rgba(255,245,170,${0.5 * curA})`;
      c.fillRect(left, beamY - 7, prevX - left, 14);
      const visibleIn = k === 1 ? 1 : k === 2 ? 0.6 : 0.06;
      const act = a.sp >= k + 1 ? 1 : a.sp >= 1 ? 0 : 0;
      void act;
      const seen = E.out(seg(a.sp, k + 1, k + 1.4));
      c.fillStyle = `rgba(255,245,170,${curA * (0.45 + visibleIn * 0.35 * seen)})`;
      const hh = 7 + visibleIn * 16 * seen * strength[k];
      c.fillRect(right, beamY - hh, bw, hh * 2);
      curA *= 1 - seen * (1 - exitAlpha[k]);
      prevX = right;
    }
    c.fillStyle = `rgba(255,245,170,${0.5 * curA})`;
    c.fillRect(x + 20, beamY - 7, prevX - (x + 20), 14);
    c.restore();
    const fills = ['#bae6fd', '#e5e7eb', '#a16207'];
    [0, 1, 2].forEach((k) => {
      beaker(c, bx[k], bys, bw, bh, 0.85, fills[k], a.t, {
        alpha: [0.28, 0.35, 0.55][k],
        draw: (v) => {
          const seen = E.out(seg(a.sp, k + 1, k + 1.4));
          if (k > 0) {
            // ذره‌های روشن‌شونده در مسیر پرتو
            for (let i = 0; i < (k === 1 ? 46 : 26); i++) {
              const w = wander(i, a.t * 1.4, k);
              const py = beamY + (hash(i * 3) - 0.5) * (k === 1 ? 50 : 70) + w.y * 6;
              const px = v.ix + hash(i * 7) * v.iw + w.x * 8;
              sphere(c, px, py, k === 1 ? 5 : 11, k === 1 ? '#fff7b0' : '#92400e', 0.4 + 0.6 * seen);
              if (k === 1 && seen > 0.5 && (i + Math.floor(a.t * 6)) % 5 === 0) spark(c, px, py, 9, seen, '#fff7b0');
            }
          } else dots(c, v.ix, v.top, v.iw, v.bottom - v.top, 30, a.t, ['#fff'], 2, { amp: 14, shade: false, alpha: 0.3 });
        },
      });
      label(c, ['محلول', 'کلوئید', 'سوسپانسیون'][k], bx[k] + bw / 2, bys + bh + 44, 32, cols3[k], 'center', 800);
      const seen = E.out(seg(a.sp, k + 1, k + 1.5));
      c.save();
      c.globalAlpha *= seen;
      label(c, ['مسیر پرتو دیده نمی‌شود', 'اثر تیندال: مسیر پرتو روشن است', 'کدر؛ نور بازتاب می‌شود'][k], bx[k] + bw / 2, bys + bh + 90, 26, '#fff', 'center', 600);
      c.restore();
    });
    void GLASS;
  },
};

const filter: SceneDef = {
  title: 'عبور از کاغذ صافی',
  bullets: [
    'کاغذ صافی منفذهای بسیار ریزی دارد؛ ذره‌هایی که از منفذها بزرگ‌ترند روی آن می‌مانند و ذره‌های کوچک‌تر عبور می‌کنند.',
    'محلول: ذره‌ها بسیار ریزند و همراه حلال از کاغذ صافی می‌گذرند؛ بنابراین با صاف کردن، حل‌شونده از محلول جدا نمی‌شود.',
    'کلوئید: ذره‌ها از منفذهای کاغذ صافی معمولی هم می‌گذرند و با آن جدا نمی‌شوند؛ برای جدا کردن آن‌ها به صافی‌های ویژه نیاز است.',
    'سوسپانسیون: ذره‌های درشت روی کاغذ صافی می‌مانند و مایع زلال از آن عبور می‌کند؛ پس سوسپانسیون را می‌توان با صاف کردن جدا کرد.',
  ],
  draw: (c, a) => {
    const { x, y } = a.box;
    const cx = x + 505,
      cy = y + 360,
      R = 300;
    const kind = Math.min(2, Math.max(0, Math.floor(a.sp) - 1));
    const act = a.sp >= 1 ? kind : -1;
    lens(
      c,
      cx,
      cy,
      R,
      () => {
        // الیاف کاغذ
        c.strokeStyle = 'rgba(226,232,240,0.9)';
        c.lineWidth = 12;
        const fy = cy + 20;
        for (let i = -6; i <= 6; i++) {
          const fx = cx + i * 56 + (i % 2) * 6;
          c.beginPath();
          c.arc(fx, fy, 22, 0, Math.PI * 2);
          c.stroke();
        }
        // ذره‌ها
        const sizes = [6, 16, 38];
        const cl = [COL.na, '#f9a8d4', '#b45309'];
        for (let k = 0; k < 3; k++) {
          if (act !== k) continue;
          const n = [20, 12, 4][k];
          for (let i = 0; i < n; i++) {
            const ph = (a.t * 0.18 + hash(i * 3 + k)) % 1;
            const px = cx + (hash(i * 9 + k) - 0.5) * 460 + Math.sin(a.t * 3 + i) * 5;
            let py = cy - 260 + ph * 520;
            if (k === 2) py = Math.min(py, fy - 40 - sizes[2] + (hash(i) - 0.5) * 20);
            const ow = k === 2 ? 1 : 1;
            sphere(c, k === 2 ? cx + (i - 1.5) * 105 : px, py, sizes[k] * ow, cl[k]);
          }
        }
        // مولکول‌های آب همیشه می‌گذرند
        for (let i = 0; i < 10; i++) {
          const ph = (a.t * 0.2 + hash(i * 5)) % 1;
          mol.h2o(c, cx + (hash(i * 4) - 0.5) * 480, cy - 260 + ph * 520, ph * 6, 0.7, 0.8);
        }
      },
      AC
    );
    label(c, 'نمای میکروسکوپی کاغذ صافی', cx, cy - R - 38, 26, AC, 'center', 700);
    ['عبور می‌کند', 'عبور می‌کند', 'روی صافی می‌ماند'].forEach((t, k) => {
      if (act === k) {
        card(c, cx - 230, cy + R + 40, 460, 100, ['محلول', 'کلوئید', 'سوسپانسیون'][k], cols3[k], 1, 28);
        label(c, t, cx, cy + R + 118, 28, '#fff', 'center', 700);
      }
    });
  },
};

const compare: SceneDef = {
  title: 'جدول مقایسهٔ سه مخلوط',
  layout: 'full',
  bullets: [
    'اکنون همهٔ آنچه دیدیم را در یک جدول کنار هم می‌گذاریم تا تفاوت‌ها روشن شود.',
    'ظاهر و اندازهٔ ذره‌ها، مهم‌ترین معیارهای تشخیص‌اند؛ هرچه ذره‌ها درشت‌تر باشند مخلوط کدرتر است.',
    'ته‌نشینی و عبور از صافی: فقط ذره‌های سوسپانسیون ته‌نشین می‌شوند و روی کاغذ صافی می‌مانند.',
    'اثر تیندال و مثال‌ها: محلول اثر تیندال ندارد؛ کلوئید دارد؛ سوسپانسیون کدر است و نور را پراکنده و بازتاب می‌کند.',
  ],
  draw: (c, a) =>
    drawTable(
      c,
      a,
      ['ویژگی', 'محلول', 'کلوئید', 'سوسپانسیون'],
      [
        ['ظاهر', 'شفاف و یکنواخت', 'کدر یا نیمه‌شفاف', 'کدر و ناهمگن'],
        ['اندازهٔ ذره‌ها', 'کمتر از $1 nm$', 'حدود $1$ تا $1000 nm$', 'بیشتر از $1000 nm$'],
        ['ته‌نشینی', 'ته‌نشین نمی‌شود', 'ته‌نشین نمی‌شود', 'ته‌نشین می‌شود'],
        ['صاف کردن', 'از صافی عبور می‌کند', 'از صافی معمولی عبور می‌کند', 'روی صافی می‌ماند'],
        ['اثر تیندال', 'ندارد', 'دارد', 'کدر؛ پراکندگی شدید'],
        ['مثال', 'آب نمک، هوا، سرکه', 'شیر، مه، ژله، مایونز', 'آب و گل، آب و آرد'],
      ],
      ['#e2e8f0', ...cols3],
      [330, 480, 520, 480],
      96
    ),
};

export const ch02: ChapterDef = {
  num: 2,
  name: 'محلول، کلوئید و سوسپانسیون',
  short: 'محلول، کلوئید، سوسپانسیون',
  accent: AC,
  bg: ['#041f2b', '#053b4a'],
  goals: ['محلول، حلال و حل‌شونده را تعریف کنیم.', 'کلوئید و سوسپانسیون را بشناسیم.', 'با اثر تیندال سه مخلوط را تشخیص دهیم.', 'ته‌نشینی و عبور از صافی را بسنجیم.'],
  emblem: emblems.beakers,
  scenes: [what, three, sizes, tyndall, filter, compare],
};
void phase;
void glass;
void arrow;

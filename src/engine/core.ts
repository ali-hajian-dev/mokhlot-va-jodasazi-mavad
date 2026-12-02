// هستهٔ موتور موشن‌گرافیک: ثابت‌ها، توابع ریاضی، رنگ و متن غنی فارسی
export const W = 1920;
export const H = 1080;
export type Ctx = CanvasRenderingContext2D;

export const FONT = "Vazirmatn, Tahoma, 'Segoe UI', sans-serif";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** پیشرفت t در بازهٔ [a,b] بین ۰ و ۱ */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ease = {
  lin: (t: number) => t,
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  in: (t: number) => t * t * t,
  io: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t: number) => {
    const c1 = 1.70158,
      c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  elastic: (t: number) =>
    t === 0 || t === 1 ? t : Math.pow(2, -9 * t) * Math.sin(((t * 10 - 0.75) * (2 * Math.PI)) / 3) + 1,
};
export const E = ease;

export function hash(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** حرکت نامنظم قطعی (بدون حالت) در بازهٔ [-1,1] */
export function wander(i: number, t: number, seed = 0) {
  const a = hash(i * 3.1 + seed),
    b = hash(i * 5.7 + seed + 1),
    c = hash(i * 7.3 + seed + 2),
    d = hash(i * 11.9 + seed + 3);
  const x = Math.sin(t * (1.1 + a * 1.8) + b * 40) * 0.6 + Math.sin(t * (2.7 + c * 2.2) + d * 30) * 0.4;
  const y = Math.cos(t * (1.0 + b * 1.7) + c * 50) * 0.6 + Math.sin(t * (2.9 + d * 2.0) + a * 20) * 0.4;
  return { x, y };
}

// ---------- رنگ ----------
export function parseHex(h: string): [number, number, number] {
  if (h.startsWith('rgb')) {
    const m = h.match(/[\d.]+/g)!;
    return [+m[0], +m[1], +m[2]];
  }
  let s = h.replace('#', '');
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  const n = parseInt(s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgba(h: string, a = 1) {
  const [r, g, b] = parseHex(h);
  return `rgba(${r},${g},${b},${a})`;
}
export function mixHex(a: string, b: string, t: number) {
  const A = parseHex(a),
    B = parseHex(b);
  const m = (i: number) => Math.round(lerp(A[i], B[i], clamp(t)));
  return `rgb(${m(0)},${m(1)},${m(2)})`;
}
/** درون‌یابی رنگ در یک آرایهٔ ایستا از رنگ‌ها */
export function ramp(stops: [number, string][], v: number) {
  if (v <= stops[0][0]) return mixHex(stops[0][1], stops[0][1], 0);
  for (let i = 1; i < stops.length; i++) {
    if (v <= stops[i][0]) {
      const [p0, c0] = stops[i - 1];
      const [p1, c1] = stops[i];
      return mixHex(c0, c1, (v - p0) / (p1 - p0));
    }
  }
  const l = stops[stops.length - 1][1];
  return mixHex(l, l, 0);
}

// ---------- اعداد فارسی ----------
const FD = '۰۱۲۳۴۵۶۷۸۹';
export const fa = (n: number | string) =>
  String(n)
    .replace(/(\d)\.(\d)/g, '$1٫$2')
    .replace(/[0-9]/g, (d) => FD[+d]);
export const faNum = (n: number, digits = 0) => fa(Number(n.toFixed(digits)).toString());

// ---------- متن غنی (فارسی راست‌چین + فرمول با توان و اندیس) ----------
interface Tok {
  fx: boolean;
  s: string;
}
interface Unit {
  toks: Tok[];
  w: number;
}
interface Line {
  units: Unit[];
  w: number;
}
interface Layout {
  lines: Line[];
  h: number;
  lh: number;
  w: number;
}

const layoutCache = new Map<string, Layout>();
export function clearTextCache() {
  layoutCache.clear();
}

function faDigits(s: string, prev = '') {
  // تبدیل ارقام مستقل به فارسی؛ ارقام چسبیده به حروف لاتین (فرمول شیمیایی) دست‌نخورده می‌مانند
  return s.replace(/(^|[^A-Za-z0-9.])(\d+(?:\.\d+)?)/g, (_m, p, d) => p + fa(d)).replace(/^(\d+(?:\.\d+)?)/, (m) => {
    return /[A-Za-z\])]$/.test(prev) ? m : fa(m);
  });
}

interface Run {
  s: string;
  mode: 0 | 1 | 2; // عادی، توان، اندیس
}
function parseFx(s: string): Run[] {
  const runs: Run[] = [];
  const re = /([\^_])\{([^}]*)\}|([^\^_]+|[\^_])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m[1]) runs.push({ s: m[2], mode: m[1] === '^' ? 1 : 2 });
    else runs.push({ s: m[3], mode: 0 });
  }
  // تبدیل ارقام
  let prev = '';
  for (const r of runs) {
    if (r.mode === 0) {
      r.s = faDigits(r.s.replace(/ - /g, ' − '), '');
    } else {
      r.s = /[A-Za-z\])]$/.test(prev) ? r.s : faDigits(r.s, '');
      r.s = r.s.replace(/-/g, '−');
    }
    if (r.mode === 0) prev = r.s;
  }
  return runs;
}

function tokWidth(c: Ctx, t: Tok, size: number, weight: number) {
  if (!t.fx) {
    c.font = `${weight} ${size}px ${FONT}`;
    return c.measureText(faDigits(t.s)).width;
  }
  let w = 0;
  for (const r of parseFx(t.s)) {
    const sz = r.mode ? size * 0.64 : size;
    c.font = `${weight} ${sz}px ${FONT}`;
    w += c.measureText(r.s).width;
  }
  return w;
}

function parseText(text: string): Tok[][] {
  // خروجی: واحدها (هر واحد، توکن‌های بدون فاصله)
  const units: Tok[][] = [];
  const re = /(\s+)|\$([^$]+)\$|([^\s$]+)/g;
  let m: RegExpExecArray | null;
  let glue = false;
  let cur: Tok[] | null = null;
  while ((m = re.exec(text))) {
    if (m[1]) {
      glue = false;
      continue;
    }
    const tok: Tok = m[2] !== undefined ? { fx: true, s: m[2] } : { fx: false, s: m[3] };
    if (glue && cur) cur.push(tok);
    else {
      cur = [tok];
      units.push(cur);
    }
    glue = true;
  }
  return units;
}

export function layoutRich(c: Ctx, text: string, maxW: number, size: number, weight: number, lhk = 1.6): Layout {
  const key = `${text}|${maxW}|${size}|${weight}|${lhk}`;
  const hit = layoutCache.get(key);
  if (hit) return hit;
  const sp = size * 0.28;
  const us: Unit[] = parseText(text).map((toks) => ({
    toks,
    w: toks.reduce((a, t) => a + tokWidth(c, t, size, weight), 0),
  }));
  const lines: Line[] = [];
  let cur: Line = { units: [], w: 0 };
  for (const u of us) {
    const add = (cur.units.length ? sp : 0) + u.w;
    if (cur.units.length && cur.w + add > maxW) {
      lines.push(cur);
      cur = { units: [u], w: u.w };
    } else {
      cur.units.push(u);
      cur.w += add;
    }
  }
  if (cur.units.length) lines.push(cur);
  const lh = size * lhk;
  const res = { lines, h: lines.length * lh, lh, w: Math.max(0, ...lines.map((l) => l.w)) };
  layoutCache.set(key, res);
  return res;
}

function drawTok(c: Ctx, t: Tok, x: number, base: number, size: number, weight: number) {
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  if (!t.fx) {
    c.direction = 'rtl';
    c.font = `${weight} ${size}px ${FONT}`;
    c.fillText(faDigits(t.s), x, base);
    return;
  }
  c.direction = 'ltr';
  let cx = x;
  for (const r of parseFx(t.s)) {
    const sz = r.mode ? size * 0.64 : size;
    c.font = `${weight} ${sz}px ${FONT}`;
    const yy = r.mode === 1 ? base - size * 0.42 : r.mode === 2 ? base + size * 0.18 : base;
    c.fillText(r.s, cx, yy);
    cx += c.measureText(r.s).width;
  }
  c.direction = 'rtl';
}

export interface TextOpt {
  size?: number;
  weight?: number;
  color?: string;
  align?: 'right' | 'center' | 'left';
  lh?: number;
  w?: number;
  alpha?: number;
}
/** رسم پاراگراف فارسی؛ x لبهٔ مرجع (راست/وسط/چپ) و y بالای بلوک است. ارتفاع بلوک را برمی‌گرداند */
export function paragraph(c: Ctx, text: string, x: number, y: number, o: TextOpt = {}) {
  const size = o.size ?? 32,
    weight = o.weight ?? 500,
    maxW = o.w ?? 1e6,
    align = o.align ?? 'right';
  const L = layoutRich(c, text, maxW, size, weight, o.lh ?? 1.6);
  c.save();
  if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
  c.fillStyle = o.color ?? '#fff';
  const sp = size * 0.28;
  L.lines.forEach((ln, i) => {
    const base = y + L.lh * i + size * 1.02 + (L.lh - size * 1.6) / 2;
    let start: number; // لبهٔ راست خط
    if (align === 'right') start = x;
    else if (align === 'center') start = x + ln.w / 2;
    else start = x + ln.w;
    let cx = start;
    for (const u of ln.units) {
      cx -= u.w;
      let tx = cx;
      for (const t of u.toks) {
        const tw = tokWidth(c, t, size, weight);
        // اولین توکن در سمت راست واحد قرار می‌گیرد
        tx = cx + (u.w - (tokPrefix(c, u, t, size, weight) + tw));
        drawTok(c, t, tx, base, size, weight);
      }
      cx -= sp;
    }
  });
  c.restore();
  return L.h;
}
function tokPrefix(c: Ctx, u: Unit, t: Tok, size: number, weight: number) {
  let s = 0;
  for (const k of u.toks) {
    if (k === t) break;
    s += tokWidth(c, k, size, weight);
  }
  return s;
}

/** برچسب تک‌خطی که y آن مرکز عمودی است */
export function label(c: Ctx, text: string, x: number, y: number, size = 28, color = '#fff', align: 'right' | 'center' | 'left' = 'center', weight = 600) {
  const L = layoutRich(c, text, 1e6, size, weight, 1.2);
  paragraph(c, text, x, y - L.h / 2 - size * 0.04, { size, color, align, weight, lh: 1.2 });
  return L.w;
}
export function measure(c: Ctx, text: string, size = 28, weight = 600) {
  return layoutRich(c, text, 1e6, size, weight, 1.2).w;
}

/** تخمین زمان خواندن (ثانیه) */
export function readTime(text: string, cps = 15) {
  const clean = text.replace(/\$/g, '').replace(/[\^_]\{([^}]*)\}/g, '$1');
  return 1.1 + clean.length / cps;
}

// ---------- ابزار ترسیم عمومی ----------
export function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
}
export function glass(c: Ctx, x: number, y: number, w: number, h: number, r = 24, alpha = 0.08, stroke = 'rgba(255,255,255,0.14)') {
  rr(c, x, y, w, h, r);
  c.fillStyle = `rgba(255,255,255,${alpha})`;
  c.fill();
  c.strokeStyle = stroke;
  c.lineWidth = 2;
  c.stroke();
}
export function circle(c: Ctx, x: number, y: number, r: number, fill: string) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
/** ذرهٔ کروی سایه‌دار (شبه‌سه‌بعدی) */
export function sphere(c: Ctx, x: number, y: number, r: number, color: string, alpha = 1) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, mixHex(color, '#ffffff', 0.55));
  g.addColorStop(0.55, color);
  g.addColorStop(1, mixHex(color, '#000000', 0.45));
  c.save();
  c.globalAlpha *= alpha;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = g;
  c.fill();
  c.restore();
}
export function arrow(c: Ctx, x1: number, y1: number, x2: number, y2: number, color = '#fff', lw = 4, head = 16) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = lw;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2 - Math.cos(a) * head * 0.6, y2 - Math.sin(a) * head * 0.6);
  c.stroke();
  c.beginPath();
  c.moveTo(x2, y2);
  c.lineTo(x2 - Math.cos(a - 0.45) * head, y2 - Math.sin(a - 0.45) * head);
  c.lineTo(x2 - Math.cos(a + 0.45) * head, y2 - Math.sin(a + 0.45) * head);
  c.closePath();
  c.fill();
  c.restore();
}
export function pill(c: Ctx, text: string, x: number, y: number, color: string, size = 24, align: 'right' | 'center' | 'left' = 'center', textColor = '#0b1220') {
  const w = measure(c, text, size, 700) + size * 1.1;
  const h = size * 1.75;
  const px = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  rr(c, px, y - h / 2, w, h, h / 2);
  c.fillStyle = color;
  c.fill();
  label(c, text, px + w / 2, y + 1, size, textColor, 'center', 700);
  return w;
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Player, loadFonts } from './engine/player';
import { timeline, CHAPTERS } from './content';
import { fa } from './engine/core';
import { sceneAt } from './engine/scene';
import { exportMp4, webCodecsSupported } from './export/mp4';

const fmt = (s: number) => fa(`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`);
const PRESETS = {
  hd1080: { label: 'Full HD ۱۰۸۰p · ۲۴ فریم', width: 1920, height: 1080, fps: 24, bitrate: 2_500_000 },
  hd720: { label: 'HD ۷۲۰p · ۲۴ فریم', width: 1280, height: 720, fps: 24, bitrate: 1_300_000 },
  sd540: { label: 'پیش‌نویس ۵۴۰p · ۱۵ فریم (سریع)', width: 960, height: 540, fps: 15, bitrate: 700_000 },
} as const;

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Player | null>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [vol, setVol] = useState(0.7);
  const [muted, setMuted] = useState(false);
  const [fs, setFs] = useState(false);
  const total = timeline.total;
  const tl = timeline;

  useEffect(() => {
    const p = new Player(canvasRef.current!, timeline);
    playerRef.current = p;
    p.onUpdate = (tt, pl) => {
      setT(tt);
      setPlaying(pl);
    };
    (window as unknown as Record<string, unknown>).__mv = { p, tl: timeline };
    loadFonts().then(() => {
      p.seek(2.5);
    });
    const onFs = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      p.destroy();
    };
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement).tagName === 'BODY') {
        e.preventDefault();
        playerRef.current?.toggle();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const chIdx = useMemo(() => {
    const i = tl.chapters.findIndex((c) => t >= c.start && t < c.end);
    return i < 0 ? tl.chapters.length - 1 : i;
  }, [t, tl]);
  const sceneIdx = sceneAt(tl, t);

  const seekBar = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    playerRef.current?.seek(((r.right - e.clientX) / r.width) * total);
  };
  const goto = (time: number) => {
    playerRef.current?.seek(time);
    document.getElementById('watch')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const toggleFs = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else wrapRef.current?.requestFullscreen?.();
  };
  const ctrl = 'rounded-xl px-3 py-2 text-white/90 hover:bg-white/15 transition cursor-pointer text-lg';

  // ----- خروجی MP4 -----
  const [preset, setPreset] = useState<keyof typeof PRESETS>('hd1080');
  const [range, setRange] = useState('all');
  const [withAudio, setWithAudio] = useState(true);
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState(0);
  const [info, setInfo] = useState('');
  const [err, setErr] = useState('');
  const [result, setResult] = useState<{ url: string; size: number; name: string; audio: boolean } | null>(null);
  const sigRef = useRef({ cancelled: false });
  const prevRef = useRef<HTMLCanvasElement>(null);
  const cleanupRef = useRef<() => void>(() => {});
  const supported = webCodecsSupported();

  const span = range === 'all' ? [0, total] : [tl.chapters[+range].start, tl.chapters[+range].end];
  const estMB = (((span[1] - span[0]) * (PRESETS[preset].bitrate + (withAudio ? 96000 : 0))) / 8 / 1e6).toFixed(0);

  const startExport = useCallback(async () => {
    playerRef.current?.pause();
    setErr('');
    if (result) URL.revokeObjectURL(result.url);
    cleanupRef.current();
    setResult(null);
    setBusy(true);
    setProg(0);
    sigRef.current = { cancelled: false };
    const P = PRESETS[preset];
    try {
      const r = await exportMp4(tl, {
        ...P,
        start: span[0],
        end: span[1],
        audio: withAudio,
        signal: sigRef.current,
        onProgress: (p, i, cv) => {
          setProg(p);
          setInfo(i);
          const pc = prevRef.current;
          if (pc) pc.getContext('2d')!.drawImage(cv, 0, 0, pc.width, pc.height);
        },
      });
      cleanupRef.current = r.cleanup;
      const name = range === 'all' ? 'mixture-and-separation-full.mp4' : `mixture-and-separation-part-${+range + 1}.mp4`;
      setResult({ url: URL.createObjectURL(r.blob), size: r.blob.size, name, audio: r.audio });
      setProg(1);
      setInfo('ساخت فایل MP4 با موفقیت کامل شد.');
    } catch (e) {
      const m = (e as Error).message;
      if (m !== 'cancelled') setErr(m || 'خطا در ساخت ویدیو');
      else setInfo('ساخت ویدیو لغو شد.');
    } finally {
      setBusy(false);
    }
  }, [preset, range, withAudio, result, tl, span[0], span[1]]);

  const download = () => {
    if (!result) return;
    const a = document.createElement('a');
    a.href = result.url;
    a.download = result.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const cur = tl.chapters[chIdx];
  return (
    <div className="min-h-screen">
      {/* نوار بالا */}
      <header className="sticky top-0 z-40 glass border-x-0 border-t-0">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-fuchsia-500 text-xl">⚗</div>
            <div>
              <div className="text-sm font-extrabold">مخلوط و جداسازی مواد</div>
              <div className="text-[11px] text-white/50">علوم تجربی پایهٔ هشتم</div>
            </div>
          </div>
          <nav className="hidden gap-6 text-sm text-white/80 md:flex">
            <a href="#watch" className="hover:text-sky-300">تماشای آموزش</a>
            <a href="#chapters" className="hover:text-sky-300">فهرست بخش‌ها</a>
            <a href="#export" className="hover:text-sky-300">ساخت MP4</a>
            <a href="#about" className="hover:text-sky-300">دربارهٔ پروژه</a>
          </nav>
          <a href="#export" className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-bold text-slate-900 hover:bg-sky-400">دانلود MP4</a>
        </div>
      </header>

      {/* قهرمان */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="floaty absolute -top-10 right-10 h-72 w-72 rounded-full bg-sky-500/20 blur-3xl" />
          <div className="floaty absolute top-40 left-10 h-80 w-80 rounded-full bg-fuchsia-500/20 blur-3xl" style={{ animationDelay: '2s' }} />
          <div className="floaty absolute bottom-0 right-1/2 h-60 w-60 rounded-full bg-emerald-400/15 blur-3xl" style={{ animationDelay: '4s' }} />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-16 text-center md:py-24">
          <div className="mx-auto mb-5 inline-block rounded-full border border-sky-400/40 bg-sky-400/10 px-4 py-1 text-sm text-sky-200">
            موشن‌گرافیک آموزشی · بدون گوینده · کاملاً فارسی
          </div>
          <h1 className="bg-gradient-to-l from-sky-300 via-white to-fuchsia-300 bg-clip-text text-5xl font-extrabold leading-tight text-transparent md:text-7xl">مخلوط و جداسازی مواد</h1>
          <p className="mx-auto mt-5 max-w-3xl text-lg leading-8 text-white/75">
            آموزش کامل فصل اول علوم تجربی پایهٔ هشتم در یازده بخش: از دسته‌بندی مواد و کلوئیدها تا آزمایش‌های جداسازی، انحلال‌پذیری، نمودارها و حل مسئله، اسیدها و بازها، شناساگرها و محاسبات pH؛
            با انیمیشن ذره‌ها، آزمایش‌های مجازی و فرمول‌های گام‌به‌گام.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href="#watch" className="rounded-2xl bg-gradient-to-l from-sky-500 to-cyan-400 px-8 py-3 text-lg font-extrabold text-slate-900 shadow-lg shadow-sky-500/30 hover:scale-105 transition">▶ شروع تماشا</a>
            <a href="#export" className="glass rounded-2xl px-8 py-3 text-lg font-bold hover:bg-white/10">ساخت و دانلود ویدیوی MP4</a>
          </div>
          <div className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-3">
            {[['دبیر علوم', 'آقای موسوی‌زاده'], ['تهیه‌کننده و سازنده', 'علی حاجیان'], ['مدت آموزش', `${fa(Math.round(total / 60))} دقیقه · ${fa(CHAPTERS.length - 2)} بخش`]].map(([a, b]) => (
              <div key={a} className="glass rounded-2xl p-5">
                <div className="text-xs text-white/50">{a}</div>
                <div className="mt-1 text-xl font-extrabold">{b}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* پخش‌کننده */}
      <section id="watch" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-10">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-3xl font-extrabold">تماشای آموزش</h2>
          <div className="text-sm text-white/60">{cur.def.num > 0 && cur.def.num < 12 ? `بخش ${fa(cur.def.num)}: ` : ''}{cur.def.name}</div>
        </div>
        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <div ref={wrapRef} className="group relative overflow-hidden rounded-3xl border border-white/10 bg-black shadow-2xl shadow-sky-900/30">
            <canvas ref={canvasRef} className="block aspect-video w-full cursor-pointer bg-black" onClick={() => playerRef.current?.toggle()} />
            {!playing && (
              <button aria-label="پخش" onClick={() => playerRef.current?.play()} className="absolute inset-0 m-auto grid h-24 w-24 place-items-center rounded-full bg-sky-500/90 text-4xl text-slate-900 shadow-2xl transition hover:scale-110">▶</button>
            )}
            <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 pt-10 transition ${playing ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
              <div className="relative mb-2 flex h-3 cursor-pointer items-center" onClick={seekBar}>
                <div className="relative h-1.5 w-full rounded-full bg-white/20 transition-all group-hover:h-2.5">
                  <div className="absolute inset-y-0 right-0 rounded-full bg-gradient-to-l from-sky-400 to-fuchsia-400" style={{ width: `${(t / total) * 100}%` }} />
                  {tl.chapters.slice(1).map((c) => (
                    <div key={c.start} className="absolute top-0 h-full w-0.5 bg-white/60" style={{ right: `${(c.start / total) * 100}%` }} />
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1 text-white">
                <button className={ctrl} onClick={() => playerRef.current?.toggle()}>{playing ? '❚❚ توقف' : '▶ پخش'}</button>
                <button className={ctrl} title="بخش قبلی" onClick={() => playerRef.current?.seek(tl.chapters[Math.max(0, t - cur.start > 3 ? chIdx : chIdx - 1)].start)}>⏮</button>
                <button className={ctrl} title="بخش بعدی" onClick={() => playerRef.current?.seek(tl.chapters[Math.min(tl.chapters.length - 1, chIdx + 1)].start)}>⏭</button>
                <span className="mx-2 text-sm tabular-nums text-white/80" dir="ltr">{fmt(t)} / {fmt(total)}</span>
                <div className="flex-1" />
                <button className={ctrl} onClick={() => { const m = !muted; setMuted(m); playerRef.current?.audio.setMuted(m); }}>{muted || vol === 0 ? '🔇' : '🔊'}</button>
                <input type="range" min={0} max={1} step={0.05} value={muted ? 0 : vol} className="w-24" onChange={(e) => { const v = +e.target.value; setVol(v); setMuted(false); playerRef.current?.audio.setMuted(false); playerRef.current?.audio.setVolume(v); }} />
                <button className={ctrl} onClick={toggleFs}>{fs ? '🗗' : '⛶'} تمام‌صفحه</button>
              </div>
            </div>
          </div>

          {/* فهرست */}
          <aside id="chapters" className="glass max-h-[640px] overflow-y-auto rounded-3xl p-3">
            <div className="px-2 pb-2 text-sm font-bold text-white/70">فهرست بخش‌ها و صحنه‌ها</div>
            {tl.chapters.map((c, i) => (
              <div key={i} className="mb-1">
                <button onClick={() => goto(c.start)} className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-right transition ${i === chIdx ? 'bg-white/15' : 'hover:bg-white/10'}`}>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-extrabold text-slate-900" style={{ background: c.def.accent }}>{c.def.num === 0 ? '▶' : c.def.num === 12 ? '★' : fa(c.def.num)}</span>
                  <span className="flex-1 text-sm font-bold leading-6">{c.def.name}</span>
                  <span className="text-xs text-white/50">{fmt(c.start)}</span>
                </button>
                {i === chIdx && (
                  <div className="mr-6 border-r border-white/15 pr-3">
                    {c.sceneIdx.map((si) => (
                      <button key={si} onClick={() => goto(tl.scenes[si].start)} className={`block w-full cursor-pointer rounded-lg px-2 py-1.5 text-right text-xs transition hover:bg-white/10 ${si === sceneIdx ? 'font-bold text-sky-300' : 'text-white/65'}`}>
                        {tl.scenes[si].def.card ? '◆ ' + c.def.name : tl.scenes[si].def.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </aside>
        </div>
      </section>

      {/* ساخت MP4 */}
      <section id="export" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-10">
        <div className="glass relative overflow-hidden rounded-3xl p-6 md:p-10">
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
          <h2 className="text-3xl font-extrabold">ساخت و دانلود ویدیوی MP4</h2>
          <p className="mt-3 max-w-3xl leading-8 text-white/70">
            تمام صحنه‌ها در مرورگر شما فریم‌به‌فریم رندر و با رمزگذار H.264 (و صدای AAC) به یک فایل واقعی MP4 با نسبت ۱۶:۹ تبدیل می‌شوند؛ هیچ داده‌ای به سرور ارسال نمی‌شود.
            برای رندر کامل و کم‌حجم‌تر می‌توانید ابتدا یک بخش را بسازید. در طول ساخت، این صفحه را باز نگه دارید.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <label className="block text-sm">کیفیت خروجی
              <select disabled={busy} value={preset} onChange={(e) => setPreset(e.target.value as keyof typeof PRESETS)} className="mt-1 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-3 text-base">
                {Object.entries(PRESETS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </label>
            <label className="block text-sm">بخشی که ساخته شود
              <select disabled={busy} value={range} onChange={(e) => setRange(e.target.value)} className="mt-1 w-full rounded-xl border border-white/15 bg-slate-900 px-3 py-3 text-base">
                <option value="all">کل آموزش ({fmt(total)})</option>
                {tl.chapters.map((c, i) => <option key={i} value={i}>{c.def.num > 0 && c.def.num < 12 ? `بخش ${fa(c.def.num)}: ` : ''}{c.def.name} ({fmt(c.end - c.start)})</option>)}
              </select>
            </label>
            <label className="flex items-end gap-3 pb-3 text-sm">
              <input type="checkbox" disabled={busy} checked={withAudio} onChange={(e) => setWithAudio(e.target.checked)} className="h-5 w-5" />
              افزودن موسیقی ملایم و افکت‌های علمی (بدون گفتار)
            </label>
          </div>
          <div className="mt-2 text-xs text-white/50">حجم تقریبی فایل: حدود {fa(estMB)} مگابایت · مدت: {fmt(span[1] - span[0])}</div>

          {!supported && <div className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 p-4 text-red-200">این مرورگر از WebCodecs پشتیبانی نمی‌کند. لطفاً از Chrome، Edge یا نسخهٔ جدید Safari استفاده کنید.</div>}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            {!busy ? (
              <button onClick={startExport} disabled={!supported} className="cursor-pointer rounded-2xl bg-gradient-to-l from-fuchsia-500 to-sky-500 px-8 py-4 text-lg font-extrabold text-white shadow-lg transition hover:scale-105 disabled:opacity-40">🎬 ساخت و دانلود ویدیوی MP4</button>
            ) : (
              <button onClick={() => (sigRef.current.cancelled = true)} className="cursor-pointer rounded-2xl bg-red-500/80 px-8 py-4 text-lg font-bold text-white">لغو ساخت</button>
            )}
            <button onClick={download} disabled={!result} className={`rounded-2xl px-8 py-4 text-lg font-extrabold transition ${result ? 'cursor-pointer bg-emerald-400 text-slate-900 hover:scale-105' : 'cursor-not-allowed bg-white/10 text-white/40'}`}>⬇ دانلود فایل MP4</button>
          </div>

          {(busy || prog > 0 || err) && (
            <div className="mt-6 grid gap-5 md:grid-cols-[1fr_320px]">
              <div>
                <div className="mb-2 flex justify-between text-sm"><span>{info}</span><span className="font-bold tabular-nums">{fa(Math.round(prog * 100))}٪</span></div>
                <div className="h-4 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="ml-auto h-full rounded-full bg-gradient-to-l from-emerald-400 via-sky-400 to-fuchsia-400 transition-all" style={{ width: `${prog * 100}%` }} />
                </div>
                {err && <div className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 p-4 text-red-200">خطا: {err}</div>}
                {result && (
                  <div className="mt-4 rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4 text-emerald-200">
                    فایل واقعی MP4 ساخته و بررسی شد · حجم: {fa((result.size / 1e6).toFixed(1))} مگابایت{result.audio ? ' · همراه با صدای پس‌زمینه' : ' · بدون صدا (مرورگر از رمزگذار AAC پشتیبانی نکرد)'}. برای دریافت، دکمهٔ «دانلود فایل MP4» را بزنید.
                  </div>
                )}
              </div>
              <canvas ref={prevRef} width={320} height={180} className="w-full rounded-xl border border-white/10 bg-black" />
            </div>
          )}
        </div>
      </section>

      {/* دربارهٔ پروژه */}
      <section id="about" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-10">
        <h2 className="mb-6 text-3xl font-extrabold">دربارهٔ پروژه</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="glass rounded-3xl p-6"><div className="text-sm text-sky-300">معرفی دبیر</div><div className="mt-2 text-2xl font-extrabold">آقای موسوی‌زاده</div><p className="mt-2 leading-7 text-white/70">دبیر علوم تجربی؛ این آموزش برای ارائه و تدریس فصل «مخلوط و جداسازی مواد» تهیه شده است.</p></div>
          <div className="glass rounded-3xl p-6"><div className="text-sm text-emerald-300">تهیه‌کننده و سازنده</div><div className="mt-2 text-2xl font-extrabold">علی حاجیان</div><p className="mt-2 leading-7 text-white/70">طراحی و ساخت موشن‌گرافیک، شبیه‌سازی آزمایش‌ها، فرمول‌ها و وب‌سایت پخش و خروجی MP4.</p></div>
        </div>
        <div className="glass mt-5 rounded-3xl p-6">
          <div className="mb-3 font-bold">سرفصل‌های آموزش</div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {tl.chapters.filter((c) => c.def.num > 0 && c.def.num < 12).map((c) => (
              <button key={c.def.num} onClick={() => goto(c.start)} className="flex cursor-pointer items-center gap-3 rounded-xl bg-white/5 px-3 py-2 text-right hover:bg-white/10">
                <span className="grid h-8 w-8 place-items-center rounded-full text-sm font-extrabold text-slate-900" style={{ background: c.def.accent }}>{fa(c.def.num)}</span>
                <span className="text-sm">{c.def.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <footer className="border-t border-white/10 py-8 text-center text-sm text-white/50">
        مخلوط و جداسازی مواد · علوم تجربی پایهٔ هشتم · دبیر: آقای موسوی‌زاده · طراح و سازنده: علی حاجیان
      </footer>
    </div>
  );
}

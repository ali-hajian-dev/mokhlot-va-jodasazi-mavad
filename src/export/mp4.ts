// تولید واقعی فایل MP4 (H.264 + AAC) با WebCodecs و mp4-muxer، به‌صورت فریم‌به‌فریم و مرحله‌ای
import { Muxer, ArrayBufferTarget, StreamTarget } from 'mp4-muxer';
import { Timeline, renderFrame } from '../engine/scene';
import { W, H } from '../engine/core';
import { loadFonts } from '../engine/player';
import { SR, renderAudio } from '../audio/music';

export interface ExportOpts {
  width: number;
  height: number;
  fps: number;
  bitrate: number;
  start: number;
  end: number;
  audio: boolean;
  signal: { cancelled: boolean };
  onProgress: (p: number, info: string, canvas: HTMLCanvasElement) => void;
}

const tick = () =>
  new Promise<void>((r) => {
    const mc = new MessageChannel();
    mc.port1.onmessage = () => r();
    mc.port2.postMessage(0);
  });

export function webCodecsSupported() {
  return typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined';
}

export async function exportMp4(tl: Timeline, o: ExportOpts): Promise<{ blob: Blob; audio: boolean; cleanup: () => void }> {
  if (!webCodecsSupported()) throw new Error('مرورگر شما از WebCodecs پشتیبانی نمی‌کند. لطفاً از نسخهٔ جدید Chrome، Edge یا Safari استفاده کنید.');
  await loadFonts();
  const { width, height, fps } = o;
  const dur = o.end - o.start;
  const nFrames = Math.ceil(dur * fps);
  // انتخاب کدک
  let codec = '';
  for (const cd of ['avc1.640033', 'avc1.64002A', 'avc1.4D002A', 'avc1.42E02A', 'avc1.64001F', 'avc1.42E01F']) {
    try {
      const r = await VideoEncoder.isConfigSupported({ codec: cd, width, height, bitrate: o.bitrate, framerate: fps });
      if (r.supported) {
        codec = cd;
        break;
      }
    } catch {
      /* next */
    }
  }
  if (!codec) throw new Error('رمزگذار H.264 در این مرورگر در دسترس نیست. مرورگر Chrome یا Edge را امتحان کنید.');
  let useAudio = false;
  if (o.audio && typeof AudioEncoder !== 'undefined' && typeof AudioData !== 'undefined') {
    try {
      const r = await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 96000 });
      useAudio = !!r.supported;
    } catch {
      useAudio = false;
    }
  }
  // مقصد خروجی: پرونده در OPFS (کم‌مصرف) یا حافظه
  let writable: FileSystemWritableFileStream | null = null;
  let handle: FileSystemFileHandle | null = null;
  let dir: FileSystemDirectoryHandle | null = null;
  let chain: Promise<unknown> = Promise.resolve();
  try {
    dir = await navigator.storage.getDirectory();
    handle = await dir.getFileHandle('mixture-video.mp4', { create: true });
    writable = await (handle as FileSystemFileHandle & { createWritable: () => Promise<FileSystemWritableFileStream> }).createWritable();
  } catch {
    writable = null;
  }
  const mkMuxer = (stream: boolean) =>
    new Muxer({
      target: stream
        ? new StreamTarget({
            onData: (data: Uint8Array, position: number) => {
              chain = chain.then(() => writable!.write({ type: 'write', position, data: data as unknown as ArrayBufferView<ArrayBuffer> }));
            },
            chunked: true,
            chunkSize: 1 << 24,
          } as never)
        : new ArrayBufferTarget(),
      video: { codec: 'avc', width, height },
      ...(useAudio ? { audio: { codec: 'aac', numberOfChannels: 2, sampleRate: SR } } : {}),
      fastStart: stream ? false : 'in-memory',
    } as never);
  let streamed = !!writable;
  let muxer: Muxer<never>;
  try {
    muxer = mkMuxer(streamed) as never;
  } catch {
    streamed = false;
    muxer = mkMuxer(false) as never;
  }
  const cleanup = () => {
    if (dir) dir.removeEntry('mixture-video.mp4').catch(() => {});
  };
  let encError: Error | null = null;
  const venc = new VideoEncoder({ output: (chunk, meta) => (muxer as never as { addVideoChunk: (c: unknown, m: unknown) => void }).addVideoChunk(chunk, meta), error: (e) => (encError = e as Error) });
  venc.configure({ codec, width, height, bitrate: o.bitrate, framerate: fps, latencyMode: 'quality' });
  let aenc: AudioEncoder | null = null;
  if (useAudio) {
    aenc = new AudioEncoder({ output: (chunk, meta) => (muxer as never as { addAudioChunk: (c: unknown, m: unknown) => void }).addAudioChunk(chunk, meta), error: (e) => (encError = e as Error) });
    aenc.configure({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 96000 });
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const starts = tl.scenes.map((s) => s.start);
  let wake: { release: () => Promise<void> } | null = null;
  try {
    wake = await (navigator as never as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request('screen') ?? null;
  } catch {
    wake = null;
  }
  let audioSec = 0;
  const pushAudio = (upToSec: number) => {
    if (!aenc) return;
    while (audioSec < upToSec) {
      const n = Math.min(SR, Math.round((dur - audioSec) * SR));
      if (n <= 0) break;
      const mono = renderAudio(o.start + audioSec, n, starts);
      const data = new Float32Array(n * 2);
      data.set(mono, 0);
      data.set(mono, n);
      const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(audioSec * 1e6), data });
      aenc.encode(ad);
      ad.close();
      audioSec += 1;
    }
  };
  const t0 = performance.now();
  try {
    for (let i = 0; i < nFrames; i++) {
      if (o.signal.cancelled) throw new Error('cancelled');
      if (encError) throw encError;
      const t = o.start + i / fps;
      ctx.setTransform(width / W, 0, 0, height / H, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      renderFrame(ctx, tl, t);
      const frame = new VideoFrame(canvas, { timestamp: Math.round((i * 1e6) / fps), duration: Math.round(1e6 / fps) });
      venc.encode(frame, { keyFrame: i % (fps * 2) === 0 });
      frame.close();
      if (i % fps === 0) pushAudio(Math.floor(i / fps) + 1);
      while (venc.encodeQueueSize > 10 || (aenc && aenc.encodeQueueSize > 40)) await tick();
      if (i % 3 === 0) {
        const p = i / nFrames;
        const el = (performance.now() - t0) / 1000;
        const eta = p > 0.01 ? (el / p) * (1 - p) : 0;
        o.onProgress(p, `فریم ${i} از ${nFrames}` + (eta ? ` · زمان باقی‌مانده حدود ${Math.ceil(eta / 60)} دقیقه` : ''), canvas);
        await tick();
      }
    }
    pushAudio(Math.ceil(dur));
    o.onProgress(0.995, 'در حال نهایی‌کردن فایل MP4 ...', canvas);
    await venc.flush();
    if (aenc) await aenc.flush();
    if (encError) throw encError;
    (muxer as never as { finalize: () => void }).finalize();
    let blob: Blob;
    if (streamed && writable && handle) {
      await chain;
      await writable.close();
      blob = await handle.getFile();
    } else {
      const buf = ((muxer as never as { target: ArrayBufferTarget }).target).buffer;
      blob = new Blob([buf], { type: 'video/mp4' });
    }
    // اعتبارسنجی: سرایند واقعی ftyp
    const head = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    const tag = String.fromCharCode(head[4], head[5], head[6], head[7]);
    if (blob.size < 1000 || tag !== 'ftyp') throw new Error('فایل MP4 معتبر ساخته نشد.');
    return { blob: new Blob([blob], { type: 'video/mp4' }).size ? (streamed ? blob : blob) : blob, audio: useAudio, cleanup };
  } catch (e) {
    try {
      venc.close();
      aenc?.close();
      if (writable) await writable.abort();
    } catch {
      /* noop */
    }
    cleanup();
    throw e;
  } finally {
    wake?.release().catch(() => {});
  }
}

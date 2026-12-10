// Image delivery: originals are fetched from the source once and cached on disk;
// resized variants (previews, device-fit downloads) are made with sharp and cached too.
import 'server-only';
import sharp from 'sharp';
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { DATA_DIR, ON_SERVERLESS } from './db.js';

const ORIG_DIR = resolve(DATA_DIR, 'cache/original');
const SIZED_DIR = resolve(DATA_DIR, 'cache/sized');
// Serverless /tmp is small (about 512 MB) and short-lived; the CDN does the real caching there.
const CACHE_LIMIT_BYTES = Number(process.env.KALEIDO_CACHE_GB || (ON_SERVERLESS ? 0.35 : 3)) * 1024 ** 3;
// Vercel functions can't return a body larger than 4.5 MB.
export const MAX_RESPONSE_BYTES = ON_SERVERLESS ? 4.3 * 1024 * 1024 : Infinity;
const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

type Row = { id: string; source: string; full_url: string; thumb_url: string; file_type: string | null; width: number; height: number; ratio: number };

// Wikimedia serves ready-made scaled copies at these widths. For previews and normal screen sizes
// starting from one of those is much faster than downloading a 30–60 MB camera original.
// Only its standard sizes work: other widths (2560, for one) answer 400.
const COMMONS_WIDTHS = [960, 1280, 1920, 3840];
function scaledSource(row: Row, needWidth: number): { url: string; key: string } | null {
  if (row.source !== 'wikimedia' || !/\/\d+px-/.test(row.thumb_url)) return null;
  const width = COMMONS_WIDTHS.find((x) => x >= needWidth);
  if (!width || width >= row.width) return null;
  return { url: row.thumb_url.replace(/\/\d+px-/, `/${width}px-`), key: `${row.id}@${width}` };
}
const inflight: Map<string, Promise<string>> = ((globalThis as any).__kaleidoInflight ??= new Map());

function ensureDirs() {
  mkdirSync(ORIG_DIR, { recursive: true });
  mkdirSync(SIZED_DIR, { recursive: true });
  // Prune at most every 30 minutes, piggy-backing on requests (no timers in serverless-ish runtimes).
  const g = globalThis as any;
  if (!g.__kaleidoPruned || Date.now() - g.__kaleidoPruned > 30 * 60 * 1000) {
    g.__kaleidoPruned = Date.now();
    setTimeout(pruneCache, 0);
  }
}

function fetchOriginal(row: Row, scaled?: { url: string; key: string } | null) {
  const file = resolve(ORIG_DIR, scaled ? `${scaled.key}.jpg` : `${row.id}.${EXT[row.file_type || ''] || 'jpg'}`);
  const url = scaled ? scaled.url : row.full_url;
  if (existsSync(file)) return Promise.resolve(file);
  if (!inflight.has(file)) {
    const job = (async () => {
      const r = await fetch(url, { headers: { 'User-Agent': 'KaleidoWallpapers/1.0' }, signal: AbortSignal.timeout(90000) });
      if (!r.ok) throw new Error(`source responded ${r.status}`);
      const tmp = `${file}.part`;
      await writeFile(tmp, Buffer.from(await r.arrayBuffer()));
      await rename(tmp, file);
      return file;
    })().finally(() => inflight.delete(file));
    inflight.set(file, job);
  }
  return inflight.get(file)!;
}

export type ImageResult = { file: string; type: string; width: number; height: number };

/** Original, or a smart-cropped resize that never upscales. */
export async function renderImage(row: Row, opts: { w?: number; h?: number; fmt?: 'webp' | 'jpg' }): Promise<ImageResult> {
  ensureDirs();
  let w = Math.min(Math.max(Math.round(opts.w || 0), 0), 8192);
  let h = Math.min(Math.max(Math.round(opts.h || 0), 0), 8192);
  if (!w && !h) return { file: await fetchOriginal(row), type: row.file_type || 'image/jpeg', width: row.width, height: row.height };
  if (w && h) {
    const k = Math.min(1, row.width / w, row.height / h);
    w = Math.round(w * k); h = Math.round(h * k);
  } else if (w) { w = Math.min(w, row.width); h = Math.round(w / row.ratio); }
  else { h = Math.min(h, row.height); w = Math.round(h * row.ratio); }
  const format = opts.fmt === 'webp' ? 'webp' : 'jpg';
  const file = resolve(SIZED_DIR, `${row.id}_${w}x${h}.${format}`);
  if (!existsSync(file)) {
    // A cover-crop to w×h needs a source at least this wide.
    const needWidth = Math.ceil(Math.max(w, h * row.ratio));
    const scaled = scaledSource(row, needWidth);
    // If the scaled copy is refused, fall back to the full original.
    const original = await fetchOriginal(row, scaled).catch((e) => (scaled ? fetchOriginal(row) : Promise.reject(e)));
    const tmp = `${file}.${process.pid}.part`;
    // Step the quality down only if the result would be too big to send (serverless limit).
    for (const quality of format === 'webp' ? [82, 74, 66] : [92, 85, 78, 70]) {
      const img = sharp(original).rotate().resize(w, h, { fit: 'cover', position: sharp.strategy.attention });
      const info = await (format === 'webp' ? img.webp({ quality }) : img.jpeg({ quality, mozjpeg: true })).toFile(tmp);
      if (info.size <= MAX_RESPONSE_BYTES) break;
    }
    await rename(tmp, file);
  }
  return { file, type: format === 'webp' ? 'image/webp' : 'image/jpeg', width: w, height: h };
}

/** Keep the disk cache bounded: drop the least recently used files once it passes the limit. */
export function pruneCache() {
  try {
    const files = [ORIG_DIR, SIZED_DIR].flatMap((dir) => readdirSync(dir).map((f) => {
      const p = resolve(dir, f);
      const s = statSync(p);
      return { p, size: s.size, used: s.atimeMs };
    }));
    let total = files.reduce((n, f) => n + f.size, 0);
    for (const f of files.sort((a, b) => a.used - b.used)) {
      if (total <= CACHE_LIMIT_BYTES) break;
      try { unlinkSync(f.p); total -= f.size; } catch { /* in use — skip */ }
    }
  } catch { /* cache folder not there yet */ }
}

export const fileSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'wallpaper';

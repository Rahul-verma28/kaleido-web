// Browser-side helpers: calling the API, building image URLs, formatting.
import type { ListParams, ListResult, Suggestion } from './types';

async function get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params || {})) if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  const query = qs.toString();
  let res: Response;
  try {
    res = await fetch(`/api${path}${query ? `?${query}` : ''}`);
  } catch {
    throw new Error('Can’t reach Kaleido right now. Check your connection and try again.');
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error || `Server error (${res.status})`);
  }
  return res.json();
}

export const api = {
  list: (params: ListParams) => get<ListResult>('/wallpapers', params),
  suggest: (q: string) => get<{ suggestions: Suggestion[] }>('/suggest', { q }),
};

/** URL of a resized (or original) image. With `dl` the server sends it as a file download. */
export function imageUrl(id: string, opts: { w?: number; h?: number; dl?: boolean; fmt?: 'webp' | 'jpg' } = {}) {
  const qs = new URLSearchParams();
  if (opts.w) qs.set('w', String(Math.round(opts.w)));
  if (opts.h) qs.set('h', String(Math.round(opts.h)));
  if (opts.fmt) qs.set('fmt', opts.fmt);
  if (opts.dl) qs.set('dl', '1');
  const query = qs.toString();
  return `/api/wallpapers/${encodeURIComponent(id)}/image${query ? `?${query}` : ''}`;
}

const slugify = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/**
 * Wallpaper page address with the words people search for in it:
 * /w/crimson-spider-man-4k-wallpaper--wallhaven-96w8e8. Only the part after "--" is the id.
 */
export function wallPath(w: { id: string; title: string; width: number; height: number }) {
  const slug = slugify(`${w.title} ${resLabel(w.width, w.height)} wallpaper`).slice(0, 72).replace(/-+$/, '');
  return `/w/${slug}--${w.id}`;
}

/** The wallpaper id inside a /w/[id] segment (keyword URL or the old bare id). */
export function idFromParam(param: string) {
  const s = decodeURIComponent(param);
  const i = s.lastIndexOf('--');
  return i >= 0 ? s.slice(i + 2) : s;
}

export function resLabel(w: number, h: number) {
  const px = w * h;
  if (px >= 7680 * 4320) return '8K';
  if (px >= 5120 * 2880) return '5K';
  if (px >= 3840 * 2160 || w >= 3840) return '4K';
  if (px >= 2560 * 1440) return '2K';
  return 'HD';
}

export function formatBytes(n: number | null) {
  if (!n) return '';
  return n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}

export function formatCount(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);
}

/** Start a download without leaving the page. */
export function downloadFile(url: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = '';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** A soft mesh built from a wallpaper's own colours — shown before the image arrives. */
export function paletteBackground(colors: string[]): string {
  const c = colors.length ? colors : ['#1c1c28', '#14141d'];
  const at = (i: number) => c[i % c.length];
  return [
    `radial-gradient(120% 90% at 0% 0%, ${at(0)} 0%, transparent 60%)`,
    `radial-gradient(110% 90% at 100% 10%, ${at(1)} 0%, transparent 55%)`,
    `radial-gradient(120% 100% at 80% 100%, ${at(2)} 0%, transparent 60%)`,
    `radial-gradient(100% 90% at 0% 100%, ${at(3)} 0%, transparent 55%)`,
    at(4),
  ].join(',');
}

/** Clamp extreme shapes so one ultrawide or very tall image can't wreck the grid. */
export const cardRatio = (w: { ratio: number }) => Math.min(Math.max(w.ratio, 0.5), 2.2);

// Wallhaven — public JSON API (https://wallhaven.cc/help/api). No key needed for SFW search.
// Limit is 45 requests/minute, so every call goes through one throttled queue.
import { normalizeTag } from '../lib/tagging.js';

const API = 'https://wallhaven.cc/api/v1';
const GAP_MS = 1450;
let last = 0;

async function call(path, params = {}) {
  const url = new URL(API + path);
  for (const [k, v] of Object.entries(params)) if (v != null) url.searchParams.set(k, v);
  if (process.env.WALLHAVEN_API_KEY) url.searchParams.set('apikey', process.env.WALLHAVEN_API_KEY);
  for (let attempt = 0; attempt < 5; attempt++) {
    const wait = last + GAP_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    let res;
    try {
      res = await fetch(url, { headers: { 'User-Agent': 'kaleido-collector/1.0' }, signal: AbortSignal.timeout(30000) });
    } catch (e) {
      if (attempt === 4) throw e;
      continue;
    }
    if (res.status === 429) { await new Promise((r) => setTimeout(r, 20000)); continue; }
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`wallhaven ${res.status} for ${url.pathname}`);
    return res.json();
  }
  throw new Error('wallhaven: rate limited too many times');
}

function normalize(w) {
  return {
    source: 'wallhaven',
    sourceId: w.id,
    sourceUrl: w.url,
    originUrl: w.source && !w.source.includes('whvn.cc') ? w.source : null,
    author: w.uploader?.username || null,
    authorUrl: w.uploader ? `https://wallhaven.cc/user/${w.uploader.username}` : null,
    license: 'Unknown — see source',
    width: w.dimension_x,
    height: w.dimension_y,
    fileSize: w.file_size,
    fileType: w.file_type,
    fullUrl: w.path,
    thumbUrl: w.thumbs.original,
    colors: w.colors || [],
    popularity: w.favorites || 0,
    views: w.views || 0,
    createdAt: w.created_at,
    sourceTags: (w.tags || []).map((t) => normalizeTag(t.name)).filter(Boolean),
  };
}

export const wallhaven = {
  name: 'wallhaven',
  enabled: () => true,
  canEnrich: true,

  /** sorting: 'favorites' (all-time best) or 'toplist' (best of the past week, for daily runs). */
  async search(query, { orientation, page, sorting = 'favorites', categories = '100' }) {
    const json = await call('/search', {
      q: query,
      categories,                 // '100' general, '010' anime
      purity: '100',              // SFW only
      sorting,
      topRange: sorting === 'toplist' ? '1w' : undefined,
      order: 'desc',
      ratios: orientation === 'portrait' ? 'portrait' : 'landscape',
      atleast: orientation === 'portrait' ? '1080x1920' : '1920x1080',
      page,
    });
    return (json?.data || []).map(normalize);
  },

  /** Fetch the real, human-written tags + uploader for one wallpaper. */
  async detail(sourceId) {
    const json = await call(`/w/${sourceId}`);
    return json?.data ? normalize(json.data) : null;
  },
};

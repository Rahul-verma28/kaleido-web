// Every read of the wallpaper library. Server components call these directly;
// the /api route handlers wrap them for the desktop and Android apps.
import 'server-only';
import { getDb, READ_ONLY } from './db.js';
import { CATEGORIES, CATEGORY_BY_SLUG, COLORS, DEVICES, RESOLUTIONS } from './catalog.js';
import type { Featured, ListParams, ListResult, Meta, Suggestion, Wallpaper, WallpaperDetail } from './types';

type Row = Record<string, any>;
type Device = { label: string; where: string; target: [number, number] };
const devices = DEVICES as Record<string, Device>;
const categoryBySlug = CATEGORY_BY_SLUG as Record<string, { name: string }>;
const resolutions = RESOLUTIONS as Record<string, number>;

// Tags that describe the file rather than the picture — hidden from "popular tags" and "related".
const GENERIC_TAGS = ['hd', '2k', '4k', '5k', '8k', 'desktop', 'mobile', 'portrait', 'landscape', 'phone', 'ultrawide',
  'photo', 'photography', 'women', 'anime', 'anime girls', 'model',
  ...COLORS.map((c) => c.name), ...CATEGORIES.map((c) => c.slug),
  ...CATEGORIES.flatMap((c) => c.name.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2))];
const GENERIC_SQL = GENERIC_TAGS.map((t) => `'${t.replace(/'/g, "''")}'`).join(',');

// Showcase picks (hero wall, wallpaper of the day, theme covers) stay scenic.
const SCENIC = `NOT EXISTS (SELECT 1 FROM wallpaper_tags pt WHERE pt.wallpaper_id = w.id AND pt.tag IN
  ('women', 'anime girls', 'anime', 'model', 'girl', 'people', 'face', 'portrait display', 'original characters', 'looking at viewer'))`;
// Freely licensed images only: Wikimedia Commons, Pexels and Unsplash. GFDL is left out because it
// asks for the full licence text to travel with every copy. The Google Play app build uses this.
const LICENSED_SQL = "w.source IN ('wikimedia', 'pexels', 'unsplash') AND COALESCE(w.license, '') NOT LIKE 'GFDL%'";
const MIN_THEME = 20; // themes with fewer licensed pictures are hidden in licensed mode

/** `?licensed=1` on any API call. */
export const wantsLicensed = (req: Request) => new URL(req.url).searchParams.get('licensed') === '1';

const PHOTO_SQL = "EXISTS (SELECT 1 FROM wallpaper_tags ph WHERE ph.wallpaper_id = w.id AND ph.tag = 'photography')";

const SORTS: Record<string, string> = {
  popular: 'w.popularity DESC, w.id',
  new: 'w.created_at DESC, w.id',
  trending: "(w.popularity + w.downloads * 25.0) / (julianday('now') - julianday(COALESCE(w.created_at, w.added_at)) + 45) DESC, w.id",
  downloads: 'w.downloads DESC, w.popularity DESC, w.id',
  largest: 'w.width * w.height DESC, w.id',
};

export function present(row: Row): Wallpaper {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    categoryName: categoryBySlug[row.category]?.name || row.category,
    width: row.width,
    height: row.height,
    ratio: row.ratio,
    orientation: row.orientation,
    colors: JSON.parse(row.colors),
    tags: row.tags ? row.tags.split(',') : [],
    thumb: row.thumb_url,
    fileSize: row.file_size,
    fileType: row.file_type,
    source: row.source,
    sourceUrl: row.source_url,
    originUrl: row.origin_url,
    author: row.author,
    authorUrl: row.author_url,
    license: row.license,
    likes: row.popularity,
    downloads: row.downloads,
    createdAt: row.created_at,
  };
}

/** "neon cit" -> "neon"* AND "cit"* (prefix match on every word) */
function ftsQuery(q: string) {
  const words = q.toLowerCase().match(/[a-z0-9]+/g) || [];
  return words.slice(0, 8).map((w) => `"${w}"*`).join(' AND ');
}

/** Read list parameters from a URL query (API) or page searchParams. */
export function parseListParams(get: (key: string) => string | null | undefined): ListParams {
  const s = (k: string) => get(k) || undefined;
  const n = (k: string) => (get(k) ? Number(get(k)) : undefined);
  return {
    q: s('q'), category: s('category'), style: s('style'), device: s('device'), color: s('color'), tag: s('tag'),
    res: s('res'), sort: s('sort'), seed: n('seed'), ids: s('ids'), limit: n('limit'), page: n('page'),
    licensed: get('licensed') === '1',
  };
}

export function listWallpapers(p: ListParams): ListResult {
  const db = getDb();
  const limit = Math.min(Math.max(Number(p.limit) || 30, 1), p.ids ? 200 : 60);
  const page = Math.max(Number(p.page) || 1, 1);
  const where: string[] = [];
  const params: (string | number)[] = [];
  let from = 'wallpapers w';
  let order = SORTS[p.sort || 'trending'] || SORTS.trending;

  const match = ftsQuery(String(p.q || ''));
  if (match) {
    from = 'wallpapers_fts f JOIN wallpapers w ON w.id = f.id';
    where.push('wallpapers_fts MATCH ?');
    params.push(match);
    if (!p.sort) order = 'bm25(wallpapers_fts, 0, 4, 8, 3, 2, 1), w.popularity DESC';
  }
  if (p.ids) {
    const list = String(p.ids).split(',').slice(0, 200);
    where.push(`w.id IN (${list.map(() => '?').join(',')})`);
    params.push(...list);
  }
  if (p.category && categoryBySlug[p.category]) { where.push('w.category = ?'); params.push(p.category); }
  if (p.device && devices[p.device]) where.push(`(${devices[p.device].where.replaceAll(/\b(ratio|width|height)\b/g, 'w.$1')})`);
  if (p.color && COLORS.some((c) => c.name === p.color)) { where.push("(' ' || w.color_names || ' ') LIKE ?"); params.push(`% ${p.color} %`); }
  if (p.tag) { where.push('EXISTS (SELECT 1 FROM wallpaper_tags t WHERE t.wallpaper_id = w.id AND t.tag = ?)'); params.push(String(p.tag).toLowerCase()); }
  if (p.licensed) where.push(LICENSED_SQL);
  if (p.style === 'photo') where.push(PHOTO_SQL);
  else if (p.style === 'art') where.push(`NOT ${PHOTO_SQL}`);
  if (p.res && resolutions[p.res]) { where.push('w.width * w.height >= ?'); params.push(resolutions[p.res]); }
  if (p.sort === 'random') {
    // Seeded shuffle so paging stays stable for one visit.
    const seed = (Math.abs(Number(p.seed) || 1) % 9973) + 7;
    order = `(w.rowid * ${seed}) % 9973, w.id`;
  }

  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM ${from} ${clause}`).get(...params) as Row).n as number;
  const rows = db.prepare(`SELECT w.* FROM ${from} ${clause} ORDER BY ${order} LIMIT ? OFFSET ?`)
    .all(...params, limit, (page - 1) * limit) as Row[];
  return { total, page, limit, hasMore: page * limit < total, items: rows.map(present) };
}

export function getWallpaper(id: string, licensed = false): WallpaperDetail | null {
  const db = getDb();
  const only = licensed ? `AND ${LICENSED_SQL}` : '';
  const row = db.prepare(`SELECT * FROM wallpapers w WHERE id = ? ${only}`).get(id) as Row | undefined;
  if (!row) return null;
  let related = db.prepare(`
    SELECT w.*, COUNT(*) AS shared FROM wallpaper_tags a
    JOIN wallpaper_tags b ON b.tag = a.tag AND b.wallpaper_id != a.wallpaper_id
    JOIN wallpapers w ON w.id = b.wallpaper_id
    WHERE a.wallpaper_id = ? AND a.tag NOT IN (${GENERIC_SQL}) ${only}
    GROUP BY w.id ORDER BY shared DESC, (w.orientation = ?) DESC, w.popularity DESC LIMIT 12`).all(row.id, row.orientation) as Row[];
  if (related.length < 12) {
    const have = new Set([row.id, ...related.map((r) => r.id)]);
    const more = (db.prepare(`SELECT * FROM wallpapers w WHERE category = ? ${only} ORDER BY (orientation = ?) DESC, popularity DESC LIMIT 30`)
      .all(row.category, row.orientation) as Row[]).filter((r) => !have.has(r.id));
    related = related.concat(more.slice(0, 12 - related.length));
  }
  return { ...present(row), related: related.map(present) };
}

/** Raw row, for the image route (needs the source URL, which the public shape hides). */
export function getWallpaperRow(id: string) {
  return getDb().prepare('SELECT * FROM wallpapers WHERE id = ?').get(id) as Row | undefined;
}

export function countDownload(id: string) {
  // The serverless snapshot is read-only, so downloads aren't counted there.
  if (READ_ONLY) return;
  getDb().prepare('UPDATE wallpapers SET downloads = downloads + 1 WHERE id = ?').run(id);
}

export function getMeta(licensed = false): Meta {
  const db = getDb();
  const only = licensed ? `AND ${LICENSED_SQL}` : '';
  const counts = Object.fromEntries((db.prepare(`SELECT category, COUNT(*) AS n FROM wallpapers w WHERE 1 ${only} GROUP BY category`).all() as Row[])
    .map((r) => [r.category, r.n]));
  const cover = db.prepare(`SELECT * FROM wallpapers w WHERE category = ? AND orientation = 'landscape' AND ${SCENIC} ${only} ORDER BY popularity DESC LIMIT 3`);
  const categories = CATEGORIES.filter((c) => counts[c.slug] >= (licensed ? MIN_THEME : 1)).map((c) => ({
    slug: c.slug, name: c.name, blurb: c.blurb, photo: Boolean((c as { photo?: boolean }).photo), count: counts[c.slug] as number,
    covers: (cover.all(c.slug) as Row[]).map(present),
  }));
  const tags = db.prepare(`SELECT tag, COUNT(*) AS n FROM wallpaper_tags JOIN wallpapers w ON w.id = wallpaper_id
    WHERE tag NOT IN (${GENERIC_SQL}) ${only} GROUP BY tag HAVING n >= 3 ORDER BY n DESC LIMIT 48`).all() as { tag: string; n: number }[];
  const t = db.prepare(`SELECT COUNT(*) AS wallpapers, SUM(downloads) AS downloads, SUM(width * height >= 8294400) AS uhd FROM wallpapers w WHERE 1 ${only}`).get() as Row;
  const photos = (db.prepare(`SELECT COUNT(*) AS n FROM wallpapers w WHERE ${PHOTO_SQL} ${only}`).get() as Row).n;
  return {
    categories,
    tags: tags.map((x) => ({ tag: x.tag, n: x.n })),
    totals: { wallpapers: t.wallpapers, downloads: t.downloads || 0, uhd: t.uhd || 0, photos },
    colors: COLORS,
    devices: Object.entries(devices).map(([id, d]) => ({ id, label: d.label, target: d.target })),
    resolutions: Object.keys(resolutions),
  };
}

export function suggest(raw: string, licensed = false): Suggestion[] {
  const q = raw.toLowerCase().trim();
  if (!q) return [];
  const only = licensed ? `AND ${LICENSED_SQL}` : '';
  const tags = getDb().prepare(`SELECT tag, COUNT(*) AS n FROM wallpaper_tags JOIN wallpapers w ON w.id = wallpaper_id
    WHERE (tag LIKE ? OR tag LIKE ?) ${only} GROUP BY tag ORDER BY (tag LIKE ?) DESC, n DESC LIMIT 8`).all(`${q}%`, `% ${q}%`, `${q}%`) as { tag: string; n: number }[];
  const cats = CATEGORIES.filter((c) => (!licensed || (c as { photo?: boolean }).photo) && c.name.toLowerCase().includes(q)).slice(0, 3);
  return [
    ...cats.map((c) => ({ type: 'category' as const, value: c.slug, label: c.name })),
    ...tags.map((t) => ({ type: 'tag' as const, value: t.tag, label: t.tag, count: t.n })),
  ];
}

export function getFeatured(licensed = false): Featured {
  const db = getDb();
  const only = licensed ? `AND ${LICENSED_SQL}` : '';
  const day = Math.floor(Date.now() / 86400000);
  const pool = db.prepare(`SELECT * FROM wallpapers w WHERE orientation = 'landscape' AND width >= 2560 AND ${SCENIC} ${only}
    ORDER BY popularity DESC LIMIT 120`).all() as Row[];
  const daily = pool.length ? pool[day % pool.length] : null;
  // The hero wall: the best of every category, interleaved so it looks varied.
  const best = db.prepare(`SELECT * FROM wallpapers w WHERE category = ? AND ${SCENIC} ${only} ORDER BY popularity DESC LIMIT 3`);
  const lists = CATEGORIES.map((c) => best.all(c.slug) as Row[]);
  const hero: Row[] = [];
  for (let i = 0; i < 3; i++) for (const l of lists) if (l[i]) hero.push(l[i]);
  return { daily: daily && present(daily), hero: hero.slice(0, 24).map(present) };
}

export function randomWallpaper(device?: string, licensed = false): Wallpaper | null {
  const d = device ? devices[device] : undefined;
  const where = [d?.where.replaceAll(/\b(ratio|width|height)\b/g, 'w.$1'), licensed && LICENSED_SQL].filter(Boolean);
  const row = getDb().prepare(`SELECT * FROM wallpapers w ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY RANDOM() LIMIT 1`).get() as Row | undefined;
  return row ? present(row) : null;
}

/** Every wallpaper id + date, for the sitemap. */
export function allWallpaperIds() {
  return getDb().prepare('SELECT id, title, width, height, COALESCE(added_at, created_at) AS at FROM wallpapers ORDER BY rowid').all() as
    { id: string; title: string; width: number; height: number; at: string }[];
}

export function popularTags(limit = 200) {
  return getDb().prepare(`SELECT tag, COUNT(*) AS n FROM wallpaper_tags WHERE tag NOT IN (${GENERIC_SQL})
    GROUP BY tag HAVING n >= 5 ORDER BY n DESC LIMIT ?`).all(limit) as { tag: string; n: number }[];
}

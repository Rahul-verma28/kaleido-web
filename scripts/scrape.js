#!/usr/bin/env node
// Kaleido collector — pulls wallpapers from source APIs, tags them and stores them in SQLite.
//
//   node scripts/scrape.js                       collect every category from every enabled source
//   node scripts/scrape.js --category 3d,space   only these categories
//   node scripts/scrape.js --pages 3             more pages per search (24 wallpapers per page)
//   node scripts/scrape.js --source wallhaven    only one source
//   node scripts/scrape.js --enrich 300          afterwards fetch real tags for 300 wallpapers
//   node scripts/scrape.js --enrich-only --enrich 500
//   node scripts/scrape.js --recategorize          re-file wallpapers that landed in the wrong theme
//   node scripts/scrape.js --photos-only          only real-world photography searches
//   node scripts/scrape.js --start-page 2 --pages 3   skip pages you already collected
//   node scripts/scrape.js --query "liquid chrome" --category 3d    one custom search
//   node scripts/scrape.js --daily                 the scheduled run: for every theme, one rotating search
//                                                   (a deeper page each day) plus this week's top picks
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb, reindex } from '../lib/db.js';
import { CATEGORIES, CATEGORY_BY_SLUG, refineCategory } from '../lib/catalog.js';
import { colorNames, derivedTags, makeTitle, normalizeTag, orientationOf } from './lib/tagging.js';
import { wallhaven } from './sources/wallhaven.js';
import { pexels, unsplash } from './sources/licensed.js';
import { wikimedia } from './sources/wikimedia.js';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
if (existsSync(resolve(root, '.env'))) process.loadEnvFile(resolve(root, '.env'));

// ---- arguments -----------------------------------------------------------
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
};
const pages = Number(opt('pages', 1));
const startPage = Number(opt('start-page', 1));
const photosOnly = flag('photos-only');
const enrichCount = Number(opt('enrich', 0));
const onlySource = opt('source', null);
const onlyCats = opt('category', null)?.split(',');
const customQuery = opt('query', null);
const daily = flag('daily');
const DAY = Math.floor(Date.now() / 86400000);

const ALL_SOURCES = [wallhaven, wikimedia, pexels, unsplash];
const sources = ALL_SOURCES.filter((s) => s.enabled() && (!onlySource || s.name === onlySource));
const categories = CATEGORIES.filter((c) => !onlyCats || onlyCats.includes(c.slug));

const db = openDb();
const getRow = db.prepare('SELECT * FROM wallpapers WHERE id = ?');
const insert = db.prepare(`
  INSERT INTO wallpapers (id, source, source_id, source_url, origin_url, title, author, author_url, license, category,
    width, height, ratio, orientation, file_size, file_type, full_url, thumb_url, colors, color_names, tags,
    enriched, popularity, views, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
const updateTags = db.prepare(
  'UPDATE wallpapers SET tags = ?, title = ?, author = COALESCE(?, author), author_url = COALESCE(?, author_url), enriched = ? WHERE id = ?');

const stats = { added: 0, merged: 0, skipped: 0, enriched: 0 };

/** Sources that give no palette: sample five colours from the thumbnail (corners + centre). */
async function paletteFromThumb(url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'KaleidoCollector/1.0 (wallpaper library)' }, signal: AbortSignal.timeout(30000) });
    if (!res.ok) return [];
    const { data } = await sharp(Buffer.from(await res.arrayBuffer())).resize(3, 3, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const hex = (i) => '#' + [0, 1, 2].map((c) => data[i * 3 + c].toString(16).padStart(2, '0')).join('');
    return [hex(0), hex(2), hex(8), hex(6), hex(4)];
  } catch { return []; }
}

// Source tags that mean "this is art, not a photograph" even when it came from a photo search.
const NOT_PHOTO = new Set(['painting', 'oil painting', 'artwork', 'digital art', 'illustration', 'drawing', 'anime', 'anime girls', '3d', 'cgi', 'render', 'classic art', 'fantasy art', 'concept art', 'sketch', 'pixel art', 'vector', 'cartoon', 'comics', 'blender', 'video games', 'video game art', 'artstation', 'fan art']);

const isPhotoQuery = (source, query) => Boolean(source.plainQueries) || /\+(photography|macro|aerial|drone|aurorae)/.test(query);

function queriesFor(source, category) {
  if (customQuery) return [customQuery];
  if (source.plainQueries) return category.photoQueries || (source.photoOnly ? [] : category.queries.filter((q) => !q.startsWith('+')));
  const all = [...category.queries, ...(category.queries2 || [])];
  return photosOnly ? all.filter((q) => q.startsWith('+')) : all;
}

/**
 * Which searches to run for one theme. Normal runs: every query, pages start-page..pages.
 * Daily runs: two queries picked by the date (so every query comes round), each one page deeper
 * than the last time it ran, plus the past week's top picks for the first of them.
 */
function searchPlan(source, category) {
  const queries = queriesFor(source, category);
  if (!daily) return queries.map((query) => ({ query, first: startPage, last: pages * (category.weight || 1) }));
  if (!queries.length) return [];
  const picks = [...new Set([queries[DAY % queries.length], queries[(DAY + 1) % queries.length]])];
  const plan = picks.map((query, i) => {
    const round = Math.floor((DAY + i) / queries.length); // how many times this query has run before
    const page = 1 + (round % 25);
    return { query, first: page, last: page };
  });
  if (source.name === 'wallhaven') plan.push({ query: picks[0], first: 1, last: 1, sorting: 'toplist' });
  return plan;
}

async function save(item, searchCategory, query, photo) {
  const category = CATEGORY_BY_SLUG[refineCategory(searchCategory.slug, item.title || '', item.sourceTags)];
  if (!item.width || !item.height || !item.fullUrl || !item.thumbUrl) { stats.skipped++; return; }
  const id = `${item.source}-${item.sourceId}`;
  if (item.colors.length < 3 && !getRow.get(id)) {
    const sampled = await paletteFromThumb(item.thumbUrl);
    if (sampled.length) item.colors = sampled;
  }
  const words = query.split('+').map((q) => q.trim()).filter(Boolean);
  const tags = [...new Set([...derivedTags({ ...item, category, query: null }), ...words.map(normalizeTag),
    ...(photo && !item.sourceTags.some((t) => NOT_PHOTO.has(t)) ? ['photo', 'photography'] : []), ...item.sourceTags])];
  const existing = getRow.get(id);
  if (existing) {
    // Seen before (another search found it): keep it, just widen its tags.
    const merged = [...new Set([...existing.tags.split(','), ...tags])].filter(Boolean).join(',');
    if (merged !== existing.tags) {
      updateTags.run(merged, existing.title, null, null, existing.enriched, id);
      reindex(db, { ...existing, tags: merged });
      stats.merged++;
    }
    return;
  }
  const row = {
    id,
    title: makeTitle({ id, category, colors: item.colors, sourceTags: item.sourceTags, given: item.title }),
    tags: tags.join(','),
    category: category.slug,
    color_names: colorNames(item.colors).join(' '),
    author: item.author,
  };
  insert.run(id, item.source, item.sourceId, item.sourceUrl, item.originUrl, row.title, item.author, item.authorUrl,
    item.license, category.slug, item.width, item.height, item.width / item.height,
    orientationOf(item.width, item.height), item.fileSize, item.fileType, item.fullUrl, item.thumbUrl,
    JSON.stringify(item.colors), row.color_names, row.tags, item.sourceTags.length ? 1 : 0,
    item.popularity, item.views, item.createdAt);
  reindex(db, row);
  stats.added++;
}

async function collect() {
  if (!sources.length) { console.log('No sources enabled.'); return; }
  console.log(`Sources: ${sources.map((s) => s.name).join(', ')}  ·  ${categories.length} categories  ·  ${daily ? 'daily run' : `pages ${startPage}-${pages} per search`}${photosOnly ? " (photos only)" : ""}\n`);
  for (const category of categories) {
    const before = stats.added;
    for (const source of sources) {
      for (const { query, first, last, sorting } of searchPlan(source, category)) {
        const photo = isPhotoQuery(source, query);
        for (const orientation of ['landscape', 'portrait']) {
          for (let page = first; page <= last; page++) {
            try {
              const items = await source.search(query, { orientation, page, sorting, categories: category.wallhavenCategories });
              // Sample missing palettes six at a time, then store.
              const bare = items.filter((it) => it.colors.length < 3 && !getRow.get(`${it.source}-${it.sourceId}`));
              for (let i = 0; i < bare.length; i += 6) {
                await Promise.all(bare.slice(i, i + 6).map(async (it) => { it.colors = await paletteFromThumb(it.thumbUrl); }));
              }
              for (const item of items) await save(item, category, query, photo);
              if (items.length === 0) break;
            } catch (e) {
              console.warn(`  ! ${source.name} "${query}" ${orientation} p${page}: ${e.message}`);
              break;
            }
          }
        }
      }
    }
    console.log(`  ${category.name.padEnd(16)} +${stats.added - before}`);
  }
}

// Search results carry no tags, so this second pass asks the source for the
// real human-written tags of the most popular not-yet-enriched wallpapers.
async function enrich(limit) {
  const rows = db.prepare(
    'SELECT * FROM wallpapers WHERE enriched = 0 AND source = ? ORDER BY popularity DESC LIMIT ?').all('wallhaven', limit);
  console.log(`\nEnriching tags for ${rows.length} wallpapers (about ${Math.ceil(rows.length * 1.5 / 60)} min)…`);
  for (const [i, row] of rows.entries()) {
    try {
      const d = await wallhaven.detail(row.source_id);
      const category = CATEGORY_BY_SLUG[row.category];
      const tags = [...new Set([...row.tags.split(','), ...(d?.sourceTags || [])])].filter(Boolean).join(',');
      const title = makeTitle({ id: row.id, category, colors: JSON.parse(row.colors), sourceTags: d?.sourceTags || [] });
      updateTags.run(tags, title, d?.author ?? null, d?.authorUrl ?? null, 1, row.id);
      reindex(db, { ...row, tags, title, author: d?.author || row.author });
      stats.enriched++;
    } catch (e) {
      console.warn(`  ! ${row.id}: ${e.message}`);
    }
    if ((i + 1) % 50 === 0) console.log(`  ${i + 1}/${rows.length}`);
  }
}

// Move wallpapers that ended up in the wrong place (e.g. wildlife found by a landscape search).
function recategorize() {
  const rows = db.prepare('SELECT id, title, category, tags FROM wallpapers').all();
  const move = db.prepare('UPDATE wallpapers SET category = ? WHERE id = ?');
  const moved = {};
  db.exec('BEGIN');
  for (const r of rows) {
    const next = refineCategory(r.category, r.title, r.tags.split(','));
    if (next !== r.category) {
      move.run(next, r.id);
      const tags = [...new Set([...r.tags.split(','), next])].join(',');
      db.prepare('UPDATE wallpapers SET tags = ? WHERE id = ?').run(tags, r.id);
      reindex(db, { ...db.prepare('SELECT * FROM wallpapers WHERE id = ?').get(r.id), tags });
      moved[`${r.category} → ${next}`] = (moved[`${r.category} → ${next}`] || 0) + 1;
    }
  }
  db.exec('COMMIT');
  console.log('Re-filed:', Object.keys(moved).length ? moved : 'nothing to move');
}

const started = Date.now();
if (flag('recategorize')) recategorize();
if (!flag('enrich-only') && !flag('recategorize')) await collect();
if (enrichCount > 0) await enrich(enrichCount);
const total = db.prepare('SELECT COUNT(*) AS n FROM wallpapers').get().n;
console.log(`\nDone in ${Math.round((Date.now() - started) / 1000)}s — added ${stats.added}, widened ${stats.merged}, enriched ${stats.enriched}, skipped ${stats.skipped}. Library: ${total} wallpapers.`);
db.close();

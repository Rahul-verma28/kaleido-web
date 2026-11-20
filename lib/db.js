// Shared SQLite layer used by both the API server and the collector script.
// Uses Node's built-in `node:sqlite` (Node 22.13+), so there is nothing native to compile.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

// Run everything (Next.js and the collector) from the site/ folder, or set KALEIDO_DATA.
export const DATA_DIR = process.env.KALEIDO_DATA || resolve(process.cwd(), 'data');
export const DB_PATH = resolve(DATA_DIR, 'kaleido.db');

let shared;
/** One connection per process (Next.js re-imports modules in dev, so keep it on globalThis). */
export function getDb() {
  shared ??= globalThis.__kaleidoDb ??= openDb();
  return shared;
}

export function openDb() {
  mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;

    CREATE TABLE IF NOT EXISTS wallpapers (
      id            TEXT PRIMARY KEY,          -- "<source>-<source_id>"
      source        TEXT NOT NULL,
      source_id     TEXT NOT NULL,
      source_url    TEXT,                      -- page on the source site (attribution)
      origin_url    TEXT,                      -- where the uploader says it came from
      title         TEXT NOT NULL,
      author        TEXT,
      author_url    TEXT,
      license       TEXT,
      category      TEXT NOT NULL,
      width         INTEGER NOT NULL,
      height        INTEGER NOT NULL,
      ratio         REAL NOT NULL,
      orientation   TEXT NOT NULL,             -- landscape | portrait | square
      file_size     INTEGER,
      file_type     TEXT,
      full_url      TEXT NOT NULL,
      thumb_url     TEXT NOT NULL,
      colors        TEXT NOT NULL DEFAULT '[]',-- JSON array of hex strings
      color_names   TEXT NOT NULL DEFAULT '',  -- space separated buckets: "blue black"
      tags          TEXT NOT NULL DEFAULT '',  -- comma separated, denormalised for display
      enriched      INTEGER NOT NULL DEFAULT 0,
      popularity    INTEGER NOT NULL DEFAULT 0,
      views         INTEGER NOT NULL DEFAULT 0,
      downloads     INTEGER NOT NULL DEFAULT 0,
      created_at    TEXT,
      added_at      TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_w_category ON wallpapers(category);
    CREATE INDEX IF NOT EXISTS idx_w_orientation ON wallpapers(orientation);
    CREATE INDEX IF NOT EXISTS idx_w_popularity ON wallpapers(popularity DESC);
    CREATE INDEX IF NOT EXISTS idx_w_created ON wallpapers(created_at DESC);

    CREATE TABLE IF NOT EXISTS wallpaper_tags (
      wallpaper_id TEXT NOT NULL,
      tag          TEXT NOT NULL,
      PRIMARY KEY (wallpaper_id, tag)
    ) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS idx_wt_tag ON wallpaper_tags(tag);

    CREATE VIRTUAL TABLE IF NOT EXISTS wallpapers_fts USING fts5(
      id UNINDEXED, title, tags, category, color_names, author,
      tokenize = 'porter unicode61'
    );
  `);
  return db;
}

/** Rebuild the tag table + full-text row for one wallpaper. */
export function reindex(db, w) {
  db.prepare('DELETE FROM wallpaper_tags WHERE wallpaper_id = ?').run(w.id);
  const ins = db.prepare('INSERT OR IGNORE INTO wallpaper_tags (wallpaper_id, tag) VALUES (?, ?)');
  for (const t of w.tags.split(',').filter(Boolean)) ins.run(w.id, t);
  db.prepare('DELETE FROM wallpapers_fts WHERE id = ?').run(w.id);
  db.prepare(
    'INSERT INTO wallpapers_fts (id, title, tags, category, color_names, author) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(w.id, w.title, w.tags.replaceAll(',', ' , '), w.category, w.color_names, w.author || '');
}

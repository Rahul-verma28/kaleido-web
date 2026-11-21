// Copies the live library (data/kaleido.db) into library/kaleido.db — a compact, single-file,
// read-only snapshot that ships with serverless deployments (Vercel).
// After collecting new wallpapers: npm run snapshot, commit library/kaleido.db, push.
import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const src = resolve(process.cwd(), process.env.KALEIDO_DATA || 'data', 'kaleido.db');
const out = resolve(process.cwd(), 'library/kaleido.db');
if (!existsSync(src)) { console.error(`No library at ${src} — run the collector first.`); process.exit(1); }

mkdirSync(resolve(process.cwd(), 'library'), { recursive: true });
rmSync(out, { force: true });
const db = new DatabaseSync(src);
db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
db.prepare('VACUUM INTO ?').run(out);
db.close();

// Single-file journal mode, so it opens on read-only file systems without -wal/-shm files.
const snap = new DatabaseSync(out);
snap.exec('PRAGMA journal_mode = DELETE');
const n = snap.prepare('SELECT COUNT(*) AS n FROM wallpapers').get().n;
snap.close();
console.log(`Snapshot written: ${out} — ${n} wallpapers, ${(statSync(out).size / 1048576).toFixed(1)} MB`);

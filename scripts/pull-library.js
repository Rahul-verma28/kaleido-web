// Copies the published snapshot (library/kaleido.db) over the local working library (data/kaleido.db).
// The daily GitHub job adds wallpapers to the snapshot, so run this after `git pull` and before
// collecting on your own computer — otherwise your next `npm run snapshot` would drop what it added.
//   npm run library:pull            (asks nothing; keeps a backup at data/kaleido.backup.db)
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const dataDir = resolve(process.cwd(), process.env.KALEIDO_DATA || 'data');
const src = resolve(process.cwd(), 'library/kaleido.db');
const dest = resolve(dataDir, 'kaleido.db');
if (!existsSync(src)) { console.error(`No snapshot at ${src}`); process.exit(1); }

mkdirSync(dataDir, { recursive: true });
if (existsSync(dest)) copyFileSync(dest, resolve(dataDir, 'kaleido.backup.db'));
for (const extra of ['-wal', '-shm']) rmSync(dest + extra, { force: true });
copyFileSync(src, dest);
console.log(`Working library replaced with the published snapshot: ${dest}`);

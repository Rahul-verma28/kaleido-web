// One-off repair for titles stored before the title-casing fix:
// "DüLmen ... -- 2026 -- 0837" -> "Dülmen ...". Safe to re-run.
import { getDb, reindex } from '../lib/db.js';
import { cleanTitle, titleCase } from './lib/tagging.js';

const db = getDb();
const rows = db.prepare("SELECT * FROM wallpapers WHERE source = 'wikimedia'").all();
const update = db.prepare('UPDATE wallpapers SET title = ? WHERE id = ?');
let changed = 0;
db.exec('BEGIN');
for (const row of rows) {
  // Undo the wrong capital after an accented letter (ü, é, ß…), then strip file-name noise.
  const unbroken = row.title.replace(/(\p{Ll})(\p{Lu})/gu, (m, a, b) => (/[^\x00-\x7F]/.test(a) ? a + b.toLowerCase() : m));
  const next = titleCase(cleanTitle(unbroken)).slice(0, 80);
  if (next.length > 3 && next !== row.title) {
    update.run(next, row.id);
    reindex(db, { ...row, title: next });
    changed++;
  }
}
db.exec('COMMIT');
console.log(`Fixed ${changed} of ${rows.length} photo titles.`);

/* npm run review:import -- <file.csv> [--write]
   Reads a filled-in review sheet. Without --write it only reports what would change. */
import fs from 'node:fs';
import path from 'node:path';
import { loadCoverage, loadSources } from '../lib/content';
import { applyReview } from '../lib/review';

const file = process.argv.slice(2).find((a) => !a.startsWith('--'));
const write = process.argv.includes('--write');
if (!file) { console.error('Usage: npm run review:import -- <file.csv> [--write]'); process.exit(1); }

const res = applyReview(loadCoverage(), fs.readFileSync(file, 'utf8'), new Set(loadSources().map((s) => s.id)));
console.log(`Approved: ${res.approved} · Changed: ${res.changed} · Left for later: ${res.skipped}`);
if (res.errors.length) { console.error(`\n${res.errors.length} row(s) need fixing:`); res.errors.forEach((e) => console.error('  • ' + e)); }
if (write && !res.errors.length) {
  fs.writeFileSync(path.join('data', 'coverage.json'), JSON.stringify(res.coverage, null, 1) + '\n');
  console.log('\ndata/coverage.json updated. Reviewed cells now show on the live site.');
} else if (write) {
  console.error('\nNothing was written: fix the rows above first.'); process.exit(1);
} else {
  console.log('\nDry run only. Add --write to save.');
}

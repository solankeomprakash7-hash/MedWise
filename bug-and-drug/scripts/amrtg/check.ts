/* npm run amrtg:check: downloads every ICMR AMRTG entry page again and lists the entries whose treatment table changed
   since the saved copy in data/amrtg-2025/raw/. It never touches entries.json: review the changes, then run
   `npx tsx scripts/amrtg/extract.ts --fetch` yourself. Needs amrtg.icmr.org.in to be reachable from this machine. */
import fs from 'node:fs';
import path from 'node:path';

const RAW = path.join(process.cwd(), 'data/amrtg-2025/raw');
const META = path.join(process.cwd(), 'data/amrtg-2025/meta.json');
const table = (html: string) => (html.match(/<h1>[\s\S]*?<\/h1>/)?.[0] ?? '') + (html.match(/<table class="guideline-table">[\s\S]*?<\/table>/)?.[0] ?? '');
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

async function main() {
  const files = fs.readdirSync(RAW).filter((f) => /^\d+-\d+\.html$/.test(f));
  const changed: string[] = [];
  for (const f of files) {
    const [c, e] = f.replace('.html', '').split('-');
    const r = await fetch(`https://amrtg.icmr.org.in/section-info/${c}/${e}`);
    if (!r.ok) { changed.push(`${c}.${e}: HTTP ${r.status}`); continue; }
    if (norm(table(await r.text())) !== norm(table(fs.readFileSync(path.join(RAW, f), 'utf8')))) changed.push(`${c}.${e}: table changed`);
  }
  const meta = JSON.parse(fs.readFileSync(META, 'utf8'));
  if (!changed.some((x) => x.includes('HTTP'))) meta.checked_on = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(META, JSON.stringify(meta, null, 2) + '\n');
  console.log(changed.length ? `Changed:\n${changed.join('\n')}` : `No changes in ${files.length} entries.`);
}
main().catch((e) => { console.error(`Could not check: ${e.message}`); process.exit(1); });

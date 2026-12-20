/* ICMR AMRTG 2025 extract (https://amrtg.icmr.org.in).
   Reads the saved pages in data/amrtg-2025/raw/<chapter>-<entry>.html and writes data/amrtg-2025/entries.json.
   With --fetch it first downloads every entry page again (the site must be reachable from this machine).
   Deterministic only: raw cells are copied word for word; parsing is plain text rules, no AI.
   Run: npx tsx scripts/amrtg/extract.ts [--fetch] */
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://amrtg.icmr.org.in';
const ROOT = path.join(process.cwd(), 'data/amrtg-2025');
const RAW = path.join(ROOT, 'raw');
/** Entries per chapter, as listed on the AMRTG dashboard ("Syndromes at a Glance"). */
const COUNTS = [4, 5, 4, 9, 2, 10, 6, 1, 7, 7, 4, 7, 4, 2, 2, 1, 4, 7, 1];

const decode = (s: string) => s
  .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div)>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
  .split('\n').map((l) => l.replace(/[ \t]+/g, ' ').trim()).filter(Boolean).join('\n');

import { findDrugs } from './drugs';

/** Words that look like an antimicrobial name (…cillin, …mycin, …floxacin) but match no drug page. */
const ABX_WORD = /\b(?:[a-z]+(?:cillin|cycline|mycin|micin|floxacin|penem|bactam|azole|planin|vancin|zolid|thromycin|fungin)|ce(?:f|ph)[a-z]+)\b/gi;
/** Class names, not single drugs: never reported as missing pages. */
const CLASS_WORD = /^(?:penicillins?|carbapenems?|cephalosporins?|aminoglycosides?|fluoroquinolones?|macrolides?|tetracyclines?|azoles?|echinocandins?|glycopeptides?)$/i;

/** Split a cell into "Or" options. A "+" (on its own line, or ending/starting a line) joins drugs into one combination;
    a line with no drug continues the option it follows. Two drug lines with no "Or" or "+" between them are ambiguous. */
const OR = '\u0000OR\u0000';
function parse(raw: string) {
  const lines = raw.replace(/\s+(?:Or|OR)\s+/g, `\n${OR}\n`).replace(/\s+(?:Or|OR)$/gm, `\n${OR}`).replace(/^(?:Or|OR|or)\s+/gm, `${OR}\n`)
    .split('\n').map((l) => l.trim()).filter(Boolean).map((l) => (/^(or|OR|Or)$/.test(l) ? OR : l));
  const out: { text: string; drugs: string[] }[] = [];
  let pendingOr = false, ambiguous = false;
  for (const l of lines) {
    if (l === OR) { pendingOr = true; continue; }
    const d = findDrugs(l), cur = out[out.length - 1];
    const joins = !cur || /(\+|\bplus|\band|\bwith)$/i.test(cur.text) || /^(\+|plus\b|and\b|with\b)/i.test(l);
    if (!cur || pendingOr) out.push({ text: l, drugs: d });
    else {
      if (d.length && !joins) ambiguous = true;
      cur.text += ` ${l}`; d.forEach((x) => { if (!cur.drugs.includes(x)) cur.drugs.push(x); });
    }
    pendingOr = false;
  }
  // Names split over two lines ("Piperacillin-" / "tazobactam") only match on the whole option.
  for (const o of out) o.drugs = findDrugs(o.text);
  return { options: out, ambiguous };
}

type Entry = {
  id: string; chapter_no: number; chapter: string; entry_no: number; syndrome: string; type_of_infection: string;
  first_line_raw: string; alternative_raw: string; comments_raw: string;
  first_line: { text: string; drugs: string[] }[]; alternatives: { text: string; drugs: string[] }[];
  annexure_url: string | null; source_url: string; guideline: 'ICMR AMRTG 2025'; accessed_on: string;
  population: 'adult' | 'paediatric'; drugs_mentioned: string[]; unlinked_drugs: string[]; parse_confidence: 'high' | 'low'; low_reasons?: string[];
};

async function main() {
  if (process.argv.includes('--fetch')) {
    fs.mkdirSync(RAW, { recursive: true });
    for (let c = 1; c <= COUNTS.length; c++) for (let e = 1; e <= COUNTS[c - 1]; e++) {
      const r = await fetch(`${SITE}/section-info/${c}/${e}`);
      if (!r.ok) throw new Error(`${c}/${e}: HTTP ${r.status}`);
      fs.writeFileSync(path.join(RAW, `${c}-${e}.html`), await r.text());
    }
  }
  const files = fs.readdirSync(RAW).filter((f) => /^\d+-\d+\.html$/.test(f))
    .sort((a, b) => { const [x, y] = [a, b].map((f) => f.split(/[-.]/).map(Number)); return x[0] - y[0] || x[1] - y[1]; });
  if (!files.length) throw new Error('No raw pages. Run with --fetch where amrtg.icmr.org.in is reachable.');
  // The date the raw pages were downloaded; --fetch moves it to today. File dates are not used (git resets them).
  const META = path.join(ROOT, 'meta.json');
  const meta = fs.existsSync(META) ? JSON.parse(fs.readFileSync(META, 'utf8')) : {};
  if (process.argv.includes('--fetch') || !meta.accessed_on) meta.accessed_on = meta.checked_on = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(META, JSON.stringify(meta, null, 2) + '\n');
  const accessed: string = meta.accessed_on;
  const entries: Entry[] = [];
  const unmatched = new Map<string, Set<string>>();

  for (const f of files) {
    const [c, e] = f.replace('.html', '').split('-').map(Number);
    const html = fs.readFileSync(path.join(RAW, f), 'utf8');
    const chapter = decode(html.match(/Chapter \d+\.\s*([^<]+)<\/span>/)?.[1] ?? '');
    const syndrome = decode(html.match(/<h1>([\s\S]*?)<\/h1>/)?.[1] ?? '').replace(/^\d+\.\d+\s*/, '');
    const annexure = html.match(/href="([^"]*annexure-info[^"]*)"/)?.[1].replace(/%23/g, '#') ?? null;
    const body = html.match(/<table class="guideline-table">[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/)?.[1] ?? '';
    const rows = [...body.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) => decode(x[1])));
    if (!rows.length) entries.push({
      id: `${c}.${e}.0`, chapter_no: c, chapter, entry_no: e, syndrome, type_of_infection: '', first_line_raw: '', alternative_raw: '', comments_raw: '',
      first_line: [], alternatives: [], drugs_mentioned: [], unlinked_drugs: [], annexure_url: annexure, source_url: `${SITE}/section-info/${c}/${e}`, guideline: 'ICMR AMRTG 2025',
      accessed_on: accessed, population: c === 19 ? 'paediatric' : 'adult', parse_confidence: 'low', low_reasons: ['no treatment table on this page (it points to another guideline or gives text only)'],
    });
    rows.forEach((cells, i) => {
      const [type = '', first = '', alt = '', comments = ''] = cells;
      const reasons: string[] = [];
      if (cells.length !== 4) reasons.push(`row has ${cells.length} cells`);
      if ([first, alt].some((x) => /[a-z]{2}[A-Z][a-z]/.test(x))) reasons.push('words run together in the source (missing space or "Or")');
      const pf = parse(first), pa = parse(alt), fl = pf.options, al = pa.options;
      if (pf.ambiguous || pa.ambiguous) reasons.push('two drug lines with no "Or" or "+" between them');
      const rest = { t: '' };
      findDrugs(`${first}\n${alt}`, rest);
      const missing = [...new Set((rest.t.match(ABX_WORD) ?? []).map((w) => w.toLowerCase()).filter((w) => !CLASS_WORD.test(w)))];
      for (const k of missing) { if (!unmatched.has(k)) unmatched.set(k, new Set()); unmatched.get(k)!.add(`${c}.${e}`); }
      if (fl.some((o) => !o.drugs.length) && fl.some((o) => o.drugs.length)) reasons.push('a first-line option names no drug we have a page for');
      const low = reasons.length > 0;
      entries.push({
        id: `${c}.${e}.${i + 1}`, chapter_no: c, chapter, entry_no: e, syndrome, type_of_infection: type,
        first_line_raw: first, alternative_raw: alt, comments_raw: comments,
        first_line: low ? [] : fl, alternatives: low ? [] : al, drugs_mentioned: findDrugs(`${first}\n${alt}`), unlinked_drugs: missing,
        annexure_url: annexure, source_url: `${SITE}/section-info/${c}/${e}`, guideline: 'ICMR AMRTG 2025', accessed_on: accessed,
        population: c === 19 || /neonat|child|paediatric|pediatric|infant/i.test(`${syndrome} ${type}`) ? 'paediatric' : 'adult',
        parse_confidence: low ? 'low' : 'high', ...(low ? { low_reasons: [...new Set(reasons)] } : {}),
      });
    });
  }
  fs.writeFileSync(path.join(ROOT, 'entries.json'), JSON.stringify(entries, null, 2) + '\n');
  fs.writeFileSync(path.join(ROOT, 'unmatched-drugs.json'), JSON.stringify(Object.fromEntries([...unmatched].sort().map(([k, v]) => [k, [...v]])), null, 2) + '\n');
  const lowN = entries.filter((x) => x.parse_confidence === 'low').length;
  console.log(`${files.length} pages, ${entries.length} rows, ${lowN} low confidence, ${unmatched.size} drug words with no page`);
}
main().catch((e) => { console.error(e.message); process.exit(1); });

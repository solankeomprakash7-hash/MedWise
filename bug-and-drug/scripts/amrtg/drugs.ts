/* Drug-name matching for the AMRTG extract: links names in guideline text to our drug pages (data/drugs.json). */
import fs from 'node:fs';
import path from 'node:path';

type Drug = { id: string; name: string; aka?: string };
const drugs: Drug[] = ['data/drugs.json', 'data/other-drugs.json'].flatMap((f) => JSON.parse(fs.readFileSync(path.join(process.cwd(), f), 'utf8')));
/** Name → slug, longest names first so "piperacillin-tazobactam" wins over "piperacillin". */
const NAMES = drugs.flatMap((d) => [d.name, d.name.replace(/\s*\(.*\)/, ''), ...(d.aka ? d.aka.split(/[,;/]/) : [])].map((n) => [n.trim().toLowerCase(), d.id] as const))
  .filter(([n]) => n.length > 3).sort((a, b) => b[0].length - a[0].length);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function findDrugs(text: string, rest?: { t: string }): string[] {
  let t = ` ${text.toLowerCase().replace(/[‐-–—]/g, '-')} `
    // Same combination, written differently in the guideline.
    .replace(/amoxicillin\s*(?:-|\+|\/|with|and)?\s*clavulan(?:ic\s*acid|ate)/g, 'amoxicillin-clavulanate')
    .replace(/sulfamethoxazole\s*\/\s*trim\s*ethoprim/g, 'co-trimoxazole');
  const out: string[] = [];
  for (const [n, id] of NAMES) {
    const re = new RegExp(`(^|[^a-z])${esc(n).replace(/-|\s/g, '\\s*[-/+]?\\s*')}([^a-z]|$)`);
    if (re.test(t)) { if (!out.includes(id)) out.push(id); t = t.replace(new RegExp(re, 'g'), ' '); }
  }
  if (rest) rest.t = t;
  return out;
}

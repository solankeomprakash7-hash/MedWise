/* Compares Ward mode (data/ward/pathways.json) with the ICMR AMRTG 2025 extract (data/amrtg-2025/entries.json)
   and writes data/amrtg-2025/diff-report.md for the owner to check. Changes nothing in the app.
   Run: npx tsx scripts/amrtg/diff-report.ts */
import fs from 'node:fs';
import path from 'node:path';
import { findDrugs } from './drugs';

const read = (f: string) => JSON.parse(fs.readFileSync(path.join(process.cwd(), f), 'utf8'));
type Entry = { id: string; accessed_on: string; chapter_no: number; entry_no: number; syndrome: string; type_of_infection: string; first_line_raw: string; source_url: string; population: string; parse_confidence: string; low_reasons?: string[] };
const entries: Entry[] = read('data/amrtg-2025/entries.json');
const byId = new Map(entries.map((e) => [e.id, e]));
const doses: { id: string; drug: string; name: string; dose: string }[] = read('data/ward/doses.json');
const doseBy = new Map(doses.map((d) => [d.id, d]));
type Reg = { dose: string; or?: string }[];
const pathways: { id: string; title: string; levels: { id: string; label: string }[]; plans: Record<string, { variants: { when?: Record<string, unknown>; regimen: Reg }[] }> }[] = read('data/ward/pathways.json');

/** Ward level → the AMRTG row it corresponds to (chapter.entry.row; row 0 = a page with no table). Matched by hand from the titles; null = no AMRTG entry. */
const MAP: Record<string, string | null> = {
  'pneumonia.home': '12.5.1', 'pneumonia.home-comorbid': '12.5.2', 'pneumonia.ward': '12.5.3', 'pneumonia.icu': '12.5.4',
  'copd.no-anthonisen': '12.3.1', 'copd.opd': '12.3.1', 'copd.admitted': '12.3.1',
  'vap.naive': '18.3.1', 'vap.exposed': '18.3.2',
  'urine.asb': null, 'urine.cystitis': '5.1.1', 'urine.pyelo': '5.2.1', 'urine.cauti': '18.6.1', 'urine.urosepsis': '3.4.4',
  'abdomen.appendicitis': '4.5.1', 'abdomen.biliary': '4.4.3', 'abdomen.diverticulitis': '4.6.1', 'abdomen.peritonitis': '4.7.2', 'abdomen.biliary-sepsis': '4.4.4',
  'abdomen.shock': '4.6.2', 'abdomen.sbp': '4.7.1', 'abdomen.liver-abscess': '4.4.1', 'abdomen.tertiary': '18.7.1',
  'skin.cellulitis-mild': '9.3.1', 'skin.cellulitis-iv': '9.3.2', 'skin.cellulitis-deep': '9.3.4', 'skin.nf': '9.4.1',
  'skin.dfi-mild': '9.7.1', 'skin.dfi-moderate': '9.7.2', 'skin.dfi-severe': '9.7.3',
  'meningitis.adult': '2.3.1', 'meningitis.older': '2.3.1', 'meningitis.postop': '2.5.1',
  'sepsis.ca': '3.4.1', 'sepsis.ca-shock': '3.4.2', 'sepsis.ha': '3.4.3',
  'neutropenia.stable': '17.1.1', 'neutropenia.unstable': '17.1.2',
  'enteric.uncomplicated': '3.2.1', 'enteric.complicated': '3.2.2',
  'diarrhoea.no-danger': '4.2.1', 'diarrhoea.danger': '4.2.2', 'diarrhoea.cdi': '18.5.0',
  'ent.throat-viral': '7.2.1', 'ent.throat-persisting': null, 'ent.sinus-early': '7.3.1', 'ent.sinus-bacterial': '7.3.1', 'ent.otitis-media': '7.4.1',
  'ent.otitis-externa': '7.5.1', 'ent.malignant-oe': '7.5.2', 'ent.neck-abscess': '7.6.1', 'ent.neck-abscess-severe': '7.6.2',
  'eye.preseptal': '11.3.1', 'eye.orbital': '11.3.2', 'eye.orbital-intracranial': '11.3.3', 'eye.endophthalmitis': '11.2.1',
  'bone.osteomyelitis': '10.1.2', 'bone.osteo-complicated': '10.1.3', 'bone.septic-arthritis': '10.4.1', 'bone.gonococcal': null,
  'bone.implant': '10.6.1', 'bone.wound': '10.5.2', 'bone.gas-gangrene': '10.3.1',
  'obgyn.septic-abortion': '6.3.1', 'obgyn.septic-abortion-severe': '6.3.2', 'obgyn.chorio': '6.10.1', 'obgyn.chorio-severe': '6.10.2',
  'obgyn.puerperal': '6.8.1', 'obgyn.puerperal-shock': '6.8.2', 'obgyn.pid': '6.6.0',
  'brain.abscess': '2.1.1', 'brain.abscess-unstable': '2.1.2', 'brain.encephalitis': '2.2.1', 'brain.shunt': '2.4.1', 'brain.shunt-sick': '2.4.2',
  'chest.abscess-primary': '12.6.1', 'chest.abscess-secondary': '12.6.2', 'chest.empyema': '12.7.1', 'chest.bronchiectasis-opd': '12.4.1', 'chest.bronchiectasis-ipd': '12.4.2',
  'line.clabsi': '18.4.1', 'line.clabsi-exposed': '18.4.2', 'line.candida': '18.2.1',
  'bites.animal': '14.1.3', 'bites.large-animal': '14.1.4', 'bites.monkey': '14.1.5', 'bites.human-early': '14.1.6', 'bites.human-infected': '14.1.6', 'bites.burn': '15.2.1',
  'dental.gingivitis': '16.1.1', 'dental.periodontitis': '16.1.2', 'dental.complicated': '16.1.3',
};

const cell = (s: string) => s.replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' / ').trim() || '—';
/** The default plan: the variant with no conditions (no allergy, not pregnant, no extra risk). */
function current(pw: string, lv: string) {
  const v = pathways.find((p) => p.id === pw)!.plans[lv]?.variants ?? [];
  const def = v.find((x) => !x.when || !Object.keys(x.when).length) ?? v[v.length - 1];
  if (!def) return { text: '—', drugs: [] as string[] };
  const name = (id: string) => { const d = doseBy.get(id); return d ? `${d.name} ${d.dose}` : id; };
  return {
    text: def.regimen.length ? def.regimen.map((r) => name(r.dose) + (r.or ? ` or ${name(r.or)}` : '')).join(' + ') : 'No antibiotic',
    drugs: [...new Set(def.regimen.map((r) => doseBy.get(r.dose)?.drug).filter(Boolean) as string[])],
  };
}
/** Same when our default drugs equal the drugs of one AMRTG first-line option (or both give no antibiotic). */
function verdict(ours: string[], e: Entry) {
  const opts = e.first_line_raw.split(/\n|\s+\bO[Rr]\b\s+/).map((o) => findDrugs(o)).filter((d) => d.length);
  const key = (a: string[]) => [...a].sort().join(',');
  if (!ours.length && !findDrugs(e.first_line_raw).length) return 'Same';
  if (opts.some((o) => key(o) === key(ours))) return 'Same';
  if (key(findDrugs(e.first_line_raw)) === key(ours)) return 'Same';
  const theirs = findDrugs(e.first_line_raw);
  const extra = ours.filter((d) => !theirs.includes(d)), missing = theirs.filter((d) => !ours.includes(d));
  const bits = [extra.length && `we also give ${extra.join(', ')}`, missing.length && `AMRTG also lists ${missing.join(', ')}`].filter(Boolean);
  return `Different${bits.length ? ` (${bits.join('; ')})` : ''}`;
}

const rows: string[] = []; const used = new Set<string>(); const tally = { Same: 0, Different: 0, 'Not in AMRTG': 0 };
for (const p of pathways) for (const l of p.levels) {
  const k = `${p.id}.${l.id}`; const id = MAP[k]; const cur = current(p.id, l.id);
  const e = id ? byId.get(id) : undefined;
  if (id && !e) throw new Error(`${k}: AMRTG row ${id} not found`);
  if (e) used.add(`${e.chapter_no}.${e.entry_no}`);
  const v = e ? (e.first_line_raw ? verdict(cur.drugs, e) : 'Different') : 'Not in AMRTG';
  tally[v.split(' (')[0] as keyof typeof tally]++;
  rows.push(`| ${p.title}: ${l.label} | ${e ? `[${e.id} ${e.syndrome}${e.type_of_infection ? `: ${cell(e.type_of_infection).slice(0, 70)}` : ''}](${e.source_url})` : '—'} | ${cell(cur.text)} | ${e ? (e.first_line_raw ? cell(e.first_line_raw) : e.id.endsWith('.0') ? '_No table on this page_' : '_Empty cell on the page_') : '—'} | **${v.split(' (')[0]}**${v.includes(' (') ? ` (${v.split(' (')[1]}` : ''} |`);
}
const uncovered = [...new Map(entries.filter((e) => e.population === 'adult' && !used.has(`${e.chapter_no}.${e.entry_no}`)).map((e) => [`${e.chapter_no}.${e.entry_no}`, e])).values()];
const low = entries.filter((e) => e.parse_confidence === 'low');
const unmatched: Record<string, string[]> = read('data/amrtg-2025/unmatched-drugs.json');

const md = `# Ward mode vs ICMR AMRTG 2025: check before any change

Generated by \`npx tsx scripts/amrtg/diff-report.ts\` from \`entries.json\` (pages saved ${entries[0].accessed_on}). Nothing in the app has changed yet.

- **Same**: our default first choice uses the same drug(s) as one AMRTG first-line option. Doses are not compared; check them in the raw text.
- **Different**: the drugs differ, or the AMRTG cell is empty. The note in brackets says which drugs differ; often AMRTG simply lists more options (\"Or\") than our default. Each one needs your decision.
- **Not in AMRTG**: no matching AMRTG entry.
- "Current first line" is the default plan (no allergy, not pregnant, no extra risk flag). Allergy and pregnancy variants are not compared.
- Matches between our levels and AMRTG rows were made by hand from the titles. Please check the links.

**Totals:** ${tally.Same} same, ${tally.Different} different, ${tally['Not in AMRTG']} not in AMRTG (out of ${rows.length} Ward levels).

| Current Ward syndrome | Matching AMRTG entry (link) | Current first line | AMRTG first line (raw) | Same / Different / Not in AMRTG |
|---|---|---|---|---|
${rows.join('\n')}

## Adult AMRTG entries Ward mode does not cover (${uncovered.length})

${uncovered.map((e) => `- [${e.chapter_no}.${e.entry_no} ${e.syndrome}](${e.source_url})`).join('\n')}

## Low-confidence rows (${low.length}): kept word for word, no parsed drug list

${low.map((e) => `- [${e.id}](${e.source_url}) ${e.syndrome}${e.type_of_infection ? `: ${cell(e.type_of_infection).slice(0, 60)}` : ''}. ${e.low_reasons!.join('; ')}`).join('\n')}

## Drug names in AMRTG with no Bug & Drug page (${Object.keys(unmatched).length})

${Object.entries(unmatched).map(([k, v]) => `- ${k} (${v.join(', ')})`).join('\n')}
`;
fs.writeFileSync(path.join(process.cwd(), 'data/amrtg-2025/diff-report.md'), md);
console.log(tally, 'uncovered', uncovered.length, 'low', low.length);

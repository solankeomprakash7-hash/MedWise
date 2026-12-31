/* Smart search: turns "ertapenem pseudomonas" or "meropenem kidney" into a direct answer.
   No AI and no wording of its own: every verdict and reason is read from the Spectrum Matrix, everything else is a link. */
import type { Rating } from './schema';
import { DRUG_SHORT, matchSyndrome } from './wardSearch';

export type AnswerData = {
  drugs: { id: string; name: string; words: string[]; /** Position in the matrix; -1 when the drug is not on it */ col: number }[];
  orgs: { id: string; short: string; choice: { id?: string; name: string }[] }[];
  /** One character per drug × organism: P A U C V N, or X for not rated */
  ratings: string;
  reason: number[];
  reasons: string[];
  syndromes: { key: string; name: string; text: string }[];
};
export type Answer =
  | { kind: 'cover'; drug: { id: string; name: string }; rows: { id: string; short: string; rating: Rating | null; reason: string }[] }
  | { kind: 'topic'; drug: { id: string; name: string }; topic: string; href: string }
  | { kind: 'compare'; a: { id: string; name: string }; b: { id: string; name: string } }
  | { kind: 'choice'; org: { id: string; short: string }; drugs: { id?: string; name: string }[] }
  | { kind: 'infection'; list: { key: string; name: string }[] };

const RATING: Record<string, Rating> = { P: 'preferred', A: 'active', U: 'urinary_only', C: 'combination_only', V: 'variable', N: 'not_active' };
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

/** What people call each bug. A common bug also lists its resistant form, because the answer is often different. */
export const ORG_WORDS: [string, string[]][] = [
  ['esbl', ['esbl-e-coli', 'esbl-k-pneumoniae']], ['esbl e coli', ['esbl-e-coli']], ['esbl klebsiella', ['esbl-k-pneumoniae']],
  ['e coli', ['escherichia-coli', 'esbl-e-coli']], ['ecoli', ['escherichia-coli', 'esbl-e-coli']], ['escherichia coli', ['escherichia-coli', 'esbl-e-coli']],
  ['klebsiella', ['klebsiella-pneumoniae', 'esbl-k-pneumoniae']], ['klebsiella pneumoniae', ['klebsiella-pneumoniae', 'esbl-k-pneumoniae']], ['kleb', ['klebsiella-pneumoniae', 'esbl-k-pneumoniae']],
  ['dtr pseudomonas', ['pseudomonas-aeruginosa-dtr']], ['pseudomonas', ['pseudomonas-aeruginosa', 'pseudomonas-aeruginosa-dtr']], ['pseudomonas aeruginosa', ['pseudomonas-aeruginosa', 'pseudomonas-aeruginosa-dtr']], ['pseudo', ['pseudomonas-aeruginosa', 'pseudomonas-aeruginosa-dtr']],
  ['acinetobacter', ['acinetobacter-baumannii', 'crab']], ['acinetobacter baumannii', ['acinetobacter-baumannii', 'crab']], ['crab', ['crab']],
  ['cre', ['cre-kpc', 'cre-oxa-48', 'cre-ndm']], ['ndm', ['cre-ndm']], ['kpc', ['cre-kpc']], ['oxa 48', ['cre-oxa-48']], ['oxa48', ['cre-oxa-48']],
  ['mrsa', ['mrsa']], ['mssa', ['mssa']], ['staph', ['mssa', 'mrsa']], ['staph aureus', ['mssa', 'mrsa']], ['s aureus', ['mssa', 'mrsa']], ['staphylococcus aureus', ['mssa', 'mrsa']], ['staphylococcus', ['mssa', 'mrsa']],
  ['cons', ['coagulase-negative-staphylococci']], ['staph epidermidis', ['coagulase-negative-staphylococci']],
  ['strep', ['streptococcus-pyogenes', 'streptococcus-pneumoniae']], ['streptococcus', ['streptococcus-pyogenes', 'streptococcus-pneumoniae']], ['pneumococcus', ['streptococcus-pneumoniae', 'streptococcus-pneumoniae-pen-r']], ['strep pneumoniae', ['streptococcus-pneumoniae', 'streptococcus-pneumoniae-pen-r']], ['strep pyogenes', ['streptococcus-pyogenes']], ['group a strep', ['streptococcus-pyogenes']], ['gbs', ['streptococcus-agalactiae']],
  ['enterococcus', ['enterococcus-faecalis', 'enterococcus-faecium', 'vre']], ['enterococci', ['enterococcus-faecalis', 'enterococcus-faecium', 'vre']], ['vre', ['vre']], ['listeria', ['listeria-monocytogenes']],
  ['proteus', ['proteus-mirabilis']], ['serratia', ['serratia-marcescens']], ['citrobacter', ['citrobacter-freundii']], ['typhoid', ['salmonella-typhi']], ['salmonella typhi', ['salmonella-typhi']], ['salmonella', ['salmonella-typhi', 'non-typhoidal-salmonella']],
  ['steno', ['stenotrophomonas-maltophilia']], ['stenotrophomonas', ['stenotrophomonas-maltophilia']], ['melioidosis', ['burkholderia-pseudomallei']], ['burkholderia', ['burkholderia-pseudomallei', 'burkholderia-cepacia']],
  ['haemophilus', ['haemophilus-influenzae']], ['h influenzae', ['haemophilus-influenzae']], ['moraxella', ['moraxella-catarrhalis']], ['meningococcus', ['neisseria-meningitidis']], ['gonorrhoea', ['neisseria-gonorrhoeae']], ['gonococcus', ['neisseria-gonorrhoeae']], ['pertussis', ['bordetella-pertussis']], ['cholera', ['vibrio-cholerae']],
  ['atypicals', ['mycoplasma-pneumoniae', 'chlamydia-pneumoniae', 'legionella-pneumophila']], ['atypical', ['mycoplasma-pneumoniae', 'chlamydia-pneumoniae', 'legionella-pneumophila']], ['mycoplasma', ['mycoplasma-pneumoniae']], ['legionella', ['legionella-pneumophila']], ['chlamydia', ['chlamydia-trachomatis']],
  ['scrub typhus', ['orientia-tsutsugamushi']], ['orientia', ['orientia-tsutsugamushi']], ['syphilis', ['treponema-pallidum']], ['leptospirosis', ['leptospira']],
  ['anaerobes', ['bacteroides-fragilis', 'prevotella', 'anaerobic-gram-positive-cocci']], ['anaerobe', ['bacteroides-fragilis', 'prevotella', 'anaerobic-gram-positive-cocci']], ['bacteroides', ['bacteroides-fragilis']], ['b fragilis', ['bacteroides-fragilis']],
  ['c diff', ['clostridioides-difficile']], ['c difficile', ['clostridioides-difficile']], ['cdiff', ['clostridioides-difficile']], ['tb', ['mycobacterium-tuberculosis']], ['tuberculosis', ['mycobacterium-tuberculosis']],
];
const TOPICS: [RegExp, string, string][] = [
  [/\b(kidney|renal|crcl|egfr|ckd|aki|dialysis|creatinine)\b/, 'kidney dose', 'adjust'],
  [/\b(liver|hepatic|cirrhosis)\b/, 'liver change', 'adjust'],
  [/\b(pregnan\w*|breastfeeding|lactation)\b/, 'pregnancy and breastfeeding', 'pregnancy'],
  [/\b(child|children|paediatric|pediatric|paeds|peds|neonat\w*)\b/, 'children’s dose', 'paeds'],
  [/\b(side effects?|adverse|toxicity)\b/, 'side effects', 'side-effects'],
  [/\b(interactions?|warfarin)\b/, 'interactions', 'interactions'],
  [/\b(infusion|infuse|dilut\w*|how to give|administration)\b/, 'how to give it', 'give'],
  [/\b(brands?)\b/, 'Indian brands', 'brands'],
  [/\b(monitor\w*|levels?|trough)\b/, 'monitoring', 'watch'],
  [/\b(dose|dosage|dosing)\b/, 'adult dose', 'dose'],
];
const FILLER = /\b(does|do|is|are|can|will|i|we|use|used|using|give|cover|covers|covered|coverage|work|works|working|active|against|for|in|on|of|the|a|an|to|vs|versus|or|and|with|what|which|best|first|line|drug|drugs|antibiotic|antibiotics|treat|treats|treatment|choice|infection|infections|guidelines?|compare)\b/g;

/** Finds the longest known names in the text and takes them out, so "ceftazidime avibactam" is never read as ceftazidime. */
function pull<T>(text: string, names: [string, T][], max: number): [T[], string] {
  let left = ` ${text} `; const got: T[] = [];
  for (const [n, v] of [...names].sort((a, b) => b[0].length - a[0].length)) {
    if (got.length >= max) break;
    if (n && left.includes(` ${n} `)) { left = left.replace(` ${n} `, ' '); got.push(v); }
  }
  return [got, left.trim()];
}

export function smartAnswer(raw: string, d: AnswerData): Answer[] {
  const q = norm(raw);
  if (q.length < 2) return [];
  const byId = new Map(d.drugs.map((x) => [x.id, x]));
  const names: [string, (typeof d.drugs)[number]][] = [
    ...d.drugs.flatMap((x) => x.words.map((w) => [norm(w), x] as [string, typeof x])),
    ...Object.entries(DRUG_SHORT).flatMap(([w, id]) => (byId.has(id) ? [[norm(w), byId.get(id)!] as [string, (typeof d.drugs)[number]]] : [])),
  ];
  const [drugs, rest] = pull(q, names, 2);
  const orgId = new Map(d.orgs.map((o, i) => [o.id, i]));
  const [found] = pull(rest, [...ORG_WORDS.map(([w, ids]) => [w, ids] as [string, string[]]), ...d.orgs.map((o) => [norm(o.short), [o.id]] as [string, string[]])]
    .filter(([w], i, all) => all.findIndex(([x]) => x === w) === i), 1);
  const orgs = (found[0] ?? []).map((id) => orgId.get(id)).filter((i): i is number => i !== undefined);
  const drug = drugs[0];
  const ref = (x: { id: string; name: string }) => ({ id: x.id, name: x.name });

  if (drug && orgs.length && drug.col >= 0) {
    return [{ kind: 'cover', drug: ref(drug), rows: orgs.map((oi) => {
      const i = drug.col * d.orgs.length + oi;
      return { id: d.orgs[oi].id, short: d.orgs[oi].short, rating: RATING[d.ratings[i]] ?? null, reason: d.reasons[d.reason[i]] ?? '' };
    }) }];
  }
  if (drugs.length === 2 && drugs[0].id !== drugs[1].id && drugs.every((x) => x.col >= 0)) return [{ kind: 'compare', a: ref(drugs[0]), b: ref(drugs[1]) }];
  if (drug) {
    const t = TOPICS.find(([re]) => re.test(rest));
    return t ? [{ kind: 'topic', drug: ref(drug), topic: t[1], href: `/reference/drugs/${drug.id}#${t[2]}` }] : [];
  }
  const out: Answer[] = [];
  if (orgs.length) for (const oi of orgs) if (d.orgs[oi].choice.length && out.length < 2) out.push({ kind: 'choice', org: { id: d.orgs[oi].id, short: d.orgs[oi].short }, drugs: d.orgs[oi].choice });
  // The infection's own name comes first; its longer description only when nothing else fits.
  const words = rest.replace(FILLER, ' ').replace(/\s+/g, ' ').trim();
  if (words.length >= 3) {
    const starts = (n: string) => Number(norm(n).startsWith(words)); // "sepsis" is Sepsis syndrome before Puerperal sepsis
    const named = d.syndromes.filter((s) => matchSyndrome(words, s.key, s.name)).sort((x, y) => starts(y.name) - starts(x.name));
    const list = (named.length || orgs.length ? named : d.syndromes.filter((s) => matchSyndrome(words, s.key, s.text))).slice(0, 3).map((s) => ({ key: s.key, name: s.name }));
    if (list.length) out.push({ kind: 'infection', list });
  }
  return out;
}

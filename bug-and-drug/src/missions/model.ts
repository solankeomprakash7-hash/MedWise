import casesJson from '../data/cases.json';
import { drugById, spectrum } from '../data';
import type { Dept } from '../store/hospital';

export interface Option {
  kind: 'deescalate' | 'continue' | 'escalate' | 'stop';
  label: string; regimen: string[] | 'same'; route: 'IV' | 'PO' | '-';
  points: number; verdict: string; best: boolean; fails: boolean; ivToOral: boolean;
}
export interface Variant {
  id: string; ecology: { phenotype: string; when: 'resistant' | 'susceptible' } | null; culprit: string | null;
  resultKind: 'culture' | 'serology' | 'none'; resultLine: string; discs: Record<string, 'S' | 'R'>;
  targets: { label: string; drugs: string[] }[]; decision: Option[];
}
export interface Case {
  id: string; title: string; syndrome: string; department: Dept;
  patient: { name: string; age: number; sex: string; place: string; job: string };
  history: string[]; vitals: { temp: number; hr: number; sbp: number; dbp: number; rr: number; spo2: number; lactate: number };
  exam: string[]; labs: { k: string; v: string; flag: 'high' | 'low' | null }[]; tray: string[]; cultures: string;
  empiric: { ideal: string[][]; needsAtypical: boolean; atypicalDrugs?: string[]; explain: string };
  variants: Variant[];
  duration: { options: number[]; best: number; acceptable: number[]; explain: string; source: string; reviewed: boolean };
  outcome: { good: string; poor: string }; source: string; reviewed: boolean;
}
export const cases = casesJson.cases as unknown as Case[];
export const caseById = Object.fromEntries(cases.map((c) => [c.id, c])) as Record<string, Case>;

/** Pick the culture result: where a case depends on ecology, the department's resistance decides. */
export function pickVariant(c: Case, prev: Record<string, number>, seed: number): Variant {
  if (c.variants.length === 1) return c.variants[0];
  const ph = c.variants.find((v) => v.ecology)?.ecology?.phenotype;
  const p = ph ? prev[ph] ?? 0.5 : 0.5;
  const r = (Math.sin(seed * 9301 + 49297) * 233280) % 1;
  const roll = Math.abs(r);
  const want = roll < p ? 'resistant' : 'susceptible';
  return c.variants.find((v) => v.ecology?.when === want) ?? c.variants[0];
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
export const finalRegimen = (o: Option, empiric: string[]) => (o.regimen === 'same' ? empiric : o.regimen);

export interface Chip { label: string; points: number }
export interface Result {
  total: number; chips: Chip[]; effective: boolean; good: boolean; best: Option;
  events: { cdiff: boolean; aki: boolean }; drugDays: Record<string, number>;
}

const ANAEROBE = ['mtz', 'amc', 'tzp', 'mem', 'etp', 'cli'];
const CDIFF_W: Record<string, number> = { cli: 3, cro: 1, cip: 1, lvx: 1, tzp: 1, mem: 1, caz: 0.8, fep: 0.8, etp: 0.6, amc: 0.6, amox: 0.3, amp: 0.3, cfz: 0.2 };

export function covers(regimen: string[], v: Variant) {
  return v.targets.every((t) => regimen.some((d) => t.drugs.includes(d)));
}

/** The Stewardship Score. Every rule is here so the clinical lead can read and change it. */
export function scoreMission(c: Case, v: Variant, s: { cultures: boolean; empiric: string[]; option: Option; days: number }): Result {
  const chips: Chip[] = [];
  const add = (label: string, points: number) => chips.push({ label, points });
  const final = finalRegimen(s.option, s.empiric);
  const best = v.decision.find((o) => o.best)!;
  const bestReg = finalRegimen(best, s.empiric);

  if (s.cultures) add('Cultures first', 5);
  else add('No cultures sent', 0);

  const effective = covers(s.empiric, v);
  if (effective) {
    add('Effective start', 25);
    const isIdeal = c.empiric.ideal.some((r) => sameSet(r, s.empiric));
    const minIdeal = Math.min(...c.empiric.ideal.map((r) => spectrum(r)));
    const sp = spectrum(s.empiric);
    if (isIdeal || sp <= minIdeal + 0.05) add('Narrowest start', 15);
    else if (sp <= minIdeal + 0.2) add('A bit broad', 7);
    else add('Far too broad', 0);
  } else add('Missed the bug', 0);

  if (c.empiric.needsAtypical && !s.empiric.some((d) => (c.empiric.atypicalDrugs ?? []).includes(d))) add('No atypical cover', -10);

  const all = [...new Set([...s.empiric, ...final])];
  const anaer = (r: string[]) => r.filter((d) => ANAEROBE.includes(d));
  if ((anaer(s.empiric).length >= 2 && s.empiric.includes('mtz')) || anaer(final).length >= 2) add('Double anaerobic cover', -10);

  const reserve = all.filter((d) => drugById[d]?.aware === 'reserve');
  if (reserve.length) add(`Unneeded Reserve drug${reserve.length > 1 ? 's' : ''}`, -15 * Math.min(2, reserve.length));

  const choseSameAsBest = s.option.regimen === 'same' && sameSet(s.empiric, bestReg);
  if (s.option.best || choseSameAsBest) add(s.option.kind === 'deescalate' && !choseSameAsBest ? 'De-escalated' : 'Already narrowest', 20);
  else if (s.option.points < 0) add(s.option.kind === 'escalate' ? 'Needless escalation' : 'Risky stop', s.option.points);
  else add('Kept it broad', 0);

  const route = choseSameAsBest ? best.route : s.option.route;
  if (route === 'PO' && best.ivToOral && (s.option.best || choseSameAsBest)) add('IV to oral', 10);

  const D = c.duration;
  if (s.days === D.best) add('Right duration', 15);
  else if (D.acceptable.includes(s.days)) add('Close on duration', 8);
  else if (s.days > D.best) add('Longer than needed', 0);
  else add('Too short', -5);

  // adverse events, deterministic so the player can learn the rule
  const drugDays: Record<string, number> = {};
  for (const d of s.empiric) drugDays[d] = (drugDays[d] ?? 0) + 2;
  const finalDays = final.length ? Math.max(0, s.days - 2) : 0;
  for (const d of final) drugDays[d] = (drugDays[d] ?? 0) + finalDays;
  const cdiffRisk = Object.entries(drugDays).reduce((a, [d, n]) => a + (CDIFF_W[d] ?? 0) * n, 0);
  const kidneysAtRisk = c.labs.some((l) => /creatinine/i.test(l.k) && l.flag === 'high');
  const nephro = ['amk', 'gen', 'col'].some((d) => drugDays[d]);
  const vanTzp = drugDays.van && drugDays.tzp;
  const events = { cdiff: cdiffRisk >= 14, aki: !!vanTzp || (nephro && (kidneysAtRisk || s.days >= 7)) };
  if (events.cdiff) add('C. difficile colitis', -15);
  if (events.aki) add('Acute kidney injury', -10);

  const fails = s.option.fails || (!effective && !s.option.best);
  if (!events.cdiff && !events.aki && !fails) add('Safe course', 10);

  const total = Math.max(0, Math.min(100, chips.reduce((a, ch) => a + ch.points, 0)));
  return { total, chips, effective, good: !fails, best, events, drugDays };
}

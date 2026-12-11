/* Server-side: builds matrix data from the files, in class order and organism-group order. */
import { loadCoverage, loadDrugClasses, loadDrugs, loadOrganismGroups, loadOrganisms, loadSources } from './content';
import { indexCoverage, type MatrixData } from './matrix';
import type { CompactMatrix } from './compact';
import { RATING_CODE } from './compact';

function ordered() {
  const classes = loadDrugClasses();
  const groups = loadOrganismGroups();
  const classOrder = new Map(classes.map((c) => [c.id, c.order]));
  const groupOrder = new Map(groups.map((g) => [g.id, g.order]));
  const drugs = loadDrugs()
    .map((d, i) => ({ d, i }))
    .sort((a, b) => classOrder.get(a.d.class)! - classOrder.get(b.d.class)! || a.i - b.i)
    .map(({ d }) => d);
  const orgs = loadOrganisms()
    .map((o, i) => ({ o, i }))
    .sort((a, b) => groupOrder.get(a.o.group)! - groupOrder.get(b.o.group)! || a.i - b.i)
    .map(({ o }) => o);
  return { classes, groups, drugs, orgs };
}

/** A small matrix (for the landing page and lessons): only the drugs and organisms named. */
export function getMatrixData(drugIds?: string[], orgIds?: string[]): MatrixData {
  const { classes, groups, drugs, orgs } = ordered();
  const pick = <T extends { id: string }>(list: T[], ids?: string[]) => (ids ? ids.map((id) => list.find((x) => x.id === id)).filter((x): x is T => !!x) : list);
  const ds = pick(drugs, drugIds), os = pick(orgs, orgIds);
  const dSet = new Set(ds.map((d) => d.id)), oSet = new Set(os.map((o) => o.id));
  return {
    drugs: ds.map((d) => ({ id: d.id, name: d.name, classId: d.class, className: classes.find((c) => c.id === d.class)!.name, aware: d.aware })),
    orgs: os.map((o) => ({ id: o.id, short: o.short, name: o.name, groupId: o.group, groupName: groups.find((g) => g.id === o.group)!.name })),
    cells: indexCoverage(loadCoverage().filter((c) => dSet.has(c.drug) && oSet.has(c.organism))),
  };
}

/** The full matrix, packed small enough to load fast on a phone. */
export function getCompactMatrix(): CompactMatrix {
  const { classes, groups, drugs, orgs } = ordered();
  const cov = new Map(loadCoverage().map((c) => [`${c.drug}|${c.organism}`, c]));
  const sources = loadSources();
  const sourceIndex = new Map(sources.map((s, i) => [s.id, i]));
  const reasons: string[] = [];
  const reasonIndex = new Map<string, number>();
  let ratings = '', reviewed = '';
  const reason: number[] = [], source: number[] = [];
  const india: Record<number, string> = {};

  drugs.forEach((d, di) => orgs.forEach((o, oi) => {
    const c = cov.get(`${d.id}|${o.id}`);
    const i = di * orgs.length + oi;
    ratings += c ? RATING_CODE[c.rating] : 'X';
    reviewed += c?.reviewed ? '1' : '0';
    const r = c?.reason ?? 'No data yet.';
    if (!reasonIndex.has(r)) { reasonIndex.set(r, reasons.length); reasons.push(r); }
    reason.push(reasonIndex.get(r)!);
    source.push(c ? sourceIndex.get(c.source) ?? -1 : -1);
    if (c?.india_note) india[i] = c.india_note;
  }));

  return {
    classes: classes.filter((c) => drugs.some((d) => d.class === c.id)).map((c) => ({ id: c.id, name: c.name })),
    groups: groups.filter((g) => orgs.some((o) => o.group === g.id)).map((g) => ({ id: g.id, name: g.name })),
    drugs: drugs.map((d) => ({ id: d.id, name: d.name, cls: d.class, aware: d.aware })),
    orgs: orgs.map((o) => ({ id: o.id, short: o.short, name: o.name, group: o.group, india: o.india_resistance })),
    ratings, reviewed, reason, reasons, source, india,
    sources: sources.map((s) => ({ short: s.short, full: s.full, url: s.url })),
  };
}

export const sourceShortNames = (): Record<string, string> => Object.fromEntries(loadSources().map((s) => [s.id, s.short]));

/** Ratings only (no reasons or sources): enough for Build-a-Regimen and the case simulator's Redundancy Detector. */
export function getLiteMatrix(): CompactMatrix {
  const m = getCompactMatrix();
  return { ...m, reason: [], reasons: [], source: [], sources: [], india: {} };
}

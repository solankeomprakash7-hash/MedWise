/* The packed form of the full Spectrum Matrix sent to the browser, and helpers to read it.
   Cell i = drugIndex × organismCount + organismIndex. Pure functions, shared by server, client and tests. */
import type { Rating } from './schema';
import type { DisplayRating } from './ratings';

export type CompactMatrix = {
  classes: { id: string; name: string }[];
  groups: { id: string; name: string }[];
  drugs: { id: string; name: string; cls: string; aware: string }[];
  orgs: { id: string; short: string; name: string; group: string; india?: string }[];
  /** one character per cell: P A U C V N (X = missing) */
  ratings: string;
  /** one character per cell: 1 reviewed, 0 not */
  reviewed: string;
  reason: number[];
  reasons: string[];
  source: number[];
  sources: { short: string; full: string; url?: string }[];
  india: Record<number, string>;
};

export const RATING_CODE: Record<Rating, string> = { preferred: 'P', active: 'A', urinary_only: 'U', combination_only: 'C', variable: 'V', not_active: 'N' };
const CODE_RATING: Record<string, Rating> = { P: 'preferred', A: 'active', U: 'urinary_only', C: 'combination_only', V: 'variable', N: 'not_active' };

export const cellIndex = (m: CompactMatrix, di: number, oi: number) => di * m.orgs.length + oi;
export const ratingAt = (m: CompactMatrix, i: number): Rating | null => CODE_RATING[m.ratings[i]] ?? null;

/** What the cell shows on screen. Unreviewed cells are grey unless draft preview is switched on. */
export function shownAt(m: CompactMatrix, i: number, showDrafts: boolean): DisplayRating {
  const r = ratingAt(m, i);
  if (!r) return 'unreviewed';
  if (m.reviewed[i] !== '1' && !showDrafts) return 'unreviewed';
  return r;
}

const COVER = new Set(['P', 'A']);
/** Spectrum breadth of each drug: how many organisms it reliably covers (used for "narrowest first"). */
export function drugBreadth(m: CompactMatrix): number[] {
  return m.drugs.map((_, di) => {
    let n = 0;
    for (let oi = 0; oi < m.orgs.length; oi++) if (COVER.has(m.ratings[cellIndex(m, di, oi)])) n++;
    return n;
  });
}

/** Stewardship order: Access before Watch before Reserve, so a Reserve drug never tops a list just for being narrow. */
const AWARE_RANK: Record<string, number> = { Access: 0, Watch: 1, 'Not classified': 2, Reserve: 3 };

/** Drugs that cover an organism: preferred first, then active; within each, Access → Watch → Reserve, then narrowest first. Then the conditional ratings. */
export function drugsForOrganism(m: CompactMatrix, oi: number, showDrafts: boolean) {
  const breadth = drugBreadth(m);
  const rank: Record<string, number> = { preferred: 0, active: 1, urinary_only: 2, combination_only: 3, variable: 4 };
  return m.drugs
    .map((d, di) => ({ di, drug: d, shown: shownAt(m, cellIndex(m, di, oi), showDrafts), breadth: breadth[di] }))
    .filter((x) => x.shown in rank)
    .sort((a, b) => rank[a.shown] - rank[b.shown] || (AWARE_RANK[a.drug.aware] ?? 3) - (AWARE_RANK[b.drug.aware] ?? 3) || a.breadth - b.breadth || a.drug.name.localeCompare(b.drug.name));
}

/** Organisms a drug covers, by rating. */
export function organismsForDrug(m: CompactMatrix, di: number, showDrafts: boolean) {
  const out: Record<'preferred' | 'active' | 'conditional', { oi: number; shown: DisplayRating }[]> = { preferred: [], active: [], conditional: [] };
  m.orgs.forEach((_, oi) => {
    const shown = shownAt(m, cellIndex(m, di, oi), showDrafts);
    if (shown === 'preferred') out.preferred.push({ oi, shown });
    else if (shown === 'active') out.active.push({ oi, shown });
    else if (shown === 'urinary_only' || shown === 'combination_only' || shown === 'variable') out.conditional.push({ oi, shown });
  });
  return out;
}

/** Filter helper for the search box, class filter and the AWaRe "Access only" switch. */
export function visibleIndices(m: CompactMatrix, opts: { query: string; cls: string; accessOnly: boolean }) {
  const q = opts.query.trim().toLowerCase();
  const drugMatch = (d: CompactMatrix['drugs'][number]) => d.name.toLowerCase().includes(q) || d.id.includes(q);
  const orgMatch = (o: CompactMatrix['orgs'][number]) => o.name.toLowerCase().includes(q) || o.short.toLowerCase().includes(q);
  const anyDrug = q ? m.drugs.some(drugMatch) : false;
  const anyOrg = q ? m.orgs.some(orgMatch) : false;
  const drugs = m.drugs
    .map((d, i) => ({ d, i }))
    .filter(({ d }) => (opts.cls ? d.cls === opts.cls : true) && (opts.accessOnly ? d.aware === 'Access' : true) && (anyDrug ? drugMatch(d) : true))
    .map(({ i }) => i);
  const orgs = m.orgs.map((o, i) => ({ o, i })).filter(({ o }) => (anyOrg ? orgMatch(o) : true)).map(({ i }) => i);
  return { drugs, orgs, noMatch: !!q && !anyDrug && !anyOrg };
}

/** A smaller matrix with only the given drugs and organisms (same order as given): the free taste of the full grid. */
export function subsetMatrix(m: CompactMatrix, drugIds: string[], orgIds: string[]): CompactMatrix {
  const dis = drugIds.map((id) => m.drugs.findIndex((d) => d.id === id)).filter((i) => i >= 0);
  const ois = orgIds.map((id) => m.orgs.findIndex((o) => o.id === id)).filter((i) => i >= 0);
  const out: CompactMatrix = { ...m, drugs: dis.map((i) => m.drugs[i]), orgs: ois.map((i) => m.orgs[i]), ratings: '', reviewed: '', reason: [], source: [], india: {} };
  let ratings = '', reviewed = '';
  dis.forEach((di) => ois.forEach((oi) => {
    const from = cellIndex(m, di, oi), to = ratings.length;
    ratings += m.ratings[from]; reviewed += m.reviewed[from];
    out.reason.push(m.reason[from]); out.source.push(m.source[from]);
    if (m.india[from]) out.india[to] = m.india[from];
  }));
  out.ratings = ratings; out.reviewed = reviewed;
  out.classes = m.classes.filter((c) => out.drugs.some((d) => d.cls === c.id));
  out.groups = m.groups.filter((g) => out.orgs.some((o) => o.group === g.id));
  return out;
}

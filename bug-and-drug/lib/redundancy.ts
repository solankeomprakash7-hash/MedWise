/* The Redundancy Detector: given 2–3 drugs, which organisms do they both cover,
   and what does each additional drug add? Pure functions shared by the matrix, Build-a-Regimen and the case simulator. */
import { cellIndex, shownAt, type CompactMatrix } from './compact';

/** "Covers" means a reliable rating: Preferred or Active. */
export function coverSet(m: CompactMatrix, di: number, showDrafts: boolean): Set<number> {
  const s = new Set<number>();
  for (let oi = 0; oi < m.orgs.length; oi++) {
    const r = shownAt(m, cellIndex(m, di, oi), showDrafts);
    if (r === 'preferred' || r === 'active') s.add(oi);
  }
  return s;
}

export type Comparison = {
  /** organisms covered by two or more of the drugs */
  overlap: number[];
  /** for each drug after the first, in order: the organisms it covers that no earlier drug covers */
  adds: { di: number; orgs: number[] }[];
  /** drugs (after the first) that add nothing */
  redundant: number[];
};

export function compareDrugs(m: CompactMatrix, dis: number[], showDrafts: boolean): Comparison {
  const sets = dis.map((di) => coverSet(m, di, showDrafts));
  const overlap: number[] = [];
  for (let oi = 0; oi < m.orgs.length; oi++) if (sets.filter((s) => s.has(oi)).length >= 2) overlap.push(oi);
  const adds = dis.slice(1).map((di, k) => {
    const earlier = sets.slice(0, k + 1);
    return { di, orgs: [...sets[k + 1]].filter((oi) => !earlier.some((s) => s.has(oi))).sort((a, b) => a - b) };
  });
  return { overlap, adds, redundant: adds.filter((a) => a.orgs.length === 0).map((a) => a.di) };
}

/** The teaching pearl for this exact set of drugs, or for any pair within it. */
export function findPearls<P extends { drugs: string[] }>(pearls: P[], drugIds: string[]): P[] {
  const picked = new Set(drugIds);
  return pearls.filter((p) => p.drugs.every((d) => picked.has(d)));
}

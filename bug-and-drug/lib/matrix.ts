/* Turns the data files into what the matrix components need. Pure functions, so they are easy to test. */
import type { Coverage } from './schema';
import { displayRating, type DisplayRating } from './ratings';

export type MatrixDrug = { id: string; name: string; classId: string; className: string; aware: string };
export type MatrixOrg = { id: string; short: string; name: string; groupId: string; groupName: string };
export type MatrixCell = { rating: Coverage['rating']; reviewed: boolean; reason: string; india_note?: string; source: string };
export type MatrixData = { drugs: MatrixDrug[]; orgs: MatrixOrg[]; cells: Record<string, MatrixCell> };

export const cellKey = (drug: string, org: string) => `${drug}|${org}`;

export function indexCoverage(coverage: Coverage[]): Record<string, MatrixCell> {
  const out: Record<string, MatrixCell> = {};
  for (const c of coverage) out[cellKey(c.drug, c.organism)] = { rating: c.rating, reviewed: c.reviewed, reason: c.reason, india_note: c.india_note, source: c.source };
  return out;
}

/** The rating a cell shows, and whether it is a draft (shown only because draft preview is on). */
export function cellView(cells: Record<string, MatrixCell>, drug: string, org: string, showDrafts: boolean): { shown: DisplayRating; draft: boolean } {
  const c = cells[cellKey(drug, org)];
  const shown = displayRating(c, showDrafts);
  return { shown, draft: !!c && !c.reviewed && shown !== 'unreviewed' };
}

/* The specialist review loop: export the coverage data to a CSV sheet, and apply the reviewers' decisions back.
   Pure functions, so they are covered by tests. Used by scripts/review-export.ts and scripts/review-import.ts. */
import { RATINGS, type Coverage, type Rating } from './schema';

export const REVIEW_COLUMNS = [
  'row_id', 'organism_group', 'organism', 'organism_id', 'drug_class', 'drug', 'drug_id', 'aware',
  'rating', 'reason', 'india_note', 'source', 'note_for_reviewer', 'already_reviewed',
  'DECISION (APPROVE or CHANGE)', 'new_rating', 'new_reason', 'new_india_note', 'new_source', 'reviewer', 'comments',
] as const;

const RATING_LABELS: Record<string, Rating> = {
  preferred: 'preferred', p: 'preferred',
  active: 'active', a: 'active',
  'urinary only': 'urinary_only', urinary_only: 'urinary_only', u: 'urinary_only',
  'combination only': 'combination_only', combination_only: 'combination_only', c: 'combination_only',
  variable: 'variable', v: 'variable',
  'not active': 'not_active', not_active: 'not_active', '-': 'not_active', n: 'not_active',
};
export const RATING_HELP = 'Preferred · Active · Urinary only · Combination only · Variable · Not active';

export const parseRating = (s: string): Rating | null => RATING_LABELS[s.trim().toLowerCase()] ?? null;
export const ratingLabel = (r: Rating) => ({ preferred: 'Preferred', active: 'Active', urinary_only: 'Urinary only', combination_only: 'Combination only', variable: 'Variable', not_active: 'Not active' })[r];

/* ---------- CSV ---------- */
const esc = (v: unknown) => {
  const s = v === undefined || v === null ? '' : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCsv = (rows: (readonly unknown[])[]) => '﻿' + rows.map((r) => r.map(esc).join(',')).join('\r\n') + '\r\n';

/** RFC 4180 CSV parser (handles quotes, commas and line breaks inside cells, and Excel's BOM). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', q = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

/* ---------- Apply decisions ---------- */
export type ReviewResult = { approved: number; changed: number; skipped: number; errors: string[]; coverage: Coverage[] };

export function applyReview(coverage: Coverage[], csv: string, sourceIds: Set<string>): ReviewResult {
  const rows = parseCsv(csv);
  const header = rows[0]?.map((h) => h.trim()) ?? [];
  const col = (name: string) => header.findIndex((h) => h.toLowerCase().startsWith(name.toLowerCase()));
  const idx = {
    drug: col('drug_id'), org: col('organism_id'), decision: col('DECISION'), rating: col('new_rating'), reason: col('new_reason'),
    india: col('new_india_note'), source: col('new_source'), reviewer: col('reviewer'),
  };
  const errors: string[] = [];
  if (idx.drug < 0 || idx.org < 0 || idx.decision < 0) return { approved: 0, changed: 0, skipped: 0, errors: ['This does not look like a MedWise review sheet (columns are missing).'], coverage };

  const out = coverage.map((c) => ({ ...c }));
  const byKey = new Map(out.map((c) => [`${c.drug}|${c.organism}`, c]));
  let approved = 0, changed = 0, skipped = 0;

  rows.slice(1).forEach((r, i) => {
    const line = i + 2;
    const get = (k: keyof typeof idx) => (idx[k] >= 0 ? (r[idx[k]] ?? '').trim() : '');
    const decision = get('decision').toUpperCase();
    if (!decision) { skipped++; return; }
    const cell = byKey.get(`${get('drug')}|${get('org')}`);
    if (!cell) { errors.push(`Row ${line}: no cell for ${get('drug')} × ${get('org')}`); return; }
    const reviewer = get('reviewer') || undefined;

    if (decision === 'APPROVE' || decision === 'APPROVED' || decision === 'A' || decision === 'OK') {
      cell.reviewed = true; delete cell.review_note; if (reviewer) cell.reviewed_by = reviewer; approved++;
    } else if (decision === 'CHANGE' || decision === 'CHANGED' || decision === 'C') {
      const ratingText = get('rating');
      const rating = ratingText ? parseRating(ratingText) : cell.rating;
      if (!rating) { errors.push(`Row ${line}: "${ratingText}" is not a rating. Use: ${RATING_HELP}`); return; }
      const source = get('source') || cell.source;
      if (!sourceIds.has(source)) { errors.push(`Row ${line}: unknown source "${source}" (add it to data/sources.json first)`); return; }
      if (rating !== cell.rating && !get('reason')) { errors.push(`Row ${line}: the rating changed, so please give a new reason`); return; }
      cell.rating = rating;
      if (get('reason')) cell.reason = get('reason');
      const india = get('india');
      if (india === '-') delete cell.india_note; else if (india) cell.india_note = india;
      cell.source = source;
      cell.reviewed = true; delete cell.review_note; if (reviewer) cell.reviewed_by = reviewer;
      changed++;
    } else {
      errors.push(`Row ${line}: DECISION must be APPROVE or CHANGE (found "${decision}")`);
    }
  });
  void RATINGS;
  return { approved, changed, skipped, errors, coverage: out };
}

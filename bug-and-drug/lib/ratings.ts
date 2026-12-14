/* The Spectrum Matrix legend. Each rating has its own colour AND symbol, so it never relies on colour alone.
   Colours are based on the Okabe–Ito palette, which stays distinguishable for the common types of colour blindness. */
import type { Rating } from './schema';

export type DisplayRating = Rating | 'unreviewed';

export const RATING_META: Record<DisplayRating, { label: string; symbol: string; description: string }> = {
  preferred: { label: 'Preferred', symbol: '★', description: 'First-line choice: start here' },
  active: { label: 'Active', symbol: '✓', description: 'Reliably covers it' },
  urinary_only: { label: 'Urinary only', symbol: 'U', description: 'Covers it only in urine (bladder infection)' },
  combination_only: { label: 'Combination only', symbol: '+', description: 'Covers it only when added to another drug' },
  variable: { label: 'Variable', symbol: '?', description: 'Maybe: depends on your local resistance' },
  not_active: { label: 'Not active', symbol: '✕', description: 'Does not cover it' },
  unreviewed: { label: 'Not yet reviewed', symbol: '…', description: 'Rating still being checked' },
};

export const LEGEND_ORDER: DisplayRating[] = ['preferred', 'active', 'urinary_only', 'combination_only', 'variable', 'not_active', 'unreviewed'];

/** What a cell shows: unreviewed cells stay grey on the live site unless the author turns on draft preview. */
export function displayRating(cell: { rating: Rating; reviewed: boolean } | undefined, previewDrafts = false): DisplayRating {
  if (!cell) return 'unreviewed';
  if (!cell.reviewed && !previewDrafts) return 'unreviewed';
  return cell.rating;
}

/** Ratings that count as "covers it" for overlap (Redundancy Detector) purposes. */
export const COVERS: ReadonlySet<Rating> = new Set<Rating>(['preferred', 'active']);

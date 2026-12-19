/** "Last reviewed: December 2026" from an ISO month/date, or nothing when the content file has no date yet. */
export function lastReviewedLabel(v?: string | null): string | null {
  if (!v) return null;
  const d = new Date(v.length === 7 ? `${v}-01` : v);
  return isNaN(+d) ? null : `Last reviewed: ${d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`;
}

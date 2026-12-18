import { describe, expect, it } from 'vitest';
import { getDrugPage, verdictOf } from '@/lib/reference';

describe('must-know coverage', () => {
  it('reads yes / partly / no from the ratings', () => {
    expect(verdictOf(['preferred', 'active'])).toBe('yes');
    expect(verdictOf(['active', 'variable'])).toBe('partly');
    expect(verdictOf(['not_active', 'not_active'])).toBe('no');
    expect(verdictOf(['unreviewed'])).toBe('unknown');
  });
  it('finds every organism it names in the matrix', () => {
    for (const k of getDrugPage('meropenem')!.mustKnow) expect(k.orgs.length).toBeGreaterThan(0);
  });
});

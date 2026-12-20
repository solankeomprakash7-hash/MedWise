import { describe, expect, it } from 'vitest';
import { loadAmrtg } from '@/lib/content';
import { findDrugs } from '../scripts/amrtg/drugs';

// Ward mode's beta-lactam allergy warning relies on these links: every drug named in an option must be linked.
describe('ICMR AMRTG drug links', () => {
  it('every option links every drug its text names', () => {
    const missed = loadAmrtg().flatMap((r) => [...r.first_line, ...r.alternatives]
      .filter((o) => findDrugs(o.text).some((d) => !o.drugs.includes(d))).map((o) => `${r.id}: ${o.text}`));
    expect(missed).toEqual([]);
  });
});

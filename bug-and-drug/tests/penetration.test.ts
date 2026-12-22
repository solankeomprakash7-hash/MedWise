import { describe, expect, it } from 'vitest';
import { loadAllDrugs, loadPenetration } from '@/lib/content';

describe('penetration table', () => {
  const p = loadPenetration();
  const ids = new Set(loadAllDrugs().map((d) => d.id));
  it('every drug, site and source exists', () => {
    for (const [drug, cells] of Object.entries(p.drugs)) {
      expect(ids.has(drug), drug).toBe(true);
      for (const [site, c] of Object.entries(cells)) {
        expect(p.sites[site], `${drug}.${site}`).toBeTruthy();
        expect(p.sources[c.src], `${drug}.${site} source`).toBeTruthy();
        expect(c.note.length).toBeGreaterThan(5);
      }
    }
  });
});

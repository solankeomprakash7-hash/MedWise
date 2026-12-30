import { describe, expect, it } from 'vitest';
import { indiaDoses } from '@/lib/reference';
import { loadIndiaDoses } from '@/lib/content';

describe('Indian guideline doses', () => {
  it('groups by dose, most-used dose first', () => {
    const g = indiaDoses('ceftriaxone');
    expect(g[0].dose).toBe('2 g IV once daily');
    for (let i = 1; i < g.length; i++) expect(g[i - 1].uses.length).toBeGreaterThanOrEqual(g[i].uses.length);
  });
  it('cites a guideline chapter on every line', () => {
    for (const r of loadIndiaDoses()) expect(r.use).toMatch(/\(\d+\.\d+(, \d+\.\d+)*\)$/);
  });
});

it('chapter numbers stay in the data and never reach the reader', () => {
  for (const d of new Set(loadIndiaDoses().map((r) => r.drug))) for (const g of indiaDoses(d)) for (const u of g.uses) expect(u).not.toMatch(/\(\d+\.\d+/);
});

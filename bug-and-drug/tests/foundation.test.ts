import { describe, expect, it } from 'vitest';
import { loadCoverage, loadDrugs, loadModules, loadOrganisms, loadTools } from '@/lib/content';
import { cellView, indexCoverage } from '@/lib/matrix';
import { displayRating } from '@/lib/ratings';
import { catalogueStats, isLessonFree } from '@/lib/stats';
import { validateContent } from '@/lib/validate';

describe('content files', () => {
  it('all pass validation', () => {
    const { problems } = validateContent();
    expect(problems).toEqual([]);
  });
  it('every coverage cell has a source and a reason', () => {
    for (const c of loadCoverage()) {
      expect(c.source.length).toBeGreaterThan(0);
      expect(c.reason.length).toBeGreaterThan(4);
    }
  });
  it('the sample matrix is complete: one cell for every drug × organism', () => {
    expect(loadCoverage().length).toBe(loadDrugs().length * loadOrganisms().length);
  });
});

describe('matrix rating logic', () => {
  const cell = { rating: 'active' as const, reviewed: false };
  it('hides unreviewed cells unless draft preview is on', () => {
    expect(displayRating(cell, false)).toBe('unreviewed');
    expect(displayRating(cell, true)).toBe('active');
    expect(displayRating({ ...cell, reviewed: true }, false)).toBe('active');
    expect(displayRating(undefined, true)).toBe('unreviewed');
  });
  it('marks draft cells as drafts', () => {
    const cells = indexCoverage([{ drug: 'x', organism: 'y', rating: 'preferred', reason: 'because', source: 's', reviewed: false }]);
    expect(cellView(cells, 'x', 'y', true)).toEqual({ shown: 'preferred', draft: true });
    expect(cellView(cells, 'x', 'y', false)).toEqual({ shown: 'unreviewed', draft: false });
    expect(cellView(cells, 'x', 'missing', true)).toEqual({ shown: 'unreviewed', draft: false });
  });
  it('rates known sample cells correctly', () => {
    const cells = indexCoverage(loadCoverage());
    expect(cells['vancomycin|mrsa'].rating).toBe('preferred');
    expect(cells['ceftriaxone|mrsa'].rating).toBe('not_active');
    expect(cells['nitrofurantoin|esbl-e-coli'].rating).toBe('urinary_only');
    expect(cells['doxycycline|orientia-tsutsugamushi'].rating).toBe('preferred');
  });
});

describe('catalogue', () => {
  it('calculates stats from the module files', () => {
    const modules = loadModules();
    const s = catalogueStats(modules, loadTools().length);
    expect(s.modules).toBe(11);
    expect(s.lessons).toBe(modules.reduce((n, m) => n + m.lessons.length, 0));
    expect(s.hours % 0.5).toBe(0);
  });
  it('hides the later modules (antifungals, TB)', () => {
    expect(loadModules().some((m) => m.id === 'antifungals' || m.id === 'tuberculosis')).toBe(false);
  });
  it('makes the first two lessons free', () => {
    expect([0, 1, 2, 3].map((i) => isLessonFree(i, 2))).toEqual([true, true, false, false]);
  });
});

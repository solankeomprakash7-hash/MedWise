import { describe, expect, it } from 'vitest';
import { cellIndex, drugsForOrganism, organismsForDrug, shownAt, visibleIndices, type CompactMatrix } from '@/lib/compact';
import { getCompactMatrix } from '@/lib/matrixData';
import { loadCoverage, loadSources } from '@/lib/content';
import { applyReview, parseCsv, toCsv } from '@/lib/review';

/* A tiny hand-made matrix: 3 drugs × 2 organisms. */
const tiny: CompactMatrix = {
  classes: [{ id: 'k1', name: 'Class 1' }, { id: 'k2', name: 'Class 2' }],
  groups: [{ id: 'g', name: 'Group' }],
  drugs: [
    { id: 'broad', name: 'Broadcillin', cls: 'k1', aware: 'Watch' },
    { id: 'narrow', name: 'Narrowcillin', cls: 'k1', aware: 'Access' },
    { id: 'urine', name: 'Urinomycin', cls: 'k2', aware: 'Access' },
  ],
  orgs: [{ id: 'bug-a', short: 'Bug A', name: 'Bugus alpha', group: 'g' }, { id: 'bug-b', short: 'Bug B', name: 'Bugus beta', group: 'g' }],
  //        broad  narrow  urine     (each drug: bug-a, bug-b)
  ratings: 'AA' + 'AN' + 'UN',
  reviewed: '11' + '10' + '00',
  reason: [0, 0, 0, 0, 0, 0], reasons: ['r'], source: [0, 0, 0, 0, 0, 0], sources: [{ short: 's', full: 'S' }], india: {},
};

describe('compact matrix helpers', () => {
  it('shows unreviewed cells as grey unless drafts are on', () => {
    expect(shownAt(tiny, cellIndex(tiny, 1, 0), false)).toBe('active');
    expect(shownAt(tiny, cellIndex(tiny, 1, 1), false)).toBe('unreviewed');
    expect(shownAt(tiny, cellIndex(tiny, 2, 0), false)).toBe('unreviewed');
    expect(shownAt(tiny, cellIndex(tiny, 2, 0), true)).toBe('urinary_only');
  });
  it('lists drugs for an organism: reliable cover first, narrowest first', () => {
    const list = drugsForOrganism(tiny, 0, true).map((x) => x.drug.id);
    expect(list).toEqual(['narrow', 'broad', 'urine']);
  });
  it('groups what a drug covers', () => {
    const o = organismsForDrug(tiny, 0, true);
    expect(o.active.map((x) => x.oi)).toEqual([0, 1]);
    expect(organismsForDrug(tiny, 2, true).conditional.map((x) => x.oi)).toEqual([0]);
  });
  it('filters by search, class and AWaRe Access', () => {
    expect(visibleIndices(tiny, { query: 'narrow', cls: '', accessOnly: false }).drugs).toEqual([1]);
    expect(visibleIndices(tiny, { query: 'beta', cls: '', accessOnly: false }).orgs).toEqual([1]);
    expect(visibleIndices(tiny, { query: '', cls: 'k2', accessOnly: false }).drugs).toEqual([2]);
    expect(visibleIndices(tiny, { query: '', cls: '', accessOnly: true }).drugs).toEqual([1, 2]);
    expect(visibleIndices(tiny, { query: 'zzz', cls: '', accessOnly: false }).noMatch).toBe(true);
  });
});

describe('the full master sheet', () => {
  const m = getCompactMatrix();
  it('has a rating for every cell', () => {
    expect(m.ratings.length).toBe(m.drugs.length * m.orgs.length);
    expect(m.ratings).not.toContain('X');
  });
  it('is extensive', () => {
    expect(m.drugs.length).toBeGreaterThanOrEqual(90);
    expect(m.orgs.length).toBeGreaterThanOrEqual(70);
  });
  const at = (d: string, o: string) => m.ratings[cellIndex(m, m.drugs.findIndex((x) => x.id === d), m.orgs.findIndex((x) => x.id === o))];
  it('respects intrinsic resistance', () => {
    expect(at('ceftriaxone', 'enterococcus-faecalis')).toBe('N');
    expect(at('vancomycin', 'escherichia-coli')).toBe('N');
    expect(at('ertapenem', 'pseudomonas-aeruginosa')).toBe('N');
    expect(at('metronidazole', 'bacteroides-fragilis')).toMatch(/[PA]/);
  });
});

describe('review sheet round trip', () => {
  const cov = loadCoverage().slice(0, 3);
  const sources = new Set(loadSources().map((s) => s.id));
  const header = ['drug_id', 'organism_id', 'DECISION (APPROVE or CHANGE)', 'new_rating', 'new_reason', 'new_india_note', 'new_source', 'reviewer'];
  it('parses quoted CSV with commas and line breaks', () => {
    const csv = toCsv([['a', 'b, c', 'line\nbreak', 'say "hi"']]);
    expect(parseCsv(csv)[0]).toEqual(['a', 'b, c', 'line\nbreak', 'say "hi"']);
  });
  it('accepts the spelling the reviewers used (APPROVED / CHANGED)', () => {
    const csv = toCsv([
      header,
      [cov[0].drug, cov[0].organism, 'APPROVED', '', '', '', '', ''],
      [cov[1].drug, cov[1].organism, 'changed', 'Variable', 'Depends on the local antibiogram.', '', '', ''],
    ]);
    const r = applyReview(loadCoverage(), csv, sources);
    expect(r).toMatchObject({ approved: 1, changed: 1, errors: [] });
  });

  it('approves and changes cells, and reports mistakes', () => {
    const csv = toCsv([
      header,
      [cov[0].drug, cov[0].organism, 'APPROVE', '', '', '', '', 'Dr A'],
      [cov[1].drug, cov[1].organism, 'CHANGE', 'Variable', 'Depends on the local antibiogram.', '', '', 'Dr B'],
      [cov[2].drug, cov[2].organism, 'CHANGE', 'Brilliant', 'x', '', '', ''],
      [cov[2].drug, cov[2].organism, '', '', '', '', '', ''],
    ]);
    const r = applyReview(loadCoverage(), csv, sources);
    expect(r.approved).toBe(1);
    expect(r.changed).toBe(1);
    expect(r.skipped).toBe(1);
    expect(r.errors).toHaveLength(1);
    const get = (c: (typeof cov)[number]) => r.coverage.find((x) => x.drug === c.drug && x.organism === c.organism)!;
    expect(get(cov[0])).toMatchObject({ reviewed: true, reviewed_by: 'Dr A' });
    expect(get(cov[1])).toMatchObject({ rating: 'variable', reviewed: true, reviewed_by: 'Dr B' });
    // A rejected row leaves the cell exactly as it was.
    expect(get(cov[2])).toEqual(loadCoverage().find((x) => x.drug === cov[2].drug && x.organism === cov[2].organism));
  });
});

describe('stewardship ordering', () => {
  it('lists Access drugs before Reserve drugs, even when the Reserve drug is narrower', () => {
    const m = getCompactMatrix();
    const oi = m.orgs.findIndex((o) => o.id === 'esbl-k-pneumoniae');
    const active = drugsForOrganism(m, oi, true).filter((x) => x.shown === 'active');
    const order = { Access: 0, Watch: 1, 'Not classified': 2, Reserve: 3 } as Record<string, number>;
    for (let i = 1; i < active.length; i++) expect(order[active[i].drug.aware]).toBeGreaterThanOrEqual(order[active[i - 1].drug.aware]);
  });
});

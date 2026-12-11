import { describe, expect, it } from 'vitest';
import type { CompactMatrix } from '@/lib/compact';
import { compareDrugs, coverSet, findPearls } from '@/lib/redundancy';
import { getCompactMatrix } from '@/lib/matrixData';
import { loadPearls } from '@/lib/content';

/* 3 drugs × 4 organisms, all reviewed.
   broad covers a b c; anaer covers c only; extra covers c d (d only via 'variable', which does not count). */
const tiny: CompactMatrix = {
  classes: [{ id: 'k', name: 'K' }], groups: [{ id: 'g', name: 'G' }],
  drugs: [
    { id: 'broad', name: 'Broad', cls: 'k', aware: 'Watch' },
    { id: 'anaer', name: 'Anaer', cls: 'k', aware: 'Access' },
    { id: 'extra', name: 'Extra', cls: 'k', aware: 'Access' },
  ],
  orgs: ['a', 'b', 'c', 'd'].map((x) => ({ id: x, short: x, name: x, group: 'g' })),
  ratings: 'PAAN' + 'NNPN' + 'NNAV',
  reviewed: '1'.repeat(12),
  reason: Array(12).fill(0), reasons: ['r'], source: Array(12).fill(0), sources: [{ short: 's', full: 'S' }], india: {},
};

describe('Redundancy Detector', () => {
  it('counts only Preferred and Active as cover', () => {
    expect([...coverSet(tiny, 2, true)]).toEqual([2]);
  });
  it('finds the overlap and flags a drug that adds nothing', () => {
    const c = compareDrugs(tiny, [0, 1], true);
    expect(c.overlap).toEqual([2]);
    expect(c.adds).toEqual([{ di: 1, orgs: [] }]);
    expect(c.redundant).toEqual([1]);
  });
  it('says what each later drug adds, in the order picked', () => {
    const c = compareDrugs(tiny, [1, 0], true);
    expect(c.adds).toEqual([{ di: 0, orgs: [0, 1] }]);
    expect(c.redundant).toEqual([]);
  });
  it('treats unreviewed cells as no cover when drafts are hidden', () => {
    const hidden = { ...tiny, reviewed: '0'.repeat(12) };
    expect(compareDrugs(hidden, [0, 1], false).overlap).toEqual([]);
  });
  it('matches teaching pearls for any pair inside the selection', () => {
    const pearls = [{ drugs: ['broad', 'anaer'] }, { drugs: ['broad', 'other'] }];
    expect(findPearls(pearls, ['anaer', 'extra', 'broad'])).toEqual([{ drugs: ['broad', 'anaer'] }]);
  });
});

describe('Redundancy Detector on the real master sheet', () => {
  const m = getCompactMatrix();
  const di = (id: string) => m.drugs.findIndex((d) => d.id === id);
  it('piperacillin-tazobactam + metronidazole: metronidazole adds nothing', () => {
    const c = compareDrugs(m, [di('piperacillin-tazobactam'), di('metronidazole')], true);
    expect(c.redundant).toEqual([di('metronidazole')]);
    expect(c.overlap.map((oi) => m.orgs[oi].id)).toContain('bacteroides-fragilis');
  });
  it('ceftriaxone + azithromycin: azithromycin adds the atypicals', () => {
    const c = compareDrugs(m, [di('ceftriaxone'), di('azithromycin')], true);
    const added = c.adds[0].orgs.map((oi) => m.orgs[oi].id);
    expect(added).toEqual(expect.arrayContaining(['mycoplasma-pneumoniae', 'legionella-pneumophila']));
  });
  it('every pearl names real drugs', () => {
    for (const p of loadPearls()) for (const d of p.drugs) expect(di(d)).toBeGreaterThanOrEqual(0);
  });
});

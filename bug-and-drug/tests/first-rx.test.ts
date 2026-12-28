import { describe, expect, it } from 'vitest';
import { loadRxCase } from '@/lib/content';
import { homeAverage, markMulti, markPair, rxScore, type RxBlock } from '@/lib/firstRx';

const c = loadRxCase();
const blocks: RxBlock[] = c.steps.flatMap((s) => (s.kind === 'branch' ? Object.values(s.branches) : [s]));

describe('First Prescription', () => {
  it('names a source for every step, and only sources it lists', () => {
    for (const b of blocks) for (const s of b.sources) expect(c.sources[s], s).toBeDefined();
    for (const g of c.guidelines) expect(c.sources[g.source]).toBeDefined();
  });
  it('has exactly one best answer, and feedback on every answer, in each choice step', () => {
    for (const b of blocks) {
      const graded = b.options.filter((o) => o.grade);
      if (graded.length) { expect(graded.filter((o) => o.grade === 'best')).toHaveLength(1); for (const o of b.options) expect(o.feedback).toBeTruthy(); }
      else for (const o of b.options) expect(o.why).toBeTruthy();
    }
  });
  it('shows a home average that matches the week of readings', () => {
    expect(homeAverage(c.home)).toMatchObject({ sys: 148, dia: 92 });
    expect(c.steps.find((s) => s.id === 'confirm')!.after).toMatchObject(homeAverage(c.home));
  });
  it('every possible pick leads to a regimen the story can continue on', () => {
    const ids = ['acei', 'arb', 'ccb', 'diuretic', 'bb'];
    const picks = ids.flatMap((a, i) => [[a], ...ids.slice(i + 1).flatMap((b) => [[a, b], [b, a]])]);
    for (const p of picks) expect(c.regimens[markPair(p).regimen], p.join()).toBeDefined();
    expect(markPair(['arb', 'acei']).grade).toBe('poor');
    expect(markPair(['ccb', 'arb'])).toMatchObject({ grade: 'best', regimen: 'arb+ccb' });
    expect(markPair(['diuretic', 'arb'])).toMatchObject({ grade: 'ok', regimen: 'arb+diuretic' });
    expect(markPair(['ccb']).regimen).toBe('arb+ccb');
  });
  it('marks pick-all steps and ignores unscored options', () => {
    const tests = blocks.find((b) => b.options.some((o) => o.right === null))!;
    const right = tests.options.filter((o) => o.right).map((o) => o.id);
    expect(markMulti(tests.options, right)).toBe('best');
    expect(markMulti(tests.options, [...right, 'acr'])).toBe('best');
    expect(markMulti(tests.options, [...right, 'ct'])).toBe('ok');
    expect(markMulti(tests.options, [])).toBe('poor');
    expect(rxScore(['best', 'ok', 'poor', 'best'])).toBe(63);
  });
});

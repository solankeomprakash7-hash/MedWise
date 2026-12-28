import { expect, it } from 'vitest';
import { loadAllDrugs, loadAmrtg } from '@/lib/content';
import { findDrugs, matchSyndrome, SYNDROME_ALIAS } from '@/lib/wardSearch';

const text = new Map<string, string>();
for (const e of loadAmrtg()) { const k = `${e.chapter_no}.${e.entry_no}`; text.set(k, `${text.get(k) ?? ''} ${e.chapter} ${e.syndrome} ${e.type_of_infection}`); }
const keys = (q: string) => [...text].filter(([k, t]) => matchSyndrome(q, k, t)).map(([k]) => k);

it('every short form points at a real ICMR entry', () => { for (const k of Object.keys(SYNDROME_ALIAS)) expect(text.has(k), k).toBe(true); });
it.each([['CAP', '12.5'], ['uti', '5.2'], ['UTI', '5.1'], ['vap', '18.3'], ['typhoid', '3.2'], ['c diff', '18.5'], ['CRBSI', '18.4'], ['cellulitis', '9.3'], ['dfi', '9.7'], ['osteo', '10.1']])('%s finds %s', (q, k) => expect(keys(q)).toContain(k));
it('nonsense and blanks find nothing', () => { expect(keys('zzzz')).toEqual([]); expect(keys('  ')).toEqual([]); });
it('drugs by short form and brand', () => {
  const d = loadAllDrugs().map((x) => ({ ...x, cls: x.class }));
  expect(findDrugs('mero', d)[0].id).toBe('meropenem');
  expect(findDrugs('monocef', d)[0].id).toBe('ceftriaxone');
});

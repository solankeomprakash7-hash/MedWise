import { expect, it } from 'vitest';
import { loadAllDrugs } from '@/lib/content';
import { BETA_LACTAM_CLASSES } from '@/lib/amrtg';

it('faropenem is a penem, not a carbapenem, and still counts as a β-lactam for the allergy warning', () => {
  const of = (c: string) => loadAllDrugs().filter((d) => d.class === c).map((d) => d.id);
  expect(of('penems')).toEqual(['faropenem']);
  expect(of('carbapenems')).toEqual(['imipenem-cilastatin', 'meropenem', 'ertapenem', 'doripenem']);
  expect(BETA_LACTAM_CLASSES).toContain('penems');
});

import fs from 'node:fs';
import { expect, it } from 'vitest';
import { crcl, pickBands } from '@/lib/adultCalc';
import { loadRenalBands } from '@/lib/content';

/* The sums and doses taught in the renal lesson must match the dose calculator. */
const text = fs.readFileSync('content/lessons/dosing-smart/l03-renal-adjustment.mdx', 'utf8');
it('clearances', () => {
  expect(crcl({ age: 78, kg: 42, creatinine: 1.1, female: true }).value).toBe(28);
  expect(crcl({ age: 30, kg: 70, creatinine: 1.1, female: false }).value).toBe(97);
  expect(crcl({ age: 78, kg: 42, creatinine: 0.8, female: true }).value).toBe(38);
});
it.each([['cefepime', 28, '2 g every 24 h'], ['cefepime', 38, '2 g every 12 h'], ['meropenem', 28, 'usual dose every 12 h'], ['piperacillin-tazobactam', 28, '4.5 g every 8 h'], ['ertapenem', 28, '500 mg once daily'], ['levofloxacin', 28, '750 mg every 48 h']])('%s at %i mL/min', (id, cl, dose) => {
  expect(pickBands(loadRenalBands()[id], cl)[0].band?.text).toContain(dose);
  if (!dose.startsWith('usual')) expect(text.replace(/hours/g, 'h')).toContain(dose);
});

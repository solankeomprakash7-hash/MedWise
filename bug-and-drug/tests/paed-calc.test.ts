import { describe, expect, it } from 'vitest';
import { doseNotes } from '@/lib/paedCalc';
import { loadPaediatric } from '@/lib/content';

const one = (t: string, kg: number) => doseNotes(t, kg).map((n) => n.label);

describe('paediatric dose arithmetic', () => {
  it('per dose', () => expect(one('Ampicillin 50 mg/kg/dose 8-hourly', 10)).toEqual(['= 500 mg per dose']));
  it('per day split by interval', () => expect(one('ampicillin 100 mg/kg/day IV TID or QID', 12)).toEqual(['= 1,200 mg a day (300–400 mg per dose)']));
  it('per day divided doses with a daily max', () => expect(one('ceftriaxone 100 mg/kg/day, max 4 g/day', 50)).toEqual(['= 4,000 mg a day (max)']));
  it('per-dose max', () => expect(one('20 mg/kg/dose twice daily (max 500 mg/dose)', 30)).toEqual(['= 500 mg per dose (max)']));
  it('range and divided doses', () => expect(one('50 mg/kg/day in 2–3 divided doses', 10)).toEqual(['= 500 mg a day (167–250 mg per dose)']));
  it('plain mg/kg is per dose', () => expect(one('alternative 25 mg/kg BD (max 500 mg)', 12)).toEqual(['= 300 mg per dose']));
  it('plain mg/kg once daily', () => expect(one('12 mg/kg once daily (max 500 mg)', 12)).toEqual(['= 144 mg per dose']));
  it('either of two frequencies', () => expect(one('Cephalexin 50 mg/kg/day, BD or TID', 12)).toEqual(['= 600 mg a day (200–300 mg per dose)']));
  it('one to two doses', () => expect(one('5–6 mg/kg/day in one to two divided doses', 12)).toEqual(['= 60–72 mg a day (30–72 mg per dose)']));
  it('course total', () => expect(one('Chloroquine 25 mg/kg total (10 + 5 + 5 + 5)', 12)).toEqual(['= 300 mg in total']));
  it('units', () => expect(one('100,000–150,000 units/kg/day divided into four doses', 10)).toEqual(['= 10,00,000–15,00,000 U a day (2,50,000–3,75,000 U per dose)']));
  it('ignores mg/m² and weight bands', () => expect(one('caspofungin 70 mg/m²; <27 kg: 600,000 U', 10)).toEqual([]));
  it('no weight, no notes', () => expect(one('50 mg/kg/dose', 0)).toEqual([]));
  it('runs on every paediatric text without throwing', () => {
    const p = loadPaediatric();
    const texts = [...p.conditions.map((c) => c.regimen), ...p.regimens.flatMap((r) => r.rows.map((x) => x.dose))];
    expect(texts.flatMap((t) => doseNotes(t, 12)).length).toBeGreaterThan(50);
  });
});

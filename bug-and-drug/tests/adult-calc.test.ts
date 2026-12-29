import { describe, expect, it } from 'vitest';
import { crcl, pickBands, shareOf, weightLines } from '@/lib/adultCalc';
import { loadAllDrugs, loadIndiaDoses, loadRenalBands } from '@/lib/content';

const drugs = loadAllDrugs(), bands = loadRenalBands();
const at = (id: string, cl: number) => pickBands(bands[id], cl).map((h) => h.band?.text ?? h.state);

describe('creatinine clearance (Cockcroft–Gault)', () => {
  it('worked examples', () => {
    expect(crcl({ age: 40, kg: 72, creatinine: 1, female: false }).value).toBe(100);
    expect(crcl({ age: 40, kg: 72, creatinine: 1, female: true }).value).toBe(85);
    expect(crcl({ age: 70, kg: 60, creatinine: 2, female: false }).value).toBe(29);
  });
  it('adjusted weight only in obesity', () => {
    expect(crcl({ age: 40, kg: 72, creatinine: 1, female: false, cm: 175 }).adjusted).toBe(false);
    const o = crcl({ age: 40, kg: 120, creatinine: 1, female: false, cm: 170 }); // ideal 66, adjusted 87.6
    expect(o).toEqual({ value: 122, adjusted: true });
  });
});

describe('kidney ranges', () => {
  it('every wording is in the drug’s own cited text, with its numbers', () => {
    for (const [id, list] of Object.entries(bands)) {
      const text = drugs.find((d) => d.id === id)?.renal_adjustment ?? '';
      for (const b of list) {
        expect(text, `${id}: ${b.text}`).toContain(b.text);
        if (b.max < 100) expect(text, `${id} limit ${b.max}`).toMatch(new RegExp(`\\b(${b.max}|${b.max + 1})\\b`));
      }
    }
  });
  it('ranges never overlap and have no holes between them', () => {
    for (const [id, list] of Object.entries(bands)) for (const f of new Set(list.map((b) => b.for))) {
      const own = list.filter((b) => b.for === f).sort((a, b) => a.min - b.min);
      own.slice(1).forEach((b, i) => expect(b.min, id).toBe(own[i].max + 1));
    }
  });
  it('every drug whose text gives a clearance range has them entered (gentamicin is by levels)', () => {
    const missing = drugs.filter((d) => /CrCl|eGFR/.test(d.renal_adjustment ?? '') && !bands[d.id]).map((d) => d.id);
    expect(missing).toEqual(['gentamicin']);
  });
  it('picks the right one', () => {
    expect(at('meropenem', 25)).toEqual(['half dose every 12 h']);
    expect(at('meropenem', 26)).toEqual(['usual dose every 12 h']);
    expect(at('meropenem', 51)).toEqual(['above']);
    expect(at('ceftazidime', 4)).toEqual(['500 mg every 48 h']);
    expect(at('cefepime', 28)).toEqual(['2 g every 24 h', '1 g once daily', '500 mg daily']);
    expect(at('imipenem-cilastatin', 40)).toEqual(['300 mg every 6 h', '500 mg every 8 h', '500 mg every 6 h']);
    expect(at('ciprofloxacin', 40)).toEqual(['250–500 mg every 12 h', 'above']);
    expect(at('cefuroxime', 15)).toEqual(['750 mg every 12 h', 'usual dose every 24 h']);
    expect(at('piperacillin-tazobactam', 19)[0]).toMatch(/^2\.25 g every 8 h/);
  });
});

describe('mg/kg and part doses', () => {
  it('reads adult wording', () => {
    expect(weightLines('15–20 mg/kg a day of the trimethoprim part, in 3–4 doses, for 21 days', 60)[0].label).toBe('= 900–1,200 mg a day (225–400 mg per dose)');
    expect(weightLines('Loading 20–35 mg/kg (maximum 3 g), then by levels', 100)[0].label).toBe('= 2,000–3,000 mg per dose (max)');
    expect(weightLines('15 mg/kg IV every 12 h (maximum 1 g a dose)', 80)[0].label).toBe('= 1,000 mg per dose (max)');
    expect(weightLines('20 mg/kg a day (maximum 1 g a day) for 7 days', 70)[0].label).toBe('= 1,000 mg a day (max)');
    expect(weightLines('12.5 mg/kg orally or IV every 6 h (50 mg/kg a day; no more than 4 g a day)', 100).map((x) => x.label)).toEqual(['= 1,000 mg per dose (max)']);
  });
  it('leaves weight bands and bracketed mg/kg alone', () => {
    expect(weightLines('10 mg/kg once daily: 450 mg if under 50 kg, 600 mg if 50 kg or more', 70)).toEqual([]);
    expect(weightLines('2 g IV every 6–8 h (40 mg/kg every 8 h)', 70)).toEqual([]);
  });
  it('leaves a partner drug’s dose alone', () => expect(weightLines('2 g IV every 6 h, with gentamicin 5 mg/kg once daily', 60)).toEqual([]));
  it('part doses', () => {
    expect(shareOf(['1 g IV every 8 h', '1–2 g IV every 8 h', 'Loading 1 g'], 0.5)).toEqual(['1 g → 500 mg', '2 g → 1 g']);
  });
  it('no mg/kg a day is ever read as per dose, in any drug', () => {
    for (const t of [...drugs.flatMap((d) => d.doses.map((x) => x.dose)), ...loadIndiaDoses().map((r) => r.dose)])
      for (const l of weightLines(t, 60)) if (/mg\/kg a day|mg\/kg\/day/.test(l.phrase)) expect(l.label, t).toContain('a day');
  });
});

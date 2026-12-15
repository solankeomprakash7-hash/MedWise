import { describe, expect, it } from 'vitest';
import { crcl, doseFor, recommend, type Patient } from '@/lib/ward';
import { loadWardDoses, loadWardPathways } from '@/lib/content';

const doses = new Map(loadWardDoses().map((d) => [d.id, d]));
const pw = (id: string) => loadWardPathways().find((p) => p.id === id)!;
const base: Patient = { allergy: 'none', pregnant: false, esbl: false, mrsa: false, pseudomonas: false };

describe('creatinine clearance', () => {
  it('uses Cockcroft–Gault', () => {
    expect(crcl({ age: 70, weight: 70, creatinine: 1 })).toBe(68);
    expect(crcl({ age: 70, weight: 70, creatinine: 1, female: true })).toBe(58);
  });
  it('is unknown when an input is missing', () => {
    expect(crcl({ age: 70, weight: 70 })).toBeUndefined();
  });
});

describe('ward doses', () => {
  it('picks the kidney band and works out weight-based mg with a cap', () => {
    const am = doses.get('amikacin-15')!;
    const low = doseFor(am, { ...base, weight: 60 }, 30);
    expect(low.adjusted).toBe(true);
    expect(low.dose).toContain('900 mg');
    expect(doseFor(am, { ...base, weight: 150 }, 90).dose).toContain('1,500 mg');
  });
});

describe('ward pathways', () => {
  it('pyelonephritis follows the national guideline: pip-taz first', () => {
    expect(recommend(pw('urine'), 'pyelo', base, doses).lines[0].main.drug).toBe('piperacillin-tazobactam');
  });
  it('ward CAP defaults to ceftriaxone plus azithromycin', () => {
    const r = recommend(pw('pneumonia'), 'ward', base, doses);
    expect(r.lines.map((l) => l.main.drug)).toEqual(['ceftriaxone', 'azithromycin']);
  });
  it('a severe allergy switches ward CAP to levofloxacin', () => {
    const r = recommend(pw('pneumonia'), 'ward', { ...base, allergy: 'severe' }, doses);
    expect(r.lines[0].main.drug).toBe('levofloxacin');
  });
  it('MRSA risk adds an add-on, but not when the answer is to discuss', () => {
    expect(recommend(pw('pneumonia'), 'ward', { ...base, mrsa: true }, doses).addons).toHaveLength(1);
    expect(recommend(pw('pneumonia'), 'ward', { ...base, mrsa: true, pseudomonas: true, allergy: 'severe' }, doses).addons).toHaveLength(0);
  });
  it('asymptomatic bacteriuria means no antibiotic unless pregnant', () => {
    expect(recommend(pw('urine'), 'asb', base, doses).stop).toBeTruthy();
    expect(recommend(pw('urine'), 'asb', { ...base, female: true, pregnant: true }, doses).lines[0].main.drug).toBe('cefalexin');
  });
  it('cystitis with very low kidney function avoids nitrofurantoin', () => {
    const r = recommend(pw('urine'), 'cystitis', { ...base, female: true, age: 80, weight: 45, creatinine: 2 }, doses);
    expect(r.lines[0].main.drug).toBe('fosfomycin-oral');
  });
  it('every level of every pathway gives an answer for every allergy', () => {
    for (const p of loadWardPathways()) for (const lv of p.levels) for (const allergy of ['none', 'rash', 'severe'] as const) {
      const r = recommend(p, lv.id, { ...base, allergy }, doses);
      expect(r.lines.length > 0 || !!r.stop || !!r.discuss).toBe(true);
    }
  });
});

describe('allergy safety', () => {
  it('never offers a penicillin to a patient with a penicillin allergy', () => {
    const bad: string[] = [];
    const penicillins = new Set(['amoxicillin', 'amoxicillin-clavulanate', 'piperacillin-tazobactam', 'ampicillin', 'cloxacillin', 'benzylpenicillin', 'phenoxymethylpenicillin', 'ampicillin-sulbactam']);
    for (const p of loadWardPathways()) for (const lv of p.levels) for (const allergy of ['rash', 'severe'] as const)
      for (const flags of [{}, { esbl: true }, { mrsa: true }, { pseudomonas: true }, { cro: true }, { rickettsial: true }, { pregnant: true, female: true }]) {
        const r = recommend(p, lv.id, { ...base, allergy, ...flags }, doses);
        const drugs = [...r.lines, ...r.addons.flatMap((a) => a.lines)].flatMap((l) => [l.main.drug, l.or?.drug]);
        bad.push(...drugs.filter((x) => x && penicillins.has(x)).map((x) => `${p.id}/${lv.id} ${allergy} ${JSON.stringify(flags)}: ${x}`));
      }
    expect(bad).toEqual([]);
  });
  it('never offers a cephalosporin or carbapenem after a severe penicillin allergy', () => {
    const bad: string[] = [];
    const betaLactams = /^(cef|ceph|merop|imipenem|ertapenem|ceftriax|ceftaz)/;
    for (const p of loadWardPathways()) for (const lv of p.levels)
      for (const flags of [{}, { esbl: true }, { mrsa: true }, { pseudomonas: true }, { cro: true }, { rickettsial: true }, { pregnant: true, female: true }]) {
        const r = recommend(p, lv.id, { ...base, allergy: 'severe', ...flags }, doses);
        const drugs = [...r.lines, ...r.addons.flatMap((a) => a.lines)].flatMap((l) => [l.main.drug, l.or?.drug]);
        bad.push(...drugs.filter((x) => x && betaLactams.test(x)).map((x) => `${p.id}/${lv.id} ${JSON.stringify(flags)}: ${x}`));
      }
    expect(bad).toEqual([]);
  });
});

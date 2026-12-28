import { describe, expect, it } from 'vitest';
import { loadBpRx } from '@/lib/content';
import { FLAGS, planBp, type Age, type Flag, type Input, type Taking } from '@/lib/bpRx';

const data = loadBpRx();
const p = (over: Partial<Input> = {}) => planBp({ sys: 156, dia: 96, age: 'under65', flags: [], taking: 0, ...over });
const ids = (over: Partial<Input>) => p(over).drugs.map((d) => d.id);
const RAAS = ['telmisartan', 'losartan', 'ramipril', 'perindopril', 'spironolactone'];
const THZ = ['chlorthalidone', 'indapamide'];
const BB = ['metoprolol', 'labetalol'];

describe('BP Rx', () => {
  it('never writes an unsafe drug, for every combination of conditions', () => {
    const bad = new Set<string>();
    for (let m = 0; m < 1 << FLAGS.length; m++) {
      const flags = FLAGS.filter((_, i) => m & (1 << i)).map((f) => f.id) as Flag[];
      const has = (f: Flag) => flags.includes(f);
      for (const age of ['under65', '65to79', '80plus'] as Age[]) for (const taking of [0, 1, 2, 3] as Taking[]) for (const [sys, dia] of [[156, 96], [190, 104]]) {
        const plan = planBp({ sys, dia, age, flags, taking, danger: false });
        const d = [...plan.drugs.map((x) => x.id), ...(plan.add ? [plan.add] : [])];
        const fail = (why: string) => bad.add(`${why}: ${flags.join('+')} ${age} ${taking}`);
        const count = (list: string[]) => d.filter((x) => list.includes(x)).length;
        if ((has('pregnant') || has('planning') || has('noRaas')) && count(RAAS)) fail('RAAS');
        if ((has('pregnant') || has('planning') || has('gout')) && count(THZ)) fail('thiazide');
        if (has('asthma') && count(BB)) fail('beta-blocker');
        if (has('cough') && (d.includes('ramipril') || d.includes('perindopril'))) fail('ACE inhibitor');
        if (has('hf') && d.includes('amlodipine')) fail('amlodipine in HF');
        if (count(RAAS.filter((x) => x !== 'spironolactone')) > 1 || (d.includes('amlodipine') && d.includes('cilnidipine')) || new Set(d).size !== d.length) fail('doubled');
        if (plan.tone === 'write' && !d.length) fail('empty');
        if (d.some((x) => !data.drugs[x]) || plan.avoid.some((a) => !data.avoid[a]) || (plan.why && !data.why[plan.why])) fail('missing text');
        if (has('pregnant') && sys >= 160 && plan.tone !== 'refer') fail('severe pregnancy not referred');
      }
    }
    expect([...bad].slice(0, 5)).toEqual([]);
  });
  it('starts the usual pairs', () => {
    expect(ids({})).toEqual(['telmisartan', 'amlodipine']);
    expect(ids({ flags: ['gout'] })).toEqual(['losartan', 'amlodipine']);
    expect(ids({ flags: ['stroke'] })).toEqual(['perindopril', 'indapamide']);
    expect(ids({ flags: ['mi'] })).toEqual(['metoprolol', 'ramipril']);
    expect(ids({ flags: ['angina'] })).toEqual(['metoprolol', 'amlodipine']);
    expect(ids({ flags: ['dm', 'swelling'] })).toEqual(['telmisartan', 'cilnidipine']);
    expect(p({ age: '80plus' }).drugs).toEqual([{ id: 'amlodipine', dose: 'low' }]);
  });
  it('goes to full dose, then adds the next class', () => {
    expect(p({ taking: 2 })).toMatchObject({ drugs: [{ id: 'telmisartan', dose: 'full' }, { id: 'amlodipine', dose: 'full' }], add: 'chlorthalidone' });
    expect(p({ taking: 3 }).add).toBe('spironolactone');
    expect(p({ taking: 3, flags: ['frail'] }).drugs.some((d) => d.dose === 'full')).toBe(false);
    expect(p({ taking: 3, flags: ['mi'] }).add).toBe('chlorthalidone');
    expect(p({ taking: 3, flags: ['gout'] }).next).toContain('refer');
  });
  it('asks about danger signs at 180/120 and refers if present', () => {
    expect(p({ sys: 180 }).tone).toBe('ask');
    expect(p({ dia: 120 }).tone).toBe('ask');
    expect(p({ sys: 180, danger: true }).tone).toBe('refer');
    expect(p({ sys: 180, danger: false }).tone).toBe('write');
    expect(p({ sys: 179, dia: 119 }).tone).toBe('write');
  });
  it('respects thresholds and targets', () => {
    expect(p({ sys: 139, dia: 89 }).tone).toBe('good');
    expect(p({ sys: 140, dia: 80 }).tone).toBe('write');
    expect(p({ sys: 132, dia: 78, flags: ['dm'] }).tone).toBe('hold');
    expect(p({ sys: 132, dia: 78, flags: ['dm'], taking: 2 }).tone).toBe('write');
    expect(p({ sys: 128, dia: 78, taking: 2 }).tone).toBe('good');
    expect(p({ sys: 138, dia: 86, taking: 2 }).title).toBe('Your call');
    expect(p({ sys: 112, dia: 70, taking: 2 }).title).toContain('low');
    expect(p({ sys: 145, dia: 85, age: '80plus' }).title).toBe('Your call');
  });
  it('opens every example case', () => {
    for (const c of data.cases) {
      expect(c.flags.every((f) => FLAGS.some((x) => x.id === f))).toBe(true);
      expect(['write', 'ask']).toContain(planBp({ ...c, taking: c.now.length as Taking, flags: c.flags as Flag[] }).tone);
    }
  });
});

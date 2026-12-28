import { describe, expect, it } from 'vitest';
import { checkRx, suggestRx, type Patient } from '@/lib/bpCheck';
import { FLAGS, type Age, type Flag, type Line } from '@/lib/bpRx';
import { loadBpRules, loadBpRx } from '@/lib/content';

const data = loadBpRx();
const rules = loadBpRules();
const safe: Patient['labs'] = { k: 4.2, na: 140, egfr: 90, pulse: 76 };
const pt = (o: Partial<Patient> = {}): Patient => ({ sys: 156, dia: 96, age: '65to79', flags: [], also: [], now: [], labs: safe, ...o });
const rx = (...ids: string[]): Line[] => ids.map((id) => ({ id, mg: data.drugs[id].start }));
const L = (id: string, mg: number): Line => ({ id, mg });

/** One patient and prescription that must fire each rule. A rule without a line here fails the test below. */
const FIRES: Record<string, [Partial<Patient>, Line[]]> = {
  'preg-raas': [{ flags: ['pregnant'] }, rx('telmisartan')], 'preg-arni': [{ flags: ['planning'], also: ['arni'] }, []], 'preg-diuretic': [{ flags: ['pregnant'] }, rx('indapamide')], 'preg-atenolol': [{ flags: ['pregnant'] }, rx('atenolol')],
  'dual-raas': [{}, rx('telmisartan', 'ramipril')], 'same-acei': [{}, rx('ramipril', 'enalapril')], 'same-arb': [{}, rx('losartan', 'olmesartan')], 'same-ccb': [{}, rx('amlodipine', 'cilnidipine')], 'same-thz': [{}, rx('hctz', 'chlorthalidone')], 'same-bb': [{}, rx('metoprolol', 'nebivolol')], 'same-ndhp': [{}, rx('verapamil', 'diltiazem')],
  'raas-unsafe': [{ flags: ['noRaas'] }, rx('spironolactone')], 'k-high': [{ labs: { ...safe, k: 5.6 } }, rx('spironolactone')], 'k-high-alone': [{ labs: { ...safe, k: 5.6 } }, rx('amlodipine')], 'k-border': [{ labs: { ...safe, k: 5.5 } }, rx('ramipril')],
  'cr-rise': [{ labs: { ...safe, crBefore: 1, crNow: 1.31 } }, rx('ramipril')], 'cr-3': [{ labs: { ...safe, crNow: 3.1 } }, rx('telmisartan')], 'mra-egfr30': [{ labs: { ...safe, egfr: 29 } }, rx('spironolactone')], 'mra-limits': [{ labs: { ...safe, k: 4.5 } }, rx('spironolactone')], 'mra-raas': [{}, rx('spironolactone', 'telmisartan')],
  'gout-thz': [{ flags: ['gout'] }, rx('hctz')], 'na-low': [{ labs: { ...safe, na: 129 } }, rx('chlorthalidone')], 'na-border': [{ labs: { ...safe, na: 130 } }, rx('chlorthalidone')], 'k-low': [{ labs: { ...safe, k: 3.4 } }, rx('chlorthalidone')], 'k-low-alone': [{ labs: { ...safe, k: 3.4 } }, rx('amlodipine')], 'hctz-weak': [{ labs: { ...safe, egfr: 25 } }, rx('hctz')],
  'asthma-bb': [{ flags: ['asthma'] }, rx('bisoprolol')], 'slow-stop': [{ labs: { ...safe, pulse: 49 } }, rx('diltiazem')], 'slow-warn': [{ labs: { ...safe, pulse: 50 } }, rx('metoprolol')], 'bb-ndhp': [{}, rx('metoprolol', 'verapamil')], 'hf-ndhp': [{ flags: ['hf'] }, rx('diltiazem')], 'hf-alpha': [{ flags: ['hf'] }, rx('prazosin')], 'bb-reason': [{}, rx('nebivolol')], atenolol: [{}, rx('atenolol')],
  'stop-bb': [{ now: rx('metoprolol') }, rx('amlodipine')], 'stop-clonidine': [{ now: rx('clonidine') }, rx('amlodipine')], 'insulin-bb': [{ also: ['insulin'] }, rx('metoprolol')], 'cough-acei': [{ flags: ['cough'] }, rx('perindopril')], 'swelling-amlo': [{ flags: ['swelling'] }, rx('amlodipine')], 'fall-risk': [{ age: '80plus' }, rx('prazosin')],
  'triple-whammy': [{ also: ['nsaid'] }, rx('telmisartan', 'chlorthalidone')], nsaid: [{ also: ['nsaid'] }, rx('telmisartan')], 'k-supplement': [{ also: ['potassium'] }, rx('losartan')], lithium: [{ also: ['lithium'] }, rx('hctz')], 'simva-amlo': [{ also: ['simvastatin'] }, rx('amlodipine')], 'simva-ndhp': [{ also: ['simvastatin'] }, rx('verapamil')], 'arni-acei': [{ also: ['arni'] }, rx('enalapril')], 'arni-arb': [{ also: ['arni'] }, rx('losartan')], raiser: [{ also: ['raiser'] }, []],
  'no-k': [{ labs: {} }, rx('chlorthalidone')], 'no-cr': [{ labs: {} }, rx('ramipril')], 'no-na': [{ labs: {} }, rx('indapamide')], 'no-pulse': [{ labs: {} }, rx('verapamil')], 'could-conceive': [{ age: 'under65' }, rx('ramipril')], 'egfr-60': [{ labs: { ...safe, egfr: 59 } }, []],
  'gap-raas': [{ flags: ['dm'] }, rx('amlodipine')], 'gap-mi': [{ flags: ['mi'] }, rx('ramipril')], 'gap-hf': [{ flags: ['hf'] }, rx('amlodipine')], 'gap-diuretic': [{}, rx('telmisartan', 'amlodipine', 'metoprolol')], inertia: [{ now: rx('amlodipine') }, rx('amlodipine')], 'one-drug': [{ sys: 160 }, rx('amlodipine')], 'mra-early': [{}, rx('spironolactone')], 'high-start': [{}, [L('telmisartan', 80)]],
};

describe('prescription checks', () => {
  it('fires every rule on a patient built for it, whatever the order of the drugs', () => {
    expect(Object.keys(FIRES).sort()).toEqual(rules.map((r) => r.id).sort());
    for (const [id, [p, lines]] of Object.entries(FIRES)) for (const l of [lines, [...lines].reverse()]) expect(checkRx(pt(p), l, data, rules).map((a) => a.id), id).toContain(id);
  });
  it('only names drugs, classes, conditions and medicines that exist', () => {
    const cls = new Set<string>(Object.values(data.drugs).map((d) => d.cls));
    const known: Record<string, Set<string>> = { cls, noCls: cls, two: cls, stopped: cls, drug: new Set(Object.keys(data.drugs)), stoppedDrug: new Set(Object.keys(data.drugs)), flag: new Set(FLAGS.map((f) => f.id)), noFlag: new Set(FLAGS.map((f) => f.id)), also: new Set(data.also.map((a) => a.id)), missing: new Set(['k', 'na', 'egfr', 'pulse', 'crNow']), age: new Set(['under65', '65to79', '80plus']) };
    for (const r of rules) {
      for (const c of r.when) for (const [k, v] of Object.entries('not' in c ? c.not : c)) if (known[k]) for (const x of v as string[]) expect(known[k].has(x), `${r.id} ${k} ${x}`).toBe(true);
      for (const x of r.drop ?? []) expect(cls.has(x) || x in data.drugs, `${r.id} drop ${x}`).toBe(true);
    }
    for (const d of Object.values(data.drugs)) for (const mg of [d.low, d.start, d.full]) if (mg !== undefined) expect(d.steps, d.name).toContain(mg);
  });
  it('stays quiet on an ordinary good prescription', () => {
    expect(checkRx(pt(), rx('telmisartan', 'amlodipine'), data, rules)).toEqual([]);
    expect(checkRx(pt({ labs: { ...safe, crBefore: 1, crNow: 1.3 } }), rx('telmisartan', 'amlodipine'), data, rules)).toEqual([]);
  });
  it('never suggests a prescription that its own checks would stop', () => {
    const bad = new Set<string>();
    const flags = FLAGS.map((f) => f.id);
    const sets: Flag[][] = [[], ...flags.map((f) => [f])];
    for (let i = 0; i < flags.length; i++) for (let j = i + 1; j < flags.length; j++) { sets.push([flags[i], flags[j]]); for (let k = j + 1; k < flags.length; k++) sets.push([flags[i], flags[j], flags[k]]); }
    const nows = [[], rx('atenolol'), rx('ramipril', 'telmisartan'), [L('telmisartan', 80), L('amlodipine', 10)], rx('amlodipine', 'cilnidipine', 'hctz'), rx('telmisartan', 'amlodipine', 'chlorthalidone', 'spironolactone'), rx('metoprolol', 'verapamil', 'clonidine')];
    const labs: Patient['labs'][] = [{}, safe, { k: 5.8, egfr: 25 }, { k: 5.2, na: 128, pulse: 45 }, { k: 3.2, crBefore: 1, crNow: 1.6 }];
    for (const f of sets) for (const now of nows) for (const lab of labs) for (const age of ['under65', '80plus'] as Age[]) for (const also of [[], ['lithium', 'arni']]) {
      const p = pt({ flags: f, now, labs: lab, age, also });
      const out = suggestRx(p, data, rules, false).rx;
      const hit = checkRx(p, out, data, rules).filter((r) => r.level === 'stop' && r.id !== 'preg-arni');
      if (hit.length) bad.add(`${hit.map((h) => h.id)} <- ${f} | ${now.map((n) => n.id)} -> ${out.map((n) => n.id)}`);
      if (new Set(out.map((l) => l.id)).size !== out.length) bad.add('doubled');
    }
    expect([...bad].slice(0, 6)).toEqual([]);
  }, 60_000);
  it('steps up the way the guide does', () => {
    const s = (o: Partial<Patient>) => suggestRx(pt(o), data, rules).rx;
    expect(s({})).toEqual([L('telmisartan', 40), L('amlodipine', 5)]);
    expect(s({ now: s({}) })).toEqual([L('telmisartan', 80), L('amlodipine', 10)]);
    expect(s({ now: [L('telmisartan', 80), L('amlodipine', 10)] })).toEqual([L('telmisartan', 80), L('amlodipine', 10), L('chlorthalidone', 12.5)]);
    expect(s({ now: [L('telmisartan', 80), L('amlodipine', 10), L('chlorthalidone', 12.5)] }).at(-1)?.id).toBe('spironolactone');
    expect(s({ also: ['nsaid'], now: rx('telmisartan', 'chlorthalidone') }), 'stop the painkiller before raising a dose').toEqual(rx('telmisartan', 'chlorthalidone'));
    expect(s({ flags: ['planning'], now: rx('telmisartan', 'amlodipine') })).toEqual([L('labetalol', 100)]);
  });
});

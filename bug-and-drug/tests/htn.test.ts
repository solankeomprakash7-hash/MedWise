import { describe, expect, it } from 'vitest';
import { suggestRx, type Patient } from '@/lib/bpCheck';
import { FLAGS } from '@/lib/bpRx';
import { loadBpRules, loadBpRx, loadHtn } from '@/lib/content';
import { patientBp, turn } from '@/lib/htn';

const htn = loadHtn();
const rx = loadBpRx();

describe('hypertension app', () => {
  it('has unique lesson ids that do not clash with the tabs, and a question in every lesson', () => {
    const ids = htn.lessons.map((l) => l.id);
    expect(new Set([...ids, 'learn', 'drugs', 'cases', 'treat']).size).toBe(ids.length + 4);
    for (const l of htn.lessons) expect(l.cards.some((c) => c.ask), l.id).toBe(true);
  });
  it('opens every case in Treat with known conditions, showing the same BP', () => {
    for (const c of htn.cases) {
      expect(`${c.treat.sys}/${c.treat.dia}`).toBe(c.bp);
      expect(c.treat.flags.every((f) => FLAGS.some((x) => x.id === f)), c.id).toBe(true);
    }
  });
  it('gives the same answer in Cases and in Treat', () => {
    const names = (id: string) => { const c = htn.cases.find((x) => x.id === id)!; return suggestRx(c.treat as Patient, rx, loadBpRules()).rx.map((d) => rx.drugs[d.id].name.toLowerCase()); };
    for (const id of ['clerk', 'swollen', 'gout', 'baby']) {
      const right = htn.cases.find((x) => x.id === id)!.options.find((o) => o.ok)!.t.toLowerCase();
      expect(names(id).some((n) => right.includes(n)), id).toBe(true);
    }
  });
  it('turns options without losing any, and brings the patient to target', () => {
    expect(turn([1, 2, 3], 4)).toEqual([2, 3, 1]);
    expect(patientBp(0, 14)).toEqual({ sys: 178, dia: 106 });
    expect(patientBp(14, 14)).toEqual({ sys: 124, dia: 76 });
  });
});

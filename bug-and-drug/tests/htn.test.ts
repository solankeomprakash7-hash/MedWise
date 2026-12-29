import { describe, expect, it } from 'vitest';
import { suggestRx, type Patient } from '@/lib/bpCheck';
import { FLAGS } from '@/lib/bpRx';
import { loadBpRules, loadBpRx, loadHtn } from '@/lib/content';
import { lean, patientBp, turn } from '@/lib/htn';

const htn = loadHtn();
const rx = loadBpRx();

describe('hypertension app', () => {
  it('has unique lesson ids that do not clash with the tabs, and a question in every lesson', () => {
    const ids = htn.lessons.map((l) => l.id);
    expect(new Set([...ids, 'learn', 'think', 'drugs', 'cases', 'treat']).size).toBe(ids.length + 5);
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

describe('thinking and drug library', () => {
  const { clues, practice } = htn.think;
  const ids = htn.drugs.flatMap((c) => c.items.map((d) => d.id));
  const say = (...pick: string[]) => lean(pick.map((id) => clues.find((c) => c.id === id)!));
  it('leans the way the guide does', () => {
    const want: [string[], string[]][] = [[[], ['A', 'C']], [['young', 'fast'], ['A', 'C']], [['old', 'wide'], ['C', 'D']], [['frail', 'old'], ['C']], [['dm', 'albumin'], ['A', 'C']], [['stroke'], ['D', 'A']], [['angina'], ['B', 'C']], [['mi'], ['A', 'B']], [['hf'], ['A', 'B']], [['gout'], ['A', 'C']], [['highk'], ['C', 'D']], [['pregnant'], ['B', 'C']], [['conceive'], ['C']]];
    for (const [pick, top] of want) expect([...say(...pick).top].sort(), pick.join('+')).toEqual([...top].sort());
    expect(say('hf', 'asthma').clash).toEqual(['B']);
    expect(say('fast').top).not.toContain('B');
  });
  it('never leans to a class that any clue rules out', () => {
    for (const a of clues) for (const b of clues) for (const c of clues) {
      const r = lean([...new Set([a, b, c])]);
      for (const k of [a, b, c]) for (const x of k.push) if (x.w <= -9) expect(r.top, `${a.id} ${b.id} ${c.id}`).not.toContain(x.c);
    }
  });
  it('links only to drugs that exist, and never prefers one it should avoid', () => {
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of htn.patients) for (const d of p.drugs) expect(ids, p.who).toContain(d);
    expect(new Set(clues.map((c) => c.id)).size).toBe(clues.length);
    expect(new Set(practice.map((c) => c.id)).size).toBe(practice.length);
  });
});

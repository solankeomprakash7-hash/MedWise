import { z } from 'zod';
import { planBp, type Age, type BpRxData, type Flag, type Lab, type Line, type Plan, type Taking } from './bpRx';

/** Checks a written BP prescription against the patient. Pure functions: patient and drugs in, alerts out. Rules live in data/bp-rx/rules.json. */
const text = z.string().min(1);
const list = z.array(text).min(1);
const FACTS = ['rise', 'mraRisk', 'gentle', 'three', 'unchanged', 'oneAt160', 'underFour', 'highStart'] as const;
const simple = z.union([
  z.strictObject({ cls: list }), z.strictObject({ drug: list }), z.strictObject({ flag: list }), z.strictObject({ noFlag: list }), z.strictObject({ also: list }),
  z.strictObject({ age: list }), z.strictObject({ two: list }), z.strictObject({ noCls: list }), z.strictObject({ both: z.tuple([list, list]) }),
  z.strictObject({ stopped: list }), z.strictObject({ stoppedDrug: list }), z.strictObject({ missing: list }), z.strictObject({ is: z.enum(FACTS) }),
  z.strictObject({ lab: text, op: z.enum(['>', '>=', '<', '<=']), v: z.number() }),
]);
const RuleSchema = z.object({
  id: text, level: z.enum(['stop', 'warn', 'note']), when: z.array(z.union([simple, z.strictObject({ not: simple })])).min(1),
  title: text, fix: text, src: z.enum(['igh5', 'icmr', 'guide', 'general']),
  /** Classes or drugs a suggestion must leave out when the rule fires; dropExtra keeps the first of a doubled class. */
  drop: list.optional(), dropExtra: z.boolean().optional(),
});
export const RulesSchema = z.array(RuleSchema);
export type Rule = z.infer<typeof RuleSchema>;
type Cond = z.infer<typeof simple>;

export type Patient = { sys: number; dia: number; age: Age; flags: Flag[]; labs: Partial<Record<Lab, number>>; also: string[]; now: Line[] };

export const LAB_RANGE: Record<Lab, [number, number]> = { k: [1.5, 9], na: [100, 180], egfr: [1, 160], pulse: [20, 250], crBefore: [0.2, 20], crNow: [0.2, 20] };
export const labOk = (id: Lab, v: number) => v >= LAB_RANGE[id][0] && v <= LAB_RANGE[id][1];

const isGentle = (p: Patient) => p.age === '80plus' || p.flags.includes('frail');
const creatinineRise = ({ labs: l }: Patient) => l.crBefore !== undefined && l.crNow !== undefined && l.crNow > l.crBefore * 1.3 + 1e-9;
const planFor = (p: Patient, danger?: boolean): Plan => {
  // A blood result that rules out ACE inhibitors and ARBs counts the same as the button.
  const noRaas = (p.labs.k ?? 0) > 5.5 || creatinineRise(p);
  return planBp({ ...p, flags: noRaas && !p.flags.includes('noRaas') ? [...p.flags, 'noRaas'] : p.flags, taking: Math.min(3, p.now.length) as Taking, danger });
};

export function checkRx(p: Patient, rx: Line[], data: BpRxData, rules: Rule[]): Rule[] {
  const cls = (l: Line) => data.drugs[l.id].cls as string;
  const count = (c: string[]) => rx.filter((l) => c.includes(cls(l))).length;
  const gone = p.now.filter((l) => !rx.some((x) => x.id === l.id));
  const above = p.sys >= 140 || p.dia >= 90;
  const same = p.now.length > 0 && p.now.length === rx.length && p.now.every((l) => rx.some((x) => x.id === l.id && x.mg === l.mg));
  const facts: Record<(typeof FACTS)[number], () => boolean> = {
    rise: () => creatinineRise(p),
    mraRisk: () => (p.labs.k ?? 0) >= 4.5 || (p.labs.egfr ?? 999) <= 45,
    gentle: () => isGentle(p),
    three: () => rx.length >= 3,
    // Stopping a painkiller is the change: BP is judged again without it.
    unchanged: () => same && !p.also.includes('nsaid') && planFor(p, false).tone === 'write',
    oneAt160: () => rx.length === 1 && !isGentle(p) && (p.sys >= 160 || p.dia >= 100),
    underFour: () => above && rx.length < 4,
    highStart: () => rx.some((l) => { const d = data.drugs[l.id]; const top = isGentle(p) ? d.low : d.start; return l.mg !== undefined && top !== undefined && l.mg > top && !p.now.some((n) => cls(n) === cls(l)); }),
  };
  const test = (c: Cond): boolean => {
    if ('cls' in c) return count(c.cls) > 0;
    if ('two' in c) return count(c.two) > 1;
    if ('noCls' in c) return count(c.noCls) === 0;
    if ('both' in c) return c.both.every((b) => count(b) > 0);
    if ('drug' in c) return rx.some((l) => c.drug.includes(l.id));
    if ('flag' in c) return c.flag.some((f) => p.flags.includes(f as Flag));
    if ('noFlag' in c) return !c.noFlag.some((f) => p.flags.includes(f as Flag));
    if ('also' in c) return c.also.some((a) => p.also.includes(a));
    if ('age' in c) return c.age.includes(p.age);
    // Changing to another drug of the same class is not stopping it.
    if ('stopped' in c) return gone.some((l) => c.stopped.includes(cls(l)) && count([cls(l)]) === 0);
    if ('stoppedDrug' in c) return gone.some((l) => c.stoppedDrug.includes(l.id));
    if ('missing' in c) return c.missing.every((m) => p.labs[m as Lab] === undefined);
    if ('is' in c) return facts[c.is]();
    const v = p.labs[c.lab as Lab];
    return v !== undefined && (c.op === '>' ? v > c.v : c.op === '>=' ? v >= c.v : c.op === '<' ? v < c.v : v <= c.v);
  };
  const rank = { stop: 0, warn: 1, note: 2 };
  return rules.filter((r) => r.when.every((c) => ('not' in c ? !test(c.not) : test(c)))).sort((a, b) => rank[a.level] - rank[b.level]);
}

/** What the tool would write: keep what is safe, swap what is not, then raise doses or add the next class. */
export function suggestRx(p: Patient, data: BpRxData, rules: Rule[], danger?: boolean): { plan: Plan; rx: Line[] } {
  const plan = planFor(p, danger);
  const dropped = (rx: Line[]) => {
    let left = rx;
    for (const r of checkRx(p, rx, data, rules)) if (r.drop) {
      const hit = left.filter((l) => r.drop!.includes(l.id) || r.drop!.includes(data.drugs[l.id].cls));
      const out = r.dropExtra ? hit.slice(1) : hit;
      left = left.filter((l) => !out.includes(l));
    }
    return left;
  };
  const pregnancy = p.flags.includes('pregnant') || p.flags.includes('planning');
  // In pregnancy only the drugs with a good record stay.
  const kept = dropped(p.now).filter((l) => !pregnancy || !plan.order || plan.order.includes(l.id) || l.id === 'nifedipine');
  if (plan.tone !== 'write' || !plan.order) return { plan, rx: plan.tone === 'refer' || plan.tone === 'ask' ? [] : kept };

  const gentle = isGentle(p);
  const job = (id: string) => { const c = data.drugs[id].cls; return c === 'acei' || c === 'arb' ? 'raas' : c === 'ndhp' ? 'bb' : c; };
  const rx = [...kept];
  const add = () => {
    for (const id of plan.order!) {
      if (rx.some((l) => job(l.id) === job(id))) continue;
      const next = { id, mg: gentle ? data.drugs[id].low : data.drugs[id].start };
      if (dropped([...rx, next]).length === rx.length + 1) { rx.push(next); return true; }
    }
    return false;
  };
  const swapped = kept.length < p.now.length;
  const want = pregnancy ? 1 : p.now.length === 0 ? plan.drugs.length : swapped ? p.now.length : Math.max(2, p.now.length);
  const before = rx.length;
  while (rx.length < want && add());
  if (rx.length > before || swapped || (p.now.length > 0 && p.also.includes('nsaid'))) return { plan, rx };

  // Nothing swapped or added, so go one step up on each drug, unless a warning says to hold it there.
  const hold = (l: Line) => { const c = data.drugs[l.id].cls; return ((p.labs.k ?? 0) > 5 && ['acei', 'arb', 'mra'].includes(c)) || ((p.labs.pulse ?? 99) < 60 && ['bb', 'ndhp'].includes(c)) || c === 'thz'; };
  const raised = rx.map((l) => {
    const d = data.drugs[l.id];
    const top = gentle ? d.start : d.full;
    const up = d.steps.find((s) => l.mg !== undefined && s > l.mg && s <= (top ?? 0));
    return up && !hold(l) ? { ...l, mg: up } : l;
  });
  if (raised.some((l, i) => l.mg !== rx[i].mg)) return { plan, rx: raised };
  add();
  return { plan, rx };
}

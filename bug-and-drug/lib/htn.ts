import { z } from 'zod';
import { PatientSchema } from './bpRx';

/** The hypertension app: lessons, drug library and cases. The prescribing rules live in lib/bpRx.ts. */
const text = z.string().min(1);
const list = z.array(text).min(1);
const oneRight = (o: { ok?: boolean }[]) => o.filter((x) => x.ok).length === 1;
export const FIGS = ['risk', 'seat', 'grade', 'home', 'life', 'power', 'ladder', 'raas', 'ankle', 'glom', 'half', 'speed'] as const;
export const HtnSchema = z.object({
  lessons: z.array(z.object({
    id: z.string().regex(/^[a-z]+$/), part: text, title: text, rule: text,
    cards: z.array(z.object({
      h: text, p: text.optional(), points: z.array(text).optional(), fig: z.enum(FIGS).optional(),
      ask: z.array(z.object({ t: text, ok: z.boolean().optional(), why: text })).min(3).refine(oneRight, 'needs exactly one right answer').optional(),
    })).min(3),
  })),
  drugs: z.array(z.object({
    id: z.enum(['A', 'C', 'D', 'B', '+']), name: text, does: text, never: text, how: text, avoid: list, check: list, mix: list, tell: text,
    items: z.array(z.object({
      id: z.string().regex(/^[a-z]+$/), n: text, dose: text, start: text, pick: text, watch: text, how: text, best: list, effects: list,
      lasts: text.optional(), leaves: text.optional(), avoid: list.optional(), mix: list.optional(), preg: text.optional(), proof: text.optional(), vs: text.optional(),
    })).min(1),
  })),
  /** Which drug for which patient. */
  patients: z.array(z.object({ who: text, first: text, why: text, next: text, avoid: text, drugs: list })),
  think: z.object({
    questions: z.array(z.object({ q: text, look: list, changes: text })),
    /** What one clue about a patient does to each class. -9 rules it out; 0 is a remark without weight. */
    clues: z.array(z.object({ id: text, group: text, label: text, mean: text, first: text.optional(), pick: text.optional(), proof: z.enum(['trial', 'guideline', 'practice']), push: z.array(z.object({ c: z.enum(['A', 'C', 'D', 'B']), w: z.number(), why: text })).min(1) })),
    practice: z.array(z.object({ id: text, who: text, bp: z.string().regex(/^\d+\/\d+$/), facts: text, say: text, steps: z.array(z.object({ ask: text, options: z.array(z.object({ t: text, ok: z.boolean().optional(), why: text })).min(3).refine(oneRight, 'needs exactly one right answer') })).min(3) })),
    evidence: z.array(z.object({ t: text, url: z.string().url() })),
  }),
  cases: z.array(z.object({
    id: text, who: text, bp: z.string().regex(/^\d+\/\d+$/), facts: text, q: text, why: text,
    options: z.array(z.object({ t: text, ok: z.boolean().optional() })).refine(oneRight, 'needs exactly one right answer'),
    treat: PatientSchema,
  })),
  recall: z.array(z.object({ q: text, a: text })),
});
export type Htn = z.infer<typeof HtnSchema>;
export type Lesson = Htn['lessons'][number];
export type HtnCase = Htn['cases'][number];
export type Drug = Htn['drugs'][number]['items'][number];
export type Clue = Htn['think']['clues'][number];
export type Letter = 'A' | 'C' | 'D' | 'B';

/** Before any clue: A and C are the usual pair, D is next, and B needs a reason. */
const BASE: Record<Letter, number> = { A: 1, C: 1, D: 0.5, B: -1 };
/** Adds up what the chosen clues say about each class. A teaching aid for the reasoning; prescriptions are checked in lib/bpCheck.ts. */
export function lean(clues: Clue[]) {
  const rows = (['A', 'C', 'D', 'B'] as const).map((c) => {
    const says = clues.flatMap((k) => k.push.filter((x) => x.c === c).map((x) => ({ from: k.label, w: x.w, why: x.why })));
    const out = says.some((x) => x.w <= -9);
    return { c, says, out, score: out ? -9 : BASE[c] + says.reduce((t, x) => t + x.w, 0), clash: out && says.some((x) => x.w >= 2) };
  });
  // Sort is stable, so equal scores keep the A, C, D, B order.
  const top = [...rows].sort((a, b) => b.score - a.score).filter((r) => r.score > 0).map((r) => r.c);
  const one = clues.some((k) => k.id === 'frail' || k.id === 'pregnant');
  return { rows, top: top.slice(0, one ? (clues.some((k) => k.id === 'pregnant') ? 2 : 1) : 2), join: clues.some((k) => k.id === 'pregnant') ? 'or' as const : 'and' as const, clash: rows.filter((r) => r.clash).map((r) => r.c) };
}

/** Turn the options round by a fixed amount, so the right answer is not always first but never jumps between visits. */
export const turn = <T,>(list: T[], by: number): T[] => { const k = by % list.length; return [...list.slice(k), ...list.slice(0, k)]; };

/** The home-screen patient: 178/106 with nothing learnt, 124/76 when every lesson is done. */
export const patientBp = (done: number, total: number) => { const f = total ? Math.min(1, done / total) : 0; return { sys: Math.round(178 - 54 * f), dia: Math.round(106 - 30 * f) }; };

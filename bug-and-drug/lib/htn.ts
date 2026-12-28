import { z } from 'zod';

/** The hypertension app: lessons, drug library and cases. The prescribing rules live in lib/bpRx.ts. */
const text = z.string().min(1);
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
  drugs: z.array(z.object({ id: text, name: text, does: text, never: text, items: z.array(z.object({ n: text, dose: text, pick: text, watch: text })) })),
  cases: z.array(z.object({
    id: text, who: text, bp: z.string().regex(/^\d+\/\d+$/), facts: text, q: text, why: text,
    options: z.array(z.object({ t: text, ok: z.boolean().optional() })).refine(oneRight, 'needs exactly one right answer'),
    treat: z.object({ sys: z.number(), dia: z.number(), age: z.enum(['under65', '65to79', '80plus']), taking: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]), flags: z.array(z.string()) }),
  })),
  recall: z.array(z.object({ q: text, a: text })),
});
export type Htn = z.infer<typeof HtnSchema>;
export type Lesson = Htn['lessons'][number];
export type HtnCase = Htn['cases'][number];

/** Turn the options round by a fixed amount, so the right answer is not always first but never jumps between visits. */
export const turn = <T,>(list: T[], by: number): T[] => { const k = by % list.length; return [...list.slice(k), ...list.slice(0, k)]; };

/** The home-screen patient: 178/106 with nothing learnt, 124/76 when every lesson is done. */
export const patientBp = (done: number, total: number) => { const f = total ? Math.min(1, done / total) : 0; return { sys: Math.round(178 - 54 * f), dia: Math.round(106 - 30 * f) }; };

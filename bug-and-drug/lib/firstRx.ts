/* First Prescription: a practice patient started on BP treatment. Content is in data/first-prescription; this is its shape and its marking. */
import { z } from 'zod';

const Bp = z.object({ sys: z.number().int(), dia: z.number().int(), label: z.string() });
const Grade = z.enum(['best', 'ok', 'poor']);
const Option = z.object({
  id: z.string(), label: z.string(), grade: Grade.optional(), feedback: z.string().optional(),
  /** multi and fix steps: true = should be picked, false = should not, null = not scored */
  right: z.boolean().nullable().optional(), why: z.string().optional(), after: Bp.optional(),
});
const Block = z.object({ situation: z.string(), question: z.string(), options: z.array(Option).min(3), result: z.string(), sources: z.array(z.string()).min(1) });
const Base = z.object({
  id: z.string(), when: z.string(), title: z.string(),
  /** the reading a visit opens with, and the reading that follows the decision */
  before: Bp.optional(), after: Bp.optional(),
  show: z.enum(['home', 'guidelines', 'guidelinesBefore']).optional(), labs: z.array(z.tuple([z.string(), z.string()])).optional(),
});
const EFFECTS = ['cough', 'ankle', 'kidney'] as const;

export const RxCaseSchema = z.object({
  id: z.string(), title: z.string(),
  patient: z.object({ name: z.string(), line: z.string(), story: z.string(), facts: z.array(z.tuple([z.string(), z.string()])) }),
  start: Bp,
  sources: z.record(z.string(), z.object({ short: z.string(), kind: z.enum(['Guideline', 'Trial', 'Study']), url: z.url() })),
  guidelines: z.array(z.object({ source: z.string(), name: z.string(), start: z.string(), target: z.string(), sys: z.number(), dia: z.number() })),
  home: z.array(z.tuple([z.number(), z.number()])).length(7),
  steps: z.array(z.union([
    Base.extend({ kind: z.enum(['fix', 'multi', 'single', 'pair']) }).extend(Block.shape),
    Base.extend({ kind: z.literal('branch'), branches: z.record(z.enum(EFFECTS), Block) }),
  ])),
  pairs: z.object({ best: z.string(), raasDiuretic: z.string(), ccbDiuretic: z.string(), single: z.string(), raasBoth: z.string(), bb: z.string() }),
  regimens: z.record(z.string(), z.object({ name: z.string(), pill: z.string(), effect: z.enum(EFFECTS) })),
  /** true once the owner has checked every line */
  reviewed: z.boolean(),
});
export type RxCase = z.infer<typeof RxCaseSchema>;
export type RxStep = RxCase['steps'][number];
export type RxBlock = z.infer<typeof Block>;
export type RxGrade = z.infer<typeof Grade>;
export type RxBp = z.infer<typeof Bp>;

/** Marks one or two drug classes, and gives the regimen the story continues on (an unsuitable pick becomes ARB + CCB). */
export function markPair(picked: string[]): { grade: RxGrade; why: keyof RxCase['pairs']; regimen: string } {
  const key = [...picked].sort().join('+');
  const has = (x: string) => picked.includes(x);
  const raas = has('acei') || has('arb');
  const swap = 'arb+ccb';
  if (has('acei') && has('arb')) return { grade: 'poor', why: 'raasBoth', regimen: swap };
  if (has('bb')) return { grade: 'poor', why: 'bb', regimen: swap };
  if (picked.length < 2) return { grade: 'ok', why: 'single', regimen: swap };
  if (raas && has('ccb')) return { grade: 'best', why: 'best', regimen: key };
  if (raas) return { grade: 'ok', why: 'raasDiuretic', regimen: key };
  return { grade: 'ok', why: 'ccbDiuretic', regimen: swap };
}

/** Marks a pick-all-that-apply step: every miss or wrong pick counts once; unscored options never count. */
export function markMulti(options: RxBlock['options'], picked: string[]): RxGrade {
  const errors = options.filter((o) => o.right != null && o.right !== picked.includes(o.id)).length;
  return errors === 0 ? 'best' : errors <= 2 ? 'ok' : 'poor';
}

/** Home BP the way IGH-V asks: drop day 1, average the rest. */
export function homeAverage(days: [number, number][]) {
  const rest = days.slice(1);
  const mean = (i: 0 | 1) => Math.round(rest.reduce((s, d) => s + d[i], 0) / rest.length);
  return { sys: mean(0), dia: mean(1) };
}

const POINTS = { best: 2, ok: 1, poor: 0 };
export const rxScore = (grades: RxGrade[]) => Math.round((100 * grades.reduce((s, g) => s + POINTS[g], 0)) / (2 * grades.length));

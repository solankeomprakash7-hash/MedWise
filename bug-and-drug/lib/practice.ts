/* Pure logic for the Practice section: case scoring, spaced repetition, the daily challenge and Build-a-Regimen.
   Shared by server, browser and tests; no React, no storage. */
import { cellIndex, ratingAt, type CompactMatrix } from './compact';

/* ---------- Case simulator ---------- */

export type MeterKey = 'outcome' | 'spectrum' | 'collateral' | 'cost' | 'toxicity';
export type Meters = Record<MeterKey, number>;
export const METER_KEYS: MeterKey[] = ['outcome', 'spectrum', 'collateral', 'cost', 'toxicity'];
export const METER_META: Record<MeterKey, { label: string; goodHigh: boolean; hint: string }> = {
  outcome: { label: 'Outcome', goodHigh: true, hint: 'How well the patient does' },
  spectrum: { label: 'Spectrum used', goodHigh: false, hint: 'How broad your choices were' },
  collateral: { label: 'Collateral damage', goodHigh: false, hint: 'C. difficile, resistance and gut flora' },
  cost: { label: 'Cost', goodHigh: false, hint: 'Drug and hospital cost' },
  toxicity: { label: 'Toxicity', goodHigh: false, hint: 'Kidney, ear, blood and other harm' },
};

type ScoredChoice = { scores: Meters; ideal: boolean };

/** The running meters: the average of every choice made so far. */
export function caseMeters(choices: ScoredChoice[]): Meters {
  const m: Meters = { outcome: 0, spectrum: 0, collateral: 0, cost: 0, toxicity: 0 };
  if (choices.length === 0) return m;
  for (const k of METER_KEYS) m[k] = Math.round(choices.reduce((s, c) => s + c.scores[k], 0) / choices.length);
  return m;
}

/** One 0–100 steward score: half the outcome, half the restraint (100 minus the average harm meters). */
export function stewardScore(m: Meters): number {
  const harm = (m.spectrum + m.collateral + m.cost + m.toxicity) / 4;
  return Math.round(m.outcome * 0.5 + (100 - harm) * 0.5);
}

export function stewardVerdict(score: number, idealCount: number, steps: number): string {
  if (idealCount === steps) return 'A steward’s path: every decision matched the ideal.';
  if (score >= 75) return 'Strong. A few decisions were broader or longer than needed.';
  if (score >= 60) return 'Safe for the patient, but more antibiotic than the case needed.';
  return 'Review the debrief: the patient or the ecology paid for some of these choices.';
}

/* ---------- Flashcards: spaced repetition (1, 3, 7, 14 days) ---------- */

export const SRS_DAYS = [1, 3, 7, 14] as const;
export type CardState = { box: number; due: number; seen: number };
const DAY = 86_400_000;

/** "Again" puts the card back to learning (box -1) and shows it again this session;
    "Got it" moves it up one box: 1, then 3, 7 and 14 days. */
export function reviewCard(prev: CardState | undefined, gotIt: boolean, now: number): CardState {
  const seen = (prev?.seen ?? 0) + 1;
  if (!gotIt) return { box: -1, due: now, seen };
  const box = Math.min((prev?.box ?? -1) + 1, SRS_DAYS.length - 1);
  return { box, due: now + SRS_DAYS[box] * DAY, seen };
}

export const isDue = (s: CardState | undefined, now: number) => !s || s.due <= now;

/* ---------- Daily challenge ---------- */

/** Day number in India Standard Time (UTC+5:30), so the question changes at Indian midnight. */
export function istDay(date: Date): number {
  return Math.floor((date.getTime() + 5.5 * 3_600_000) / DAY);
}

/** A fixed shuffle of the question pool, so consecutive days come from different modules. */
export function dailyIndex(day: number, poolSize: number): number {
  if (poolSize <= 0) return 0;
  // Multiply by a constant co-prime with the pool size: a cheap, stable permutation.
  let k = 7919;
  while (gcd(k, poolSize) !== 1) k += 2;
  return ((day % poolSize) * k) % poolSize;
}
function gcd(a: number, b: number): number { return b === 0 ? a : gcd(b, a % b); }

export type Streak = { last: number; streak: number; best: number; history: Record<string, boolean> };
export const EMPTY_STREAK: Streak = { last: -1, streak: 0, best: 0, history: {} };

/** Playing on consecutive days keeps the streak; missing a day starts it again at 1. Answering twice in a day changes nothing. */
export function playDaily(s: Streak, day: number, correct: boolean): Streak {
  if (s.history[day] !== undefined) return s;
  const streak = s.last === day - 1 ? s.streak + 1 : 1;
  return { last: day, streak, best: Math.max(s.best, streak), history: { ...s.history, [day]: correct } };
}

/** The streak as it stands today (0 if yesterday was missed). */
export const currentStreak = (s: Streak, today: number) => (s.last === today || s.last === today - 1 ? s.streak : 0);

/* ---------- Build-a-Regimen ---------- */

export type RegimenRow = {
  oi: number;
  need: 'must' | 'consider';
  /** drugs that reliably cover it (Preferred or Active; also Urinary only in a urinary syndrome) */
  by: number[];
  /** drugs with only Variable or Combination-only activity */
  partial: number[];
};
export type RegimenCheck = { rows: RegimenRow[]; gaps: number[]; considerGaps: number[]; overlaps: number[]; adds: { di: number; orgs: number[] }[]; redundant: number[] };

export function checkRegimen(m: CompactMatrix, organisms: { oi: number; need: 'must' | 'consider' }[], drugs: number[], urinary: boolean): RegimenCheck {
  const covers = (di: number, oi: number) => {
    const r = ratingAt(m, cellIndex(m, di, oi));
    return r === 'preferred' || r === 'active' || (urinary && r === 'urinary_only');
  };
  const partly = (di: number, oi: number) => {
    const r = ratingAt(m, cellIndex(m, di, oi));
    return r === 'variable' || r === 'combination_only';
  };
  const rows = organisms.map(({ oi, need }) => ({ oi, need, by: drugs.filter((di) => covers(di, oi)), partial: drugs.filter((di) => !covers(di, oi) && partly(di, oi)) }));
  const adds = drugs.slice(1).map((di, k) => ({
    di,
    orgs: rows.filter((r) => r.by.includes(di) && !drugs.slice(0, k + 1).some((e) => r.by.includes(e))).map((r) => r.oi),
  }));
  return {
    rows,
    gaps: rows.filter((r) => r.need === 'must' && r.by.length === 0).map((r) => r.oi),
    considerGaps: rows.filter((r) => r.need === 'consider' && r.by.length === 0).map((r) => r.oi),
    overlaps: rows.filter((r) => r.by.length >= 2).map((r) => r.oi),
    adds,
    // a drug is redundant within this syndrome if every organism it covers is already covered by the others
    redundant: drugs.length < 2 ? [] : drugs.filter((di) => rows.every((r) => !r.by.includes(di) || r.by.length >= 2)),
  };
}

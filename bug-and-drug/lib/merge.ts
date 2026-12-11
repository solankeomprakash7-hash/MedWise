/* Merging progress saved on this device with progress saved in the account. Pure; tested.
   Nothing is ever lost: each item keeps the furthest-along version from either side. */
import type { Progress } from './progress';
import type { CardState, Streak } from './practice';

export type SyncState = {
  progress?: Progress;
  cards?: Record<string, CardState>;
  daily?: Streak & { picks?: Record<string, string> };
  missed?: string[];
  cases?: Record<string, { best: number; plays: number }>;
};

const max = (a?: number, b?: number) => (a === undefined ? b : b === undefined ? a : Math.max(a, b));

export function mergeProgress(a?: Progress, b?: Progress): Progress | undefined {
  if (!a || !b) return a ?? b;
  const lessons: Progress['lessons'] = { ...a.lessons };
  for (const [k, l] of Object.entries(b.lessons)) {
    const x = lessons[k];
    if (!x) { lessons[k] = l; continue; }
    const best = (x.quizScore ?? -1) >= (l.quizScore ?? -1) ? x : l;
    lessons[k] = { completedAt: max(x.completedAt, l.completedAt), visitedAt: max(x.visitedAt, l.visitedAt), quizScore: best.quizScore, quizTotal: best.quizTotal };
    for (const key of Object.keys(lessons[k]) as (keyof typeof lessons[string])[]) if (lessons[k][key] === undefined) delete lessons[k][key];
  }
  const last = !a.last ? b.last : !b.last ? a.last : a.last.at >= b.last.at ? a.last : b.last;
  return { v: 1, lessons, ...(last && { last }) };
}

export function mergeState(a: SyncState, b: SyncState): SyncState {
  const cards: Record<string, CardState> = { ...a.cards };
  for (const [k, c] of Object.entries(b.cards ?? {})) if (!cards[k] || c.seen > cards[k].seen) cards[k] = c;
  const cases: SyncState['cases'] = { ...a.cases };
  for (const [k, c] of Object.entries(b.cases ?? {})) cases[k] = cases[k] ? { best: Math.max(cases[k].best, c.best), plays: Math.max(cases[k].plays, c.plays) } : c;
  let daily = a.daily ?? b.daily;
  if (a.daily && b.daily) {
    const later = a.daily.last >= b.daily.last ? a.daily : b.daily;
    daily = { ...later, best: Math.max(a.daily.best, b.daily.best), history: { ...b.daily.history, ...a.daily.history }, picks: { ...b.daily.picks, ...a.daily.picks } };
  }
  return {
    progress: mergeProgress(a.progress, b.progress),
    cards,
    daily,
    missed: [...new Set([...(a.missed ?? []), ...(b.missed ?? [])])],
    cases,
  };
}

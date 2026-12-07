import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * SM-2 spaced repetition, running quietly behind Guess-first and card drills.
 * An item is a fact like "mem:pae" (does meropenem cover Pseudomonas?). Quality 0–5.
 */
export interface SrsItem { ef: number; interval: number; reps: number; due: number; lapses: number }
interface SrsState {
  items: Record<string, SrsItem>;
  grade: (id: string, quality: number) => void;
  due: (now?: number) => string[];
}
const DAY = 86_400_000;

export function sm2(prev: SrsItem | undefined, q: number, now = Date.now()): SrsItem {
  const it = prev ?? { ef: 2.5, interval: 0, reps: 0, due: now, lapses: 0 };
  let { ef, interval, reps, lapses } = it;
  if (q < 3) {
    reps = 0;
    interval = 0; // comes back this session / today
    lapses += 1;
  } else {
    reps += 1;
    interval = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(interval * ef);
  }
  ef = Math.max(1.3, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  return { ef, interval, reps, lapses, due: now + (interval === 0 ? 10 * 60_000 : interval * DAY) };
}

export const useSrs = create<SrsState>()(
  persist(
    (set, get) => ({
      items: {},
      grade: (id, q) => set((s) => ({ items: { ...s.items, [id]: sm2(s.items[id], q) } })),
      due: (now = Date.now()) =>
        Object.entries(get().items)
          .filter(([, v]) => v.due <= now)
          .sort((a, b) => a[1].ef - b[1].ef)
          .map(([k]) => k),
    }),
    { name: 'medwise-bd:srs', version: 1 },
  ),
);

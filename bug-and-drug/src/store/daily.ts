import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const prevKey = (k: string) => { const d = new Date(`${k}T12:00:00`); d.setDate(d.getDate() - 1); return dayKey(d); };

interface DailyState {
  last: string | null;
  streak: number;
  best: number;
  done: Record<string, { pick: string; right: boolean }>;
  /** Record today's answer. Playing keeps the streak alive; getting it right is a bonus. */
  play: (pick: string, right: boolean) => void;
}
export const useDaily = create<DailyState>()(
  persist(
    (set, get) => ({
      last: null,
      streak: 0,
      best: 0,
      done: {},
      play: (pick, right) => {
        const today = dayKey();
        const s = get();
        if (s.done[today]) return;
        const streak = s.last === prevKey(today) ? s.streak + 1 : 1;
        set({ last: today, streak, best: Math.max(s.best, streak), done: { ...s.done, [today]: { pick, right } } });
      },
    }),
    { name: 'medwise-bd:daily', version: 1 },
  ),
);
/** The streak as it stands today: it breaks only once a whole day has been missed. */
export function liveStreak(s: { last: string | null; streak: number }) {
  const today = dayKey();
  return s.last === today || s.last === prevKey(today) ? s.streak : 0;
}

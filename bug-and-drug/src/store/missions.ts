import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface MissionState {
  best: Record<string, number>;
  attempts: Record<string, number>;
  played: number;
  record: (id: string, score: number) => void;
}
export const useMissions = create<MissionState>()(
  persist(
    (set) => ({
      best: {},
      attempts: {},
      played: 0,
      record: (id, score) =>
        set((s) => ({
          best: { ...s.best, [id]: Math.max(score, s.best[id] ?? 0) },
          attempts: { ...s.attempts, [id]: (s.attempts[id] ?? 0) + 1 },
          played: s.played + 1,
        })),
    }),
    { name: 'medwise-bd:missions', version: 1 },
  ),
);

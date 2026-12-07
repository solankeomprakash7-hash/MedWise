import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { organisms } from '../data';

/** Game progress: unlocked cards and the queue of unlock animations still to show. */
export interface Unlock { kind: 'bug' | 'drug'; id: string }
interface GameState {
  bugs: Record<string, true>;
  drugsSeen: Record<string, true>;
  queue: Unlock[];
  wavesFired: number;
  unlock: (u: Unlock) => void;
  shiftQueue: () => void;
  countWave: () => void;
}

const starters = Object.fromEntries(organisms.filter((o) => o.starter).map((o) => [o.id, true as const]));

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      bugs: starters,
      drugsSeen: {},
      queue: [],
      wavesFired: 0,
      unlock: (u) => {
        const s = get();
        const have = u.kind === 'bug' ? s.bugs[u.id] : s.drugsSeen[u.id];
        if (have) return;
        set(
          u.kind === 'bug'
            ? { bugs: { ...s.bugs, [u.id]: true }, queue: [...s.queue, u] }
            : { drugsSeen: { ...s.drugsSeen, [u.id]: true }, queue: [...s.queue, u] },
        );
      },
      shiftQueue: () => set((s) => ({ queue: s.queue.slice(1) })),
      countWave: () => set((s) => ({ wavesFired: s.wavesFired + 1 })),
    }),
    { name: 'medwise-bd:game', version: 1, partialize: (s) => ({ bugs: s.bugs, drugsSeen: s.drugsSeen, wavesFired: s.wavesFired }) },
  ),
);

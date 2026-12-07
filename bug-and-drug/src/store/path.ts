import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Learning-path progress: which chapter steps are done, keyed "chapter:index". Also exam stats. */
interface PathState {
  done: Record<string, true>;
  mark: (key: string) => void;
  quiz: Record<string, { right: number; total: number }>;
  recordQuiz: (chapter: string, right: number, total: number) => void;
}
export const usePath = create<PathState>()(
  persist(
    (set) => ({
      done: {},
      mark: (key) => set((s) => (s.done[key] ? s : { done: { ...s.done, [key]: true } })),
      quiz: {},
      recordQuiz: (chapter, right, total) => set((s) => {
        const prev = s.quiz[chapter];
        return prev && prev.right / prev.total >= right / total ? s : { quiz: { ...s.quiz, [chapter]: { right, total } } };
      }),
    }),
    { name: 'medwise-bd:path', version: 1 },
  ),
);

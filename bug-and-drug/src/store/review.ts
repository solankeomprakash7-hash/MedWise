import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Items the reviewer has ticked on this device. The permanent fix is reviewed: true in the JSON. */
interface ReviewState {
  checked: Record<string, boolean>;
  toggle: (id: string) => void;
}
export const useReview = create<ReviewState>()(
  persist(
    (set) => ({
      checked: {},
      toggle: (id) => set((s) => ({ checked: { ...s.checked, [id]: !s.checked[id] } })),
    }),
    { name: 'medwise-bd:review', version: 1 },
  ),
);

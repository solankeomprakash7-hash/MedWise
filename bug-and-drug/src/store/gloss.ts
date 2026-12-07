import { create } from 'zustand';
/** Which glossary entry is open, if any. */
export const useGloss = create<{ id: string | null; open: (id: string) => void; close: () => void }>()((set) => ({
  id: null,
  open: (id) => set({ id }),
  close: () => set({ id: null }),
}));

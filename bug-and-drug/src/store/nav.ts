import { create } from 'zustand';

export type TabId = 'learn' | 'practice' | 'library' | 'decide' | 'path' | 'map' | 'cards' | 'exam' | 'missions' | 'hospital' | 'theatre' | 'twobodies';
/** Top-level tab a screen lives under: Map, Cards and Theatre sit in Library; Missions and Exam in Practice. */
export function parentOf(t: TabId): TabId {
  if (t === 'map' || t === 'cards' || t === 'theatre' || t === 'twobodies') return 'library';
  if (t === 'missions' || t === 'exam') return 'practice';
  if (t === 'path') return 'learn';
  return t;
}
export interface MapPreset { mode: 'guess' | 'fire'; drug: string; stepKey?: string }
/** Cross-screen navigation: lets a bug card open the Theatre, or a path step open the map. */
interface NavState {
  tab: TabId;
  dir: number;
  order: TabId[];
  detail: { kind: 'bug' | 'drug'; id: string } | null;
  theatre: string | null;
  mapPreset: MapPreset | null;
  go: (t: TabId) => void;
  setOrder: (o: TabId[]) => void;
  openDetail: (d: { kind: 'bug' | 'drug'; id: string } | null) => void;
  openTheatre: (id: string) => void;
  openMap: (p: MapPreset) => void;
  takeMapPreset: () => MapPreset | null;
}
export const useNav = create<NavState>()((set, get) => ({
  tab: 'decide',
  dir: 1,
  order: ['learn', 'decide', 'practice', 'library', 'hospital'],
  detail: null,
  theatre: null,
  mapPreset: null,
  go: (t) => {
    const { tab: cur, order } = get();
    if (t === cur) return;
    set({ tab: t, dir: order.indexOf(parentOf(t)) >= order.indexOf(parentOf(cur)) ? 1 : -1 });
  },
  setOrder: (order) => set((s) => ({ order, tab: order.includes(parentOf(s.tab)) ? s.tab : order[0] })),
  openDetail: (detail) => set({ detail }),
  openTheatre: (id) => {
    get().go('theatre');
    set({ theatre: id, detail: null });
  },
  openMap: (p) => { set({ mapPreset: p }); get().go('map'); },
  takeMapPreset: () => { const p = get().mapPreset; if (p) set({ mapPreset: null }); return p; },
}));

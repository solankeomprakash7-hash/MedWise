import { create } from 'zustand';

export type TabId = 'map' | 'cards' | 'missions' | 'hospital' | 'theatre';
/** Cross-screen navigation: lets a bug card open the Theatre, or a mission open a card. */
interface NavState {
  tab: TabId;
  dir: number;
  detail: { kind: 'bug' | 'drug'; id: string } | null;
  theatre: string | null;
  go: (t: TabId) => void;
  openDetail: (d: { kind: 'bug' | 'drug'; id: string } | null) => void;
  openTheatre: (id: string) => void;
}
const order: TabId[] = ['map', 'cards', 'missions', 'hospital', 'theatre'];
export const useNav = create<NavState>()((set, get) => ({
  tab: 'map',
  dir: 1,
  detail: null,
  theatre: null,
  go: (t) => {
    const cur = get().tab;
    if (t === cur) return;
    set({ tab: t, dir: order.indexOf(t) > order.indexOf(cur) ? 1 : -1 });
  },
  openDetail: (detail) => set({ detail }),
  openTheatre: (id) => {
    get().go('theatre');
    set({ theatre: id, detail: null });
  },
}));

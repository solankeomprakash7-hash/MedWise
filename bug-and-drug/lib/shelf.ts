'use client';
/* Recently viewed and saved (starred) drugs, bugs and pages, kept on this phone (localStorage). */
import { useSyncExternalStore } from 'react';

export type ShelfItem = { href: string; name: string; kind: 'drug' | 'bug' | 'card' | 'page' };
const KEYS = { recent: 'bd_recent_v1', saved: 'bd_saved_v1' } as const;
type Which = keyof typeof KEYS;
const EV = 'bd:shelf';
const cache: Partial<Record<Which, { raw: string | null; list: ShelfItem[] }>> = {};

function read(which: Which): ShelfItem[] {
  if (typeof window === 'undefined') return EMPTY;
  const raw = localStorage.getItem(KEYS[which]);
  const c = cache[which];
  if (c && c.raw === raw) return c.list;
  let list: ShelfItem[] = [];
  try { list = raw ? JSON.parse(raw) : []; } catch { list = []; }
  cache[which] = { raw, list };
  return list;
}
const EMPTY: ShelfItem[] = [];
function write(which: Which, list: ShelfItem[]) {
  try { localStorage.setItem(KEYS[which], JSON.stringify(list)); } catch { /* private mode */ }
  window.dispatchEvent(new Event(EV));
}
const subscribe = (fn: () => void) => {
  window.addEventListener(EV, fn);
  window.addEventListener('storage', fn);
  return () => { window.removeEventListener(EV, fn); window.removeEventListener('storage', fn); };
};
export const useShelf = (which: Which) => useSyncExternalStore(subscribe, () => read(which), () => EMPTY);

export function addRecent(item: ShelfItem) {
  write('recent', [item, ...read('recent').filter((i) => i.href !== item.href)].slice(0, 8));
}
export function toggleSaved(item: ShelfItem) {
  const list = read('saved');
  write('saved', list.some((i) => i.href === item.href) ? list.filter((i) => i.href !== item.href) : [item, ...list].slice(0, 50));
}

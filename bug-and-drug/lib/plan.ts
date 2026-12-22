'use client';
/* Does this browser's signed-in person have the full plan? Asked once per page load (/api/me), shared by every locked part.
   Signed-out visitors are known free at once, with no network call. */
import { useSyncExternalStore } from 'react';
import { withBase } from './base';

export type Plan = { ready: boolean; signedIn: boolean; pro: boolean };
const SERVER: Plan = { ready: false, signedIn: false, pro: false };
let state: Plan = SERVER;
let asked = false;
const subs = new Set<() => void>();
const set = (p: Plan) => { state = p; subs.forEach((f) => f()); };

function ask() {
  const si = document.cookie.split('; ').includes('mw_si=1');
  if (!si) { set({ ready: true, signedIn: false, pro: false }); return; }
  fetch(withBase('/api/me')).then((r) => r.json()).then((d: { pro?: boolean }) => set({ ready: true, signedIn: true, pro: !!d.pro }))
    .catch(() => set({ ready: true, signedIn: true, pro: false }));
}
function subscribe(f: () => void) {
  subs.add(f);
  if (!asked) { asked = true; ask(); window.addEventListener('bd:plan', ask); }
  return () => { subs.delete(f); };
}
export const usePlan = () => useSyncExternalStore(subscribe, () => state, () => SERVER);

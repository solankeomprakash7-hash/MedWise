'use client';
/* Where the reader works: region of India and care setting. Kept in localStorage, shared across tabs and components. */
import { useSyncExternalStore } from 'react';

export const REGIONS = ['North', 'South', 'East', 'West', 'Central'] as const;
export const SETTINGS = [
  { id: 'opd', label: 'OPD' },
  { id: 'ward', label: 'Ward' },
  { id: 'icu', label: 'ICU' },
] as const;
export type Setup = { region?: (typeof REGIONS)[number]; setting?: (typeof SETTINGS)[number]['id'] };

const KEY = 'bd:setup';
const EVT = 'bd:setup';
let cache: { raw: string | null; val: Setup } = { raw: null, val: {} };

function read(): Setup {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* private mode */ }
  if (raw !== cache.raw) {
    let val: Setup = {};
    try { val = raw ? JSON.parse(raw) : {}; } catch { /* bad value */ }
    cache = { raw, val };
  }
  return cache.val;
}
const EMPTY: Setup = {};
function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  window.addEventListener('storage', cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener('storage', cb); };
}

export function useSetup(): [Setup, (patch: Setup) => void] {
  const setup = useSyncExternalStore(subscribe, read, () => EMPTY);
  const update = (patch: Setup) => {
    try { localStorage.setItem(KEY, JSON.stringify({ ...read(), ...patch })); } catch { /* ignore */ }
    window.dispatchEvent(new Event(EVT));
  };
  return [setup, update];
}

'use client';
/* A tiny saved-on-this-device store for Practice (flashcard boxes, daily streak, missed questions, case scores).
   From Phase 8 it is also synced to the learner's account. */
import { useSyncExternalStore } from 'react';

type Entry<T> = { cache: T | null; listeners: Set<() => void>; empty: T };
const entries = new Map<string, Entry<unknown>>();

function entry<T>(key: string, empty: T): Entry<T> {
  let e = entries.get(key) as Entry<T> | undefined;
  if (!e) { e = { cache: null, listeners: new Set(), empty }; entries.set(key, e as Entry<unknown>); }
  return e;
}

export function readStore<T>(key: string, empty: T): T {
  const e = entry(key, empty);
  if (e.cache !== null) return e.cache;
  try {
    const raw = window.localStorage.getItem(key);
    e.cache = raw ? (JSON.parse(raw) as T) : empty;
  } catch {
    e.cache = empty;
  }
  return e.cache;
}

export function writeStore<T>(key: string, empty: T, next: T) {
  const e = entry(key, empty);
  e.cache = next;
  try { window.localStorage.setItem(key, JSON.stringify(next)); } catch { /* private mode: keep in memory */ }
  e.listeners.forEach((l) => l());
  window.dispatchEvent(new Event('mw-local-change'));
}

export function useStore<T>(key: string, empty: T): T {
  return useSyncExternalStore(
    (cb) => {
      const e = entry(key, empty);
      e.listeners.add(cb);
      const onStorage = (ev: StorageEvent) => { if (ev.key === key) { e.cache = null; cb(); } };
      window.addEventListener('storage', onStorage);
      return () => { e.listeners.delete(cb); window.removeEventListener('storage', onStorage); };
    },
    () => readStore(key, empty),
    () => empty,
  );
}

export const KEYS = {
  cards: 'mw-bd-cards',
  daily: 'mw-bd-daily',
  missed: 'mw-bd-missed',
  cases: 'mw-bd-cases',
} as const;

/** Overwrite a store without announcing a local change (used when merging with the account). */
export function replaceStore<T>(key: string, empty: T, next: T) {
  const e = entry(key, empty);
  e.cache = next;
  try { window.localStorage.setItem(key, JSON.stringify(next)); } catch { /* ignore */ }
  e.listeners.forEach((l) => l());
}

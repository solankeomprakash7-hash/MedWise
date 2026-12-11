'use client';
/* Learning progress, saved on this device (localStorage). From Phase 8 it is also synced to the learner's account. */
import { useSyncExternalStore } from 'react';

export type LessonProgress = { completedAt?: number; quizScore?: number; quizTotal?: number; visitedAt?: number };
export type Progress = { v: 1; lessons: Record<string, LessonProgress>; last?: { module: string; lesson: string; title: string; at: number } };

export const PROGRESS_KEY = 'mw-bug-drug-progress';
const KEY = PROGRESS_KEY;
const EMPTY: Progress = { v: 1, lessons: {} };
const listeners = new Set<() => void>();
let cache: Progress | null = null;

export const lessonKey = (moduleId: string, slug: string) => `${moduleId}/${slug}`;

function read(): Progress {
  if (cache) return cache;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(KEY) : null;
    const parsed = raw ? (JSON.parse(raw) as Progress) : EMPTY;
    cache = parsed?.v === 1 && parsed.lessons ? parsed : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: Progress) {
  cache = next;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep in memory */ }
  listeners.forEach((l) => l());
  window.dispatchEvent(new Event('mw-local-change'));
}

export function updateLesson(key: string, patch: Partial<LessonProgress>) {
  const p = read();
  write({ ...p, lessons: { ...p.lessons, [key]: { ...p.lessons[key], ...patch } } });
}

export function markVisited(moduleId: string, lesson: string, title: string) {
  const p = read();
  const key = lessonKey(moduleId, lesson);
  write({ ...p, last: { module: moduleId, lesson, title, at: Date.now() }, lessons: { ...p.lessons, [key]: { ...p.lessons[key], visitedAt: Date.now() } } });
}

/** Keeps the best score, so a retry never lowers it. */
export function recordQuiz(key: string, score: number, total: number) {
  const prev = read().lessons[key];
  if (prev?.quizScore !== undefined && prev.quizScore >= score) return;
  updateLesson(key, { quizScore: score, quizTotal: total });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; cb(); } };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(cb); window.removeEventListener('storage', onStorage); };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Share of a module's lessons completed, 0–1. */
export function moduleShare(p: Progress, moduleId: string, slugs: string[]) {
  if (!slugs.length) return 0;
  return slugs.filter((s) => p.lessons[lessonKey(moduleId, s)]?.completedAt).length / slugs.length;
}

/** Replace the saved progress (used when merging with the account). */
export function replaceProgress(next: Progress) { cache = next; try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ } listeners.forEach((l) => l()); }
export const readProgress = () => read();

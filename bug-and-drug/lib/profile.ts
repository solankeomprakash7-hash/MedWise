'use client';
/* Who the learner is and how they like the app: role (chosen at welcome), learning path and animation setting.
   Saved on this device (localStorage). The <html> element mirrors two of these as data attributes, set before
   first paint by the inline script in app/layout.tsx, so Home and motion never flash the wrong state. */
import { useSyncExternalStore } from 'react';

export type Role = 'student' | 'intern' | 'resident' | 'doctor';
export type Profile = { v: 1; role?: Role; path?: string; welcomed?: boolean; motion?: 'on' | 'reduced'; startAt?: string };

export const PROFILE_KEY = 'bd-profile';
export const ROLE_PATH: Record<Role, string> = { student: 'mbbs-student', intern: 'intern-survival', resident: 'resident', doctor: 'consultant-refresher' };
export const ROLES: { id: Role; label: string; hint: string }[] = [
  { id: 'student', label: 'MBBS student', hint: 'Phase II–III, exams and NExT' },
  { id: 'intern', label: 'Intern', hint: 'Casualty and the wards' },
  { id: 'resident', label: 'Resident', hint: 'Postgraduate training' },
  { id: 'doctor', label: 'Doctor', hint: 'A practising refresher' },
];

const EMPTY: Profile = { v: 1 };
const listeners = new Set<() => void>();
let cache: Profile | null = null;

function read(): Profile {
  if (cache) return cache;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(PROFILE_KEY) : null;
    const p = raw ? (JSON.parse(raw) as Profile) : EMPTY;
    cache = p && p.v === 1 ? p : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function mirror(p: Profile) {
  const el = document.documentElement;
  if (p.welcomed) el.dataset.returning = '1';
  if (p.motion === 'reduced') el.dataset.motion = 'reduced';
  else delete el.dataset.motion;
}

export function setProfile(patch: Partial<Profile>) {
  const next = { ...read(), ...patch, v: 1 as const };
  cache = next;
  try { window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next)); } catch { /* private mode: keep in memory */ }
  mirror(next);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function useProfile(): Profile {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const pathFor = (p: Profile) => p.path ?? (p.role ? ROLE_PATH[p.role] : 'mbbs-student');

/** Runs in <head> before paint. Keep it tiny and dependency-free. */
export const PROFILE_BOOT_SCRIPT = `try{var p=JSON.parse(localStorage.getItem('${PROFILE_KEY}')||'null'),g=JSON.parse(localStorage.getItem('mw-bug-drug-progress')||'null'),d=document.documentElement;if((p&&p.welcomed)||(g&&g.last))d.dataset.returning='1';if(p&&p.motion==='reduced')d.dataset.motion='reduced'}catch(e){}`;

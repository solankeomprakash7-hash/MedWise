'use client';
/* Does this browser's signed-in person have Pro? Asked once per page load (/api/me), shared by every locked part.
   Signed-out visitors are known free at once, with no network call.
   The last clear answer is remembered on the device, so Pro shows at once when the app is reopened. Only a clear answer
   from the server changes it: a slow or failed check keeps it and asks again. (Pages decide paid lessons on the server.) */
import { useSyncExternalStore } from 'react';
import { withBase } from './base';

export type Plan = { ready: boolean; signedIn: boolean; pro: boolean };
type Saved = { pro: boolean; until?: string; at: number };
const KEY = 'bd_plan';
const KEEP = 14 * 86_400_000; // no longer than a session lasts
const RECHECK = 5 * 60_000;
const SERVER: Plan = { ready: false, signedIn: false, pro: false };
let state: Plan = SERVER;
let asked = false;
let busy = false;
let okAt = 0;
let tries = 0;
const subs = new Set<() => void>();
const set = (p: Plan) => { state = p; subs.forEach((f) => f()); };

/** The remembered answer, if it can still be true. */
export function remembered(raw: string | null, now: number): boolean | null {
  try {
    const s = JSON.parse(raw ?? 'null') as Saved | null;
    if (!s || now - s.at > KEEP) return null;
    return s.pro && !(s.until && Date.parse(s.until) <= now);
  } catch { return null; }
}
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const save = (s: Saved | null) => { try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch { /* private mode */ } };
/** At sign-out, so the next person on this phone starts clean. */
export const forgetPlan = () => save(null);

async function ask() {
  if (!document.cookie.split('; ').includes('mw_si=1')) { save(null); set({ ready: true, signedIn: false, pro: false }); return; }
  const was = remembered(read(), Date.now());
  if (!state.ready && was) set({ ready: true, signedIn: true, pro: true });
  else if (!state.signedIn) set({ ...state, signedIn: true });
  if (busy) return;
  busy = true;
  try {
    const r = await fetch(withBase('/api/me'), { cache: 'no-store', signal: AbortSignal.timeout(20_000) });
    if (!r.ok) throw new Error(String(r.status));
    const d = (await r.json()) as { signedIn: boolean; pro: boolean; until?: string; renew?: boolean };
    save(d.signedIn ? { pro: d.pro, until: d.until, at: Date.now() } : null);
    set({ ready: true, signedIn: d.signedIn, pro: d.pro });
    okAt = Date.now(); tries = 0;
    if (d.renew) renew();
  } catch {
    // Unknown, not "free": keep what we have and ask again, a little later each time.
    if (tries < 4) setTimeout(ask, [1500, 4000, 10_000, 30_000][tries++]);
    else if (!state.ready) set({ ready: true, signedIn: true, pro: false });
  } finally { busy = false; }
}

/** Extends the 14-day session in the background for someone who is using the app. */
async function renew() {
  try {
    const { clientAuth } = await import('./firebaseClient');
    const auth = clientAuth();
    await auth.authStateReady();
    const idToken = await auth.currentUser?.getIdToken();
    if (idToken) await fetch(withBase('/api/session'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) });
  } catch { /* next time */ }
}

function subscribe(f: () => void) {
  subs.add(f);
  if (!asked) {
    asked = true;
    ask();
    window.addEventListener('bd:plan', () => { tries = 0; ask(); });
    // Reopening the app from the phone's home screen often resumes the old page: check again then.
    const back = () => { if (document.visibilityState === 'visible' && state.signedIn && Date.now() - okAt > RECHECK) { tries = 0; ask(); } };
    document.addEventListener('visibilitychange', back);
    window.addEventListener('pageshow', (e) => { if (e.persisted) back(); });
    window.addEventListener('online', back);
  }
  return () => { subs.delete(f); };
}
export const usePlan = () => useSyncExternalStore(subscribe, () => state, () => SERVER);

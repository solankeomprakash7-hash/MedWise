'use client';
/* Records the sign-up source on every visit, and, when signed in, keeps this device's progress in step with the account. */
import { useEffect } from 'react';
import { mergeState, type SyncState } from '@/lib/merge';
import { EMPTY_STREAK } from '@/lib/practice';
import { readProgress, replaceProgress } from '@/lib/progress';
import { KEYS, readStore, replaceStore } from '@/lib/store';
import { captureUtm } from '@/lib/utm';
import { trackVisit } from '@/lib/track';
import { withBase } from '@/lib/base';

function local(): SyncState {
  return {
    progress: readProgress(),
    cards: readStore(KEYS.cards, {}),
    daily: readStore(KEYS.daily, { ...EMPTY_STREAK, picks: {} }),
    missed: readStore<string[]>(KEYS.missed, []),
    cases: readStore(KEYS.cases, {}),
  };
}

export function CloudSync() {
  useEffect(() => {
    captureUtm();
    trackVisit();
    if (!document.cookie.split('; ').includes('mw_si=1')) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let ready = false;
    const push = () => fetch(withBase('/api/state'), { method: 'PUT', body: JSON.stringify(local()), keepalive: true }).catch(() => {});
    (async () => {
      try {
        const r = await fetch(withBase('/api/state'));
        if (!r.ok) return;
        const { state } = (await r.json()) as { state: SyncState | null };
        const merged = mergeState(local(), state ?? {});
        if (merged.progress) replaceProgress(merged.progress);
        replaceStore(KEYS.cards, {}, merged.cards ?? {});
        if (merged.daily) replaceStore(KEYS.daily, merged.daily, merged.daily);
        replaceStore(KEYS.missed, [], merged.missed ?? []);
        replaceStore(KEYS.cases, {}, merged.cases ?? {});
        ready = true;
        push();
      } catch { /* offline: try next visit */ }
    })();
    const onChange = () => { if (!ready) return; clearTimeout(timer); timer = setTimeout(push, 2500); };
    window.addEventListener('mw-local-change', onChange);
    return () => { window.removeEventListener('mw-local-change', onChange); clearTimeout(timer); };
  }, []);
  return null;
}

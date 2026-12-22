'use client';
/* Free daily searches (children's doses, interaction checker). A search counts once its words have stood still
   for a moment, so typing letter by letter is not counted; repeating a search does not count again. Members are not counted. */
import { useEffect, useReducer, useState } from 'react';
import { usePlan } from './plan';
import { FREE_SEARCHES_PER_DAY as LIMIT } from './access';

const today = () => new Date().toISOString().slice(0, 10);
function read(scope: string): string[] {
  try { const d = JSON.parse(localStorage.getItem(`bd_quota_${scope}`) || '{}'); return d.date === today() ? d.terms ?? [] : []; } catch { return []; }
}

export function useQuota(scope: string, key: string | null) {
  const { pro, signedIn } = usePlan();
  const [stable, setStable] = useState<string | null>(null);
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    if (!key) { setStable(null); return; }
    const t = setTimeout(() => setStable(key), 1200);
    return () => clearTimeout(t);
  }, [key]);
  useEffect(() => {
    if (pro || !stable) return;
    const terms = read(scope);
    if (terms.includes(stable) || terms.length >= LIMIT) return;
    try { localStorage.setItem(`bd_quota_${scope}`, JSON.stringify({ date: today(), terms: [...terms, stable] })); } catch { /* private mode */ }
    bump();
  }, [stable, pro, scope]);
  if (pro || !key || typeof window === 'undefined') return { allowed: true, left: LIMIT, pro, signedIn };
  const terms = read(scope);
  return { allowed: terms.includes(key) || terms.length < LIMIT, left: Math.max(0, LIMIT - terms.length), pro, signedIn };
}

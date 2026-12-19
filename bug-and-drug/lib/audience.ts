'use client';
/* Which home-page view is showing. The choice lives on <html data-audience>, set before paint by
   AUDIENCE_BOOT, so both views are in the HTML and switching never moves the layout. */
import { useEffect, useState } from 'react';
import type { Audience } from '@/content/landing-audiences';

export const AUDIENCE_KEY = 'bd_audience';
const EVENT = 'bd:audience';

/** Runs inline before the hero paints: the URL wins, then the saved choice, then Student. */
export const AUDIENCE_BOOT = `(function(){try{var d=document.documentElement,u=new URLSearchParams(location.search).get('for'),a=u==='clinician'||u==='student'?u:null;if(!a){try{a=localStorage.getItem('${AUDIENCE_KEY}')}catch(e){}}d.dataset.audience=a==='clinician'?'clinician':'student'}catch(e){}})();`;

export const readAudience = (): Audience => (typeof document !== 'undefined' && document.documentElement.dataset.audience === 'clinician' ? 'clinician' : 'student');

export function setAudience(a: Audience) {
  const d = document.documentElement;
  if (d.dataset.audience === a) return;
  d.dataset.audience = a;
  try { localStorage.setItem(AUDIENCE_KEY, a); } catch { /* storage blocked: the URL still carries it */ }
  try {
    const u = new URL(location.href);
    u.searchParams.set('for', a);
    history.replaceState(history.state, '', u);
  } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: a }));
}

export function useAudience(): Audience {
  const [a, setA] = useState<Audience>('student');
  useEffect(() => {
    setA(readAudience());
    const on = (e: Event) => setA((e as CustomEvent<Audience>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return a;
}

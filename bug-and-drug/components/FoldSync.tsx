'use client';
/* Long drug and organism pages: on phones, the less-urgent tiles start folded (details[data-fold]).
   Wider screens open them all; following a link to a folded tile opens it. */
import { useLayoutEffect } from 'react';

export const FOLD_BOOT = "(function(){if(matchMedia('(min-width: 768px)').matches)document.querySelectorAll('details[data-fold]').forEach(function(d){d.open=true})})()";

export function FoldSync() {
  useLayoutEffect(() => {
    if (matchMedia('(min-width: 768px)').matches) document.querySelectorAll<HTMLDetailsElement>('details[data-fold]').forEach((d) => { d.open = true; });
    const open = (id: string) => { const d = document.getElementById(id)?.querySelector<HTMLDetailsElement>('details[data-fold]'); if (d) d.open = true; };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href*="#"]');
      const h = a?.getAttribute('href') ?? '';
      if (h.includes('#')) open(decodeURIComponent(h.split('#')[1]));
    };
    if (location.hash) open(decodeURIComponent(location.hash.slice(1)));
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
}

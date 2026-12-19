'use client';
/* Search-first list used by Surgery and Paediatrics: type a name, or tap a chip, and every matching card opens below. */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';

export type FinderItem = { key: string; group: string; title: string; text: string };

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();

export function Finder<T extends FinderItem>({ items, groups, placeholder, render, examples = [] }: {
  items: T[]; groups: string[]; placeholder: string; render: (item: T) => ReactNode; examples?: string[];
}) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<string | null>(null);
  // Deep links: ?g=Obs%20%26%20Gynae opens a specialty, ?q=LSCS fills the search.
  useEffect(() => {
    const u = new URLSearchParams(location.search);
    const g = u.get('g'); if (g && groups.includes(g)) setGroup(g);
    const qq = u.get('q'); if (qq) setQ(qq);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const shown = useMemo(() => {
    const words = norm(q).split(' ').filter(Boolean);
    return items.filter((it) => (!group || it.group === group) && words.every((w) => norm(`${it.title} ${it.group} ${it.text}`).includes(w)));
  }, [items, q, group]);
  return (
    <div>
      <div className="sticky top-[calc(var(--header-h,64px)+4px)] z-20 -mx-1 rounded-[16px] bg-cream/95 p-1 backdrop-blur">
        <label className="flex min-h-14 items-center gap-2 rounded-[14px] border-2 border-ink bg-cream-raised px-3 shadow-[0_8px_24px_-14px_rgba(0,0,0,0.5)] focus-within:border-marker">
          <Search className="size-5 shrink-0 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} enterKeyHint="search"
            className="min-w-0 flex-1 bg-transparent text-[1.125rem] outline-none" />
          {q && <button type="button" onClick={() => setQ('')} aria-label="Clear" className="grid size-9 place-items-center rounded-full hover:bg-paper"><X className="size-4" /></button>}
        </label>
        <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
          {[null, ...groups].map((g) => (
            <button key={g ?? 'all'} type="button" onClick={() => setGroup(g)} aria-pressed={group === g}
              className={`label min-h-9 shrink-0 rounded-full border px-3 !text-[0.75rem] ${group === g ? 'border-ink bg-ink text-cream' : 'border-rule-strong bg-cream-raised text-ink-soft hover:border-ink'}`}>
              {g ?? 'All'}
            </button>
          ))}
        </div>
      </div>
      {!q && !group && examples.length > 0 && (
        <p className="mt-3 text-[0.9375rem] text-muted">Try: {examples.map((e, i) => (
          <button key={e} type="button" onClick={() => setQ(e)} className="mr-1 underline underline-offset-2 hover:text-ink">{e}{i < examples.length - 1 ? ',' : ''}</button>
        ))}</p>
      )}
      <p className="label mt-4 !text-[0.75rem] text-muted" aria-live="polite">{shown.length} {shown.length === 1 ? 'result' : 'results'}</p>
      <ul className="mt-2 grid gap-3 md:grid-cols-2">
        {shown.map((it) => <li key={it.key}>{render(it)}</li>)}
      </ul>
      {!shown.length && <p className="mt-2 rounded-[14px] border border-dashed border-rule-strong p-5 text-ink-soft">Nothing matches. Try a shorter word, or tap “All”.</p>}
    </div>
  );
}

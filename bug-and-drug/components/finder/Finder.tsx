'use client';
/* Search-first list: type a name, or pick a section and a chip, and every matching card opens below. */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';

export type FinderItem = { key: string; section: string; group: string; title: string; text: string };
export type Section = { name: string; groups: string[] };

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();

export function Finder<T extends FinderItem>({ items, sections, placeholder, render, examples = [], extra }: {
  items: T[]; sections: Section[]; placeholder: string; render: (item: T) => ReactNode; examples?: string[]; extra?: (section: string | null) => ReactNode;
}) {
  const [q, setQ] = useState('');
  const [section, setSection] = useState<string | null>(sections.length === 1 ? sections[0].name : null);
  const [group, setGroup] = useState<string | null>(null);
  // Deep links: ?s=Paediatrics opens a section, ?g=Obs%20%26%20Gynae a chip, ?q=LSCS fills the search.
  useEffect(() => {
    const u = new URLSearchParams(location.search);
    const s = u.get('s'); const g = u.get('g'); const qq = u.get('q');
    const owner = g ? sections.find((x) => x.groups.includes(g)) : undefined;
    if (s && sections.some((x) => x.name === s)) setSection(s);
    if (owner) { setSection(s && sections.some((x) => x.name === s && x.groups.includes(g!)) ? s : owner.name); setGroup(g); }
    if (qq) setQ(qq);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const chips = sections.find((x) => x.name === section)?.groups ?? [];
  const shown = useMemo(() => {
    const words = norm(q).split(' ').filter(Boolean);
    return items.filter((it) => (!section || it.section === section) && (!group || it.group === group)
      && words.every((w) => norm(`${it.title} ${it.group} ${it.section} ${it.text}`).includes(w)));
  }, [items, q, section, group]);
  const chip = (on: boolean) => `label min-h-9 shrink-0 rounded-full border px-3 !text-[0.75rem] ${on ? 'border-ink bg-ink text-cream' : 'border-rule-strong bg-cream-raised text-ink-soft hover:border-ink'}`;
  return (
    <div>
      {sections.length > 1 && (
        <div role="tablist" aria-label="Section" className="mb-3 grid grid-cols-2 gap-1.5 rounded-[14px] bg-paper p-1 sm:inline-grid sm:grid-flow-col sm:grid-cols-none">
          {[null, ...sections.map((x) => x.name)].map((n) => (
            <button key={n ?? 'all'} role="tab" aria-selected={section === n} type="button" onClick={() => { setSection(n); setGroup(null); }}
              className={`min-h-11 rounded-[10px] px-4 text-[0.9375rem] font-semibold ${section === n ? 'bg-ink text-cream shadow' : 'text-ink-soft hover:bg-cream-raised'}`}>
              {n ?? 'Everything'}
            </button>
          ))}
        </div>
      )}
      <div className="sticky top-[calc(var(--header-h,64px)+4px)] z-20 -mx-1 rounded-[16px] bg-cream/95 p-1 backdrop-blur">
        <label className="flex min-h-14 items-center gap-2 rounded-[14px] border-2 border-ink bg-cream-raised px-3 shadow-[0_8px_24px_-14px_rgba(0,0,0,0.5)] focus-within:border-marker">
          <Search className="size-5 shrink-0 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} enterKeyHint="search"
            className="min-w-0 flex-1 bg-transparent text-[1.125rem] outline-none" />
          {q && <button type="button" onClick={() => setQ('')} aria-label="Clear" className="grid size-9 place-items-center rounded-full hover:bg-paper"><X className="size-4" /></button>}
        </label>
        {chips.length > 0 && (
          <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
            {[null, ...chips].map((g) => <button key={g ?? 'all'} type="button" onClick={() => setGroup(g)} aria-pressed={group === g} className={chip(group === g)}>{g ?? 'All'}</button>)}
          </div>
        )}
        {extra?.(section)}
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
      {!shown.length && <p className="mt-2 rounded-[14px] border border-dashed border-rule-strong p-5 text-ink-soft">Nothing matches. Try a shorter word, or tap “Everything”.</p>}
    </div>
  );
}

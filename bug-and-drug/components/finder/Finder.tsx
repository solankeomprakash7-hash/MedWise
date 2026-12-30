'use client';
/* Search-first list: type a name, or pick a section and a chip, and every matching card opens below. */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import { WardIcon } from '../ward/WardIcon';
import { useQuota } from '@/lib/quota';
import { FREE_SEARCHES_PER_DAY } from '@/lib/access';
import { Paywall } from '../account/Paywall';

export type FinderItem = { key: string; section: string; group: string; title: string; text: string };
export type Section = { name: string; groups: string[] };

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();

export function Finder<T extends FinderItem>({ items, sections, placeholder, render, examples = [], extra, quota }: {
  items: T[]; sections: Section[]; placeholder: string; render: (item: T) => ReactNode; examples?: string[]; extra?: (section: string | null) => ReactNode;
  /** Free daily searches for this finder (members unlimited). */ quota?: string;
}) {
  const [q, setQ] = useState('');
  const [section, setSection] = useState<string | null>(sections.length === 1 ? sections[0].name : null);
  const [group, setGroup] = useState<string | null>(null);
  const [limit, setLimit] = useState(10);
  useEffect(() => setLimit(10), [q, section, group]);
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
  const searchKey = q.trim() || group ? `${norm(q)}|${group ?? ''}` : null;
  const qa = useQuota(quota ?? 'none', quota ? searchKey : null);
  const chips = sections.find((x) => x.name === section)?.groups ?? [];
  const shown = useMemo(() => {
    const words = norm(q).split(' ').filter(Boolean);
    return items.filter((it) => (!section || it.section === section) && (!group || it.group === group)
      && words.every((w) => norm(`${it.title} ${it.group} ${it.section} ${it.text}`).includes(w)));
  }, [items, q, section, group]);
  const chip = (on: boolean) => `press min-h-11 shrink-0 rounded-full px-4 text-[0.9375rem] font-semibold ${on ? 'bg-marker !text-cream' : 'bg-cream-raised text-ink-soft hover:text-ink'}`;
  return (
    <div>
      {sections.length > 1 && (
        <div role="tablist" aria-label="Section" className="mb-2 flex gap-1 rounded-full bg-cream-raised p-1 sm:inline-flex">
          {[null, ...sections.map((x) => x.name)].map((n) => (
            <button key={n ?? 'all'} role="tab" aria-selected={section === n} type="button" onClick={() => { setSection(n); setGroup(null); }}
              className={`min-h-11 flex-auto whitespace-nowrap rounded-full px-3 text-[0.9375rem] font-semibold sm:px-5 ${section === n ? 'bg-paper text-ink' : 'text-ink-soft hover:text-ink'}`}>
              {n ?? 'All'}
            </button>
          ))}
        </div>
      )}
      <div className="sticky top-[calc(var(--header-h,64px)+4px)] z-20 -mx-1 rounded-[18px] bg-cream/90 p-1 backdrop-blur">
        <label className="flex min-h-14 items-center gap-2 rounded-[16px] border border-rule-strong bg-cream-raised px-3.5 focus-within:border-marker">
          <Search className="size-5 shrink-0 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} enterKeyHint="search"
            className="min-w-0 flex-1 bg-transparent text-[1.0625rem] outline-none placeholder:text-muted" />
          {q && <button type="button" onClick={() => setQ('')} aria-label="Clear" className="grid size-11 place-items-center rounded-full hover:bg-paper"><X className="size-4" /></button>}
        </label>
        {chips.length > 0 && (
          <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
            {[null, ...chips].map((g) => <button key={g ?? 'all'} type="button" onClick={() => setGroup(g)} aria-pressed={group === g} className={chip(group === g)}>{g ?? 'All'}</button>)}
          </div>
        )}
      </div>
      {extra?.(section)}
      {!q && !group ? (
        <>
          {examples.length > 0 && (
            <div className="mt-4">
              <h2 className="text-[1.125rem] font-bold">Common searches</h2>
              <div className="-mx-5 mt-2.5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">{examples.map((e) => (
                <button key={e} type="button" onClick={() => setQ(e)} className="press inline-flex min-h-11 shrink-0 items-center rounded-full bg-cream-raised px-4 font-semibold hover:bg-paper">{e[0].toUpperCase() + e.slice(1)}</button>
              ))}</div>
            </div>
          )}
          <h2 className="mt-7 text-[1.125rem] font-bold">Browse</h2>
          <div className="mt-2.5 divide-y divide-rule overflow-hidden rounded-[18px] bg-cream-raised">
          {/* Nothing is listed until you search or tap a group: an index of names instead of 100 open cards. */}
          {[...new Set(shown.map((it) => it.group))].map((g) => {
            const titles = [...new Set(shown.filter((it) => it.group === g).map((it) => it.title))];
            return (
              <details key={g} className="group">
                <summary className="press flex min-h-16 cursor-pointer list-none items-center gap-3 px-3.5 py-2.5 font-semibold [&::-webkit-details-marker]:hidden"><WardIcon id={g} /><span className="flex-1">{g === 'Operations' ? 'Obs & Gynae operations' : g}</span><span className="text-[0.9375rem] font-normal text-muted">{titles.length}</span><ChevronDown aria-hidden className="size-5 text-muted transition-transform group-open:rotate-180" /></summary>
                <ul className="grid gap-2 px-3.5 pb-4 sm:grid-cols-2">{titles.map((t) => (
                  <li key={t}><button type="button" onClick={() => setQ(t)} className="press flex min-h-12 w-full items-center gap-2 rounded-[14px] bg-paper px-3.5 py-2 text-left font-semibold leading-snug"><span className="min-w-0 flex-1">{t}</span><ChevronRight aria-hidden className="size-5 shrink-0 text-muted" /></button></li>
                ))}</ul>
              </details>
            );
          })}
          </div>
        </>
      ) : (
        <>
          {quota && !qa.pro && <p className="mt-3 text-[0.875rem] text-muted">{qa.left} of {FREE_SEARCHES_PER_DAY} free searches left today. Unlimited with the full plan.</p>}
          {!qa.allowed ? <Paywall title="Free searches used for today" body={`You have used today's ${FREE_SEARCHES_PER_DAY} free searches. They come back tomorrow, or get unlimited searches with the full plan.`} signedIn={qa.signedIn} /> : <>
          <p className="mt-4 text-[0.9375rem] text-muted" aria-live="polite">{shown.length} {shown.length === 1 ? 'result' : 'results'}</p>
          <ul className="mt-2 grid gap-3 md:grid-cols-2">
            {shown.slice(0, limit).map((it) => <li key={it.key}>{render(it)}</li>)}
          </ul>
          {shown.length > limit && (
            <button type="button" onClick={() => setLimit((n) => n + 20)} className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full border-2 border-ink font-semibold hover:bg-ink hover:text-cream">
              Show {Math.min(20, shown.length - limit)} more of {shown.length - limit}
            </button>
          )}
          {!shown.length && <p className="mt-2 rounded-[14px] border border-dashed border-rule-strong p-5 text-ink-soft">Try a shorter word or the generic name, or clear the search to see every group.</p>}
          </>}
        </>
      )}
    </div>
  );
}

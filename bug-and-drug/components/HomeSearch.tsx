'use client';
import { useAudience } from '@/lib/audience';
import type { Audience } from '@/content/landing-audiences';
/* The homepage search: any antibiotic (generic, other name or Indian brand) or organism, straight to its page. */
import Link from 'next/link';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Pill, Microscope, X } from 'lucide-react';
import SignalOrb from './reactbits/SignalOrb';
import { SmartAnswer, useSmartAnswer } from './SmartAnswer';

export type SearchItem = {
  kind: 'drug' | 'org' | 'tb' | 'page';
  /** For kind 'page' */
  href?: string;
  id: string;
  name: string;
  /** Shown under the name: the class, or the organism group */
  sub: string;
  /** Other names that should also find it */
  aka?: string;
  brands?: string[];
};

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();

type Hit = { item: SearchItem; score: number; via?: string };

function edit(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; }
  }
  return row[b.length];
}

function rank(items: SearchItem[], raw: string): Hit[] {
  const q = norm(raw);
  if (!q) return [];
  const hits: Hit[] = [];
  for (const item of items) {
    const name = norm(item.name);
    let best: Hit | null = null;
    const consider = (score: number, via?: string) => { if (!best || score < best.score) best = { item, score, via }; };
    if (name.startsWith(q)) consider(0);
    else if (name.split(' ').some((w) => w.startsWith(q))) consider(1);
    else if (name.includes(q)) consider(4);
    if (item.aka) {
      const a = norm(item.aka);
      if (a.startsWith(q) || a.split(' ').some((w) => w.startsWith(q))) consider(2, item.aka);
    }
    for (const b of item.brands ?? []) {
      const n = norm(b);
      if (n === q) consider(0, b);
      else if (n.startsWith(q)) consider(1, b);
      else if (q.length > 2 && n.includes(q)) consider(5, b);
    }
    if (best) hits.push(best);
  }
  // A misspelling ("ceftriaxon", "azithromicin") still lands somewhere: the nearest names by edit distance.
  if (!hits.length && q.length >= 3) {
    const near: Hit[] = [];
    for (const item of items) {
      const words = [item.name, item.aka ?? '', ...(item.brands ?? [])].filter(Boolean).flatMap((w) => [norm(w), ...norm(w).split(' ')]);
      const d = Math.min(...words.map((w) => edit(q, w.slice(0, q.length + 2))));
      if (d <= Math.max(2, Math.floor(q.length / 3))) near.push({ item, score: 10 + d, via: 'Did you mean?' });
    }
    return near.sort((x, y) => x.score - y.score).slice(0, 5);
  }
  return hits.sort((a, b) => a.score - b.score || (a.item.kind === b.item.kind ? 0 : a.item.kind === 'org' ? 1 : b.item.kind === 'org' ? -1 : 0) || a.item.name.localeCompare(b.item.name)).slice(0, 8);
}

export function HomeSearch({ items, hints, placeholder }: { items: SearchItem[]; hints?: Record<Audience, string>; placeholder?: string }) {
  const audience = useAudience();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const hits = useMemo(() => rank(items, q), [items, q]);
  const answers = useSmartAnswer(q);
  const show = open && q.trim().length > 0;
  // The orb at the start of the box: resting, listening when the box has focus, thinking while
  // you type, answering once results are showing.
  const [typing, setTyping] = useState(false);
  const [focused, setFocused] = useState(false);
  useEffect(() => { if (!typing) return; const t = setTimeout(() => setTyping(false), 450); return () => clearTimeout(t); }, [typing, q]);
  const orb = typing ? 'thinking' : show && (hits.length || answers.length) ? 'speaking' : focused ? 'listening' : 'idle';

  // The dock's Search button opens /#find: put the cursor straight in the box.
  useEffect(() => {
    const focus = () => {
      if (location.hash !== '#find') return;
      const el = document.getElementById(`${listId}-input`);
      el?.scrollIntoView({ block: 'center' });
      el?.focus({ preventScroll: true });
    };
    focus();
    window.addEventListener('hashchange', focus);
    window.addEventListener('bd:find', focus);
    return () => { window.removeEventListener('hashchange', focus); window.removeEventListener('bd:find', focus); };
  }, [listId]);

  const go = (i: number) => {
    // Click the real link so normal navigation (and any page wrapper) handles it.
    listRef.current?.querySelectorAll<HTMLAnchorElement>('a[data-hit]')[i]?.click();
  };

  return (
    <div id="find" className="relative max-w-xl scroll-mt-28" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <label htmlFor={`${listId}-input`} className="sr-only">Search any antibiotic, brand or organism</label>
      <div className="relative">
        <span aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center">
          <SignalOrb state={orb} size={40} color="#b0202e" highlight="#d9d0ff" intensity={0.9} speed={0.9} followPointer={false} />
        </span>
        <input
          id={`${listId}-input`}
          type="search"
          role="combobox"
          aria-expanded={show}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={show && hits[active] ? `${listId}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={q}
          placeholder={placeholder ?? hints?.[audience] ?? 'Search any drug, brand or bug'}
          onChange={(e) => { setQ(e.target.value); setActive(0); setOpen(true); setTyping(true); }}
          onFocus={() => { setOpen(true); setFocused(true); }}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, hits.length - 1)); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            else if (e.key === 'Enter' && hits.length) { e.preventDefault(); go(active); }
            else if (e.key === 'Enter' && answers.length) { e.preventDefault(); listRef.current?.querySelector<HTMLAnchorElement>('a[data-answer]')?.click(); }
            else if (e.key === 'Escape') { setOpen(false); }
          }}
          className="h-16 w-full rounded-[14px] border-2 border-agar/70 bg-[#24212f] pl-[3.6rem] pr-12 text-[1.125rem] font-medium text-bench-ink shadow-[0_0_0_5px_rgb(167_150_255/0.14),0_18px_50px_-14px_rgb(167_150_255/0.55)] outline-none transition-[border-color,box-shadow] placeholder:text-bench-ink/70 hover:border-agar focus:border-agar focus:shadow-[0_0_0_6px_rgb(167_150_255/0.28),0_18px_50px_-12px_rgb(167_150_255/0.7)] [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button type="button" aria-label="Clear search" onClick={() => { setQ(''); setOpen(false); }} className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center text-bench-muted hover:text-bench-ink">
            <X className="size-5" aria-hidden />
          </button>
        )}
      </div>
      {show && (
        <ul ref={listRef} id={listId} role="listbox" className="absolute inset-x-0 top-full z-40 mt-2 max-h-[min(26rem,60vh)] overflow-auto rounded-[10px] border border-rule-strong bg-cream-raised p-1.5 text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.7)]">
          {answers.length > 0 && <li role="presentation"><SmartAnswer answers={answers} /></li>}
          {hits.length === 0 && !answers.length && (
            <li className="px-3 py-3 text-ink-soft">
              Try the generic name or a shorter word. Or browse{' '}
              <Link href="/reference/drugs" className="font-semibold text-marker underline underline-offset-4">all antibiotics</Link> and{' '}
              <Link href="/reference/organisms" className="font-semibold text-marker underline underline-offset-4">all bugs</Link>.
            </li>
          )}
          {hits.map((h, i) => {
            const Icon = h.item.kind === 'org' ? Microscope : Pill;
            return (
              <li key={h.item.kind + h.item.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                <Link
                  data-hit
                  tabIndex={-1}
                  href={h.item.href ?? (h.item.kind === 'drug' ? `/reference/drugs/${h.item.id}` : h.item.kind === 'tb' ? `/reference/tb/${h.item.id}` : `/reference/organisms/${h.item.id}`)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex min-h-12 items-center gap-3 rounded-[8px] px-3 py-2 ${i === active ? 'bg-agar' : ''}`}
                >
                  <Icon aria-hidden className="size-4 shrink-0 text-ink-soft" />
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-[1.0625rem] font-semibold`}>{h.item.name}</span>
                    <span className="block truncate text-[0.875rem] text-ink-soft">
                      {h.via === 'Did you mean?' ? <>Did you mean this? · </> : h.via ? <>{h.item.brands?.includes(h.via) ? 'Brand' : 'Also'}: {h.via} · </> : null}{h.item.sub}
                    </span>
                  </span>
                  <span className="label shrink-0 !text-[0.6875rem] text-muted">{h.item.kind === 'drug' ? 'Drug' : h.item.kind === 'tb' ? 'TB' : h.item.kind === 'page' ? 'Section' : 'Organism'}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-2 text-[0.875rem] text-bench-muted">Ask a short question too: “ertapenem pseudomonas”, “meropenem kidney” or “UTI”.</p>
    </div>
  );
}

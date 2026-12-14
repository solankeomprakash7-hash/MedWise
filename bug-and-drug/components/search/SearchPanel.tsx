'use client';
/* The search box and its results, grouped as Drugs / Bugs / Lessons with the best match first.
   Used in the header's search sheet and on /search. The index is fetched the first time search opens. */
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Bug, BookOpen, Pill, Search, Stethoscope, X } from 'lucide-react';
import { withBase } from '@/lib/base';
import { didYouMean, KIND_LABEL, makeSearcher, type SearchItem, type SearchKind } from '@/lib/search';
import { DUR, EASE, STAGGER } from '@/lib/motion';
import { cx } from '../ui';

let indexPromise: Promise<SearchItem[]> | null = null;
const loadIndex = () => (indexPromise ??= fetch(withBase('/search-index.json')).then((r) => r.json() as Promise<SearchItem[]>).catch(() => { indexPromise = null; return []; }));

const ICON: Record<SearchKind, typeof Pill> = { drug: Pill, bug: Bug, infection: Stethoscope, lesson: BookOpen };
const SUGGEST: [string, string][] = [['Ceftriaxone', 'ceftriaxone'], ['Pip-taz', 'pip taz'], ['Meropenem', 'meropenem'], ['MRSA', 'mrsa'], ['Klebsiella', 'kleb'], ['Scrub typhus', 'scrub typhus']];

export function SearchPanel({ autoFocus = true, onNavigate, initial = '' }: { autoFocus?: boolean; onNavigate?: () => void; initial?: string }) {
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [q, setQ] = useState(initial);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => { loadIndex().then(setItems); }, []);
  useEffect(() => { if (autoFocus) input.current?.focus(); }, [autoFocus]);
  const search = useMemo(() => (items ? makeSearcher(items) : null), [items]);
  const res = useMemo(() => (search ? search(q) : null), [search, q]);
  const flat = res ? res.groups.flatMap((g) => g.items) : [];
  const suggestion = res && q.trim().length >= 2 && !res.total && items ? didYouMean(items, q) : null;
  useEffect(() => { setActive(0); }, [q]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, flat.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    // Clicking the real link keeps navigation identical to a tap (and works in the static preview).
    if (e.key === 'Enter' && flat[active]) { e.preventDefault(); links.current[active]?.click(); }
  };

  let n = -1;
  return (
    <div>
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <input
          ref={input}
          type="search"
          inputMode="search"
          enterKeyHint="go"
          autoComplete="off"
          spellCheck={false}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKey}
          placeholder="Search a drug, bug or infection"
          aria-label="Search a drug, bug or infection"
          aria-controls="search-results"
          aria-activedescendant={flat[active] ? `sr-${active}` : undefined}
          className="h-14 w-full rounded-[12px] border border-rule-strong bg-cream-raised pl-12 pr-12 text-[1.0625rem] text-ink placeholder:text-muted focus:border-ink focus:outline-none"
        />
        {q && (
          <button type="button" onClick={() => { setQ(''); input.current?.focus(); }} aria-label="Clear search" className="absolute right-1 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center text-muted hover:text-ink">
            <X className="size-5" />
          </button>
        )}
      </div>

      <div id="search-results" role="listbox" aria-label="Results" className="mt-4">
        {q.trim().length < 2 ? (
          <div>
            <p className="label text-muted">Try</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGGEST.map(([label, query]) => (
                <button key={label} type="button" onClick={() => setQ(query)} className="inline-flex min-h-11 items-center rounded-full border border-rule-strong bg-cream-raised px-4 text-[1rem] text-ink-soft hover:border-ink hover:text-ink active:scale-[0.97]">
                  {label}
                </button>
              ))}
            </div>
          </div>
        ) : !res ? (
          <p className="py-6 text-muted">Loading…</p>
        ) : res.total === 0 ? (
          <div className="py-4">
            <p className="text-[1.0625rem]">No results for “{q.trim()}”.</p>
            {suggestion && (
              <p className="mt-1 text-[1.0625rem]">
                Did you mean <Link href={suggestion.href} onClick={onNavigate} className="font-semibold text-marker underline underline-offset-4">{suggestion.title}</Link>?
              </p>
            )}
          </div>
        ) : (
          res.groups.map((g) => (
            <section key={g.kind} className="mb-4">
              <h3 className="label text-muted">{KIND_LABEL[g.kind]}</h3>
              <ul className="mt-1.5 grid grid-cols-[minmax(0,1fr)] gap-1.5">
                {g.items.map((it) => {
                  n += 1;
                  const i = n;
                  const Icon = ICON[it.t];
                  return (
                    <motion.li key={it.href} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: DUR.ui, ease: EASE, delay: i * STAGGER * 0.5 }}>
                      <Link
                        id={`sr-${i}`}
                        role="option"
                        aria-selected={i === active}
                        ref={(el) => { links.current[i] = el; }}
                        href={it.href}
                        onClick={onNavigate}
                        onMouseEnter={() => setActive(i)}
                        className={cx('flex min-h-14 items-center gap-3 rounded-[8px] border px-3 py-2 transition-colors', i === active ? 'border-ink bg-cream-raised' : 'border-transparent hover:bg-cream-raised')}
                      >
                        <Icon aria-hidden className="size-5 shrink-0 text-agar-deep" strokeWidth={1.8} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[1.0625rem] font-semibold">{it.title}</span>
                          <span className="block truncate text-[0.875rem] text-muted">{it.sub}</span>
                        </span>
                        {i === 0 && <span className="label hidden text-agar-deep sm:inline">Best match</span>}
                        <ArrowRight aria-hidden className="size-4 shrink-0 text-muted" />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}

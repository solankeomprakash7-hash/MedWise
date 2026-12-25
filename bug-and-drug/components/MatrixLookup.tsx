'use client';
/* The Look up page in one view: search a drug, or pick a bug, with the grid open underneath.
   Typing narrows the grid; a picked bug shows its drugs and is marked in the grid. */
import Link from 'next/link';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { BugAnswer } from '@/components/BugFinder';
import { SpectrumMatrix, type PearlLite } from '@/components/SpectrumMatrix';
import { cx } from '@/components/ui';
import type { CompactMatrix } from '@/lib/compact';
import { lookupHits } from '@/lib/lookup';

const COMMON = ['escherichia-coli', 'klebsiella-pneumoniae', 'mssa', 'mrsa', 'pseudomonas-aeruginosa', 'acinetobacter-baumannii', 'enterococcus-faecalis', 'streptococcus-pneumoniae', 'salmonella-typhi', 'orientia-tsutsugamushi'];

export function MatrixLookup({ m, grid, words, choice, showDrafts, pearls, locked, children }: {
  /** All drugs and bugs: used for search and the bug answer, free for everyone. */ m: CompactMatrix;
  /** The grid this viewer may see: everything, or the free preview. */ grid: CompactMatrix;
  /** Other names and Indian brands per drug id. */ words: Record<string, string>;
  choice: Record<string, string[]>; showDrafts: boolean; pearls: PearlLite[]; locked: boolean; children?: ReactNode;
}) {
  const [q, setQ] = useState('');
  const [bug, setBug] = useState<string | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('bug');
    if (id && m.orgs.some((o) => o.id === id)) setBug(id);
  }, [m]);
  const pick = (id: string | null) => {
    setBug(id);
    setQ('');
    history.replaceState(null, '', id ? `?bug=${id}` : window.location.pathname);
  };
  const hits = useMemo(() => lookupHits(m, words, q), [m, words, q]);
  const only = useMemo(() => ({ drugs: hits.drugs.map((d) => d.id), orgs: hits.orgs.map((o) => o.id) }), [hits]);
  const none = !!q.trim() && !hits.drugs.length && !hits.orgs.length;
  const inGrid = grid.drugs.some((d) => only.drugs.includes(d.id)) || grid.orgs.some((o) => only.orgs.includes(o.id));
  const oi = bug ? m.orgs.findIndex((o) => o.id === bug) : -1;
  const common = COMMON.map((id) => m.orgs.find((o) => o.id === id)).filter((o) => o !== undefined);
  const chips = oi >= 0 && !common.some((o) => o.id === bug) ? [m.orgs[oi], ...common] : common;

  return (
    <div>
      <label className="relative block max-w-2xl">
        <span className="sr-only">Search a drug or a bug</span>
        <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} enterKeyHint="search" autoComplete="off" placeholder="Search a drug, e.g. ceftriaxone"
          className="min-h-14 w-full rounded-[12px] border-2 border-agar/60 bg-cream-raised pl-12 pr-12 text-[1.0625rem] placeholder:text-muted focus:border-agar" />
        {q && <button type="button" onClick={() => setQ('')} aria-label="Clear search" className="absolute right-1.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center text-muted"><X className="size-5" /></button>}
      </label>

      {q.trim() ? (
        <div className="mt-3" aria-live="polite">
          {hits.drugs.length > 0 && <>
            <p className="label !text-[0.75rem] text-muted">Open the drug page</p>
            <div className="mt-2 flex flex-wrap gap-2">{hits.drugs.slice(0, 8).map((d) => <Link key={d.id} href={`/reference/drugs/${d.id}`} className="inline-flex min-h-11 items-center rounded-full bg-ink px-4 font-semibold text-cream hover:bg-marker">{d.name} <span aria-hidden className="ml-1.5">→</span></Link>)}</div>
          </>}
          {hits.orgs.length > 0 && <>
            <p className="label mt-3 !text-[0.75rem] text-muted">Drugs for this bug</p>
            <div className="mt-2 flex flex-wrap gap-2">{hits.orgs.slice(0, 8).map((o) => <button key={o.id} type="button" onClick={() => pick(o.id)} className="min-h-11 rounded-full border border-ink px-4 italic hover:bg-ink hover:text-cream">{o.short}</button>)}</div>
          </>}
          {none && <p className="text-ink-soft">Nothing matches “{q}”. Try fewer letters or the generic name.</p>}
          {!none && !inGrid && locked && <p className="mt-2 text-[0.9375rem] text-ink-soft">Not in the free grid preview below; it is in the full grid.</p>}
        </div>
      ) : (
        <div className="mt-4">
          <p className="label !text-[0.75rem] text-muted">Or pick a bug</p>
          <div className="-mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
            {chips.map((o) => (
              <button key={o.id} type="button" onClick={() => pick(o.id === bug ? null : o.id)} aria-pressed={o.id === bug} className={cx('min-h-11 shrink-0 rounded-full border px-3.5 text-[0.9375rem] italic', o.id === bug ? 'border-agar bg-agar text-white' : 'border-rule-strong hover:border-ink')}>{o.short}</button>
            ))}
          </div>
        </div>
      )}

      {oi >= 0 && !q.trim() && <BugAnswer key={bug} m={m} oi={oi} showDrafts={showDrafts} choice={choice} onClose={() => pick(null)} />}

      <div className="mt-4"><SpectrumMatrix m={grid} showDrafts={showDrafts} pearls={pearls} only={only} mark={bug} /></div>
      {locked && <p className="mt-4 max-w-2xl text-ink-soft"><strong className="text-ink">A free taste of the grid:</strong> {grid.drugs.length} common drugs × {grid.orgs.length} common bugs. Tap any cell for its reason and source.</p>}
      {children}
    </div>
  );
}

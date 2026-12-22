'use client';
/* Header search, on every page: opens a sheet with the site search (drugs, brands, bugs, TB, tools).
   The index is fetched once, the first time the sheet opens. */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, X } from 'lucide-react';
import { HomeSearch, type SearchItem } from './HomeSearch';
import { withBase } from '@/lib/base';

let cache: SearchItem[] | null = null;

export function SearchSheet({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<SearchItem[] | null>(cache);
  useEffect(() => {
    if (!open) return;
    if (!items) fetch(withBase('/search-index.json')).then((r) => r.json()).then((d: SearchItem[]) => { cache = d; setItems(d); }).catch(() => setItems([]));
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', esc);
    document.documentElement.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); document.documentElement.style.overflow = ''; };
  }, [open, items]);
  // Focus the box once the index is in.
  useEffect(() => { if (open && items) setTimeout(() => document.querySelector<HTMLInputElement>('#search-sheet input')?.focus(), 30); }, [open, items]);
  // Opening a result closes the sheet.
  const onClick = (e: React.MouseEvent) => { if ((e.target as HTMLElement).closest('a')) setOpen(false); };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Search a drug, brand or bug" title="Search"
        className={`inline-flex size-11 items-center justify-center rounded-[8px] text-bench-muted transition-colors hover:text-bench-ink ${className}`}>
        <Search className="size-5" strokeWidth={1.8} />
      </button>
      {open && createPortal(
        <div className="fixed inset-0 z-[60] bg-ink/60 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div id="search-sheet" role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => { e.stopPropagation(); onClick(e); }}
            className="mx-auto mt-[max(env(safe-area-inset-top),0.75rem)] w-[min(40rem,calc(100%-1.5rem))] rounded-[16px] border border-rule-strong bg-cream p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="label !text-[0.8125rem] text-muted">Search any drug, Indian brand or bug</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close search" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-paper"><X className="size-5" /></button>
            </div>
            {items ? <HomeSearch items={items} placeholder="Ceftriaxone, Monocef, Klebsiella…" /> : <p className="py-6 text-center text-muted">Loading…</p>}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

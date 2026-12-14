'use client';
/* The always-visible search field in the header. Tapping it (or pressing "/") opens the search sheet. */
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { DUR, EASE } from '@/lib/motion';
import { cx } from '../ui';

const SearchPanel = dynamic(() => import('./SearchPanel').then((m) => m.SearchPanel), { ssr: false, loading: () => <div className="h-14 rounded-[12px] bg-cream-raised" /> });

export function SearchTrigger({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => { setOpen(false); }, [path]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.closest('input, textarea, select, [contenteditable="true"]');
      if (e.key === '/' && !typing) { e.preventDefault(); setOpen(true); }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cx('flex h-11 w-full items-center gap-3 rounded-[10px] border border-bench-rule bg-bench-raised px-3.5 text-left text-[1rem] text-bench-muted transition-colors hover:border-bench-muted hover:text-bench-ink', className)}
        aria-label="Search a drug, bug or infection"
        aria-haspopup="dialog"
      >
        <Search aria-hidden className="size-5 shrink-0" />
        <span className="truncate">Search a drug, bug or infection</span>
        <kbd className="ml-auto hidden rounded-[4px] border border-bench-rule px-1.5 font-mono text-[0.75rem] lg:inline">/</kbd>
      </button>
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {open && (
            <motion.div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Search" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: DUR.ui }}>
              <div className="absolute inset-0 bg-[rgb(10_11_12/0.6)]" onClick={close} aria-hidden />
              <motion.div
                initial={{ y: -16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -12, opacity: 0 }}
                transition={{ duration: DUR.ui, ease: EASE }}
                data-lenis-prevent
                className="absolute inset-x-0 top-0 min-h-dvh max-h-dvh overflow-y-auto bg-cream px-4 pb-8 pt-[calc(0.75rem+env(safe-area-inset-top))] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.6)] sm:inset-x-auto sm:left-1/2 sm:top-16 sm:min-h-0 sm:max-h-[78dvh] sm:w-[40rem] sm:-translate-x-1/2 sm:rounded-[16px] sm:px-6 sm:pt-6"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="label text-muted">Search</p>
                  <button type="button" onClick={close} className="inline-flex min-h-11 items-center gap-1 px-2 text-[1rem] font-medium text-ink-soft hover:text-ink">
                    <X aria-hidden className="size-5" /> Close
                  </button>
                </div>
                <SearchPanel onNavigate={close} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

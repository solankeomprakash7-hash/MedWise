'use client';
/* The Reference page opens on "Pick a bug"; the full grid is one tap away (and opens directly for deep links). */
import { useEffect, useState, type ReactNode } from 'react';
import { cx } from '@/components/ui';

export function MatrixModes({ finder, grid }: { finder: ReactNode; grid: ReactNode }) {
  const [mode, setMode] = useState<'bug' | 'grid'>('bug');
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.has('drug') || q.has('organism') || q.has('compare')) setMode('grid');
  }, []);
  const tab = (id: 'bug' | 'grid', label: string) => (
    <button type="button" role="tab" aria-selected={mode === id} onClick={() => setMode(id)} className={cx('min-h-12 flex-1 rounded-[10px] px-4 text-[1rem] font-semibold sm:flex-none', mode === id ? 'bg-ink text-cream' : 'text-ink-soft hover:text-ink')}>{label}</button>
  );
  return (
    <div>
      <div role="tablist" className="inline-flex w-full gap-1 rounded-[12px] border border-rule-strong bg-cream-raised p-1 sm:w-auto">
        {tab('bug', 'Pick a bug')}
        {tab('grid', 'Full grid')}
      </div>
      <div className="mt-6">{mode === 'bug' ? finder : grid}</div>
    </div>
  );
}

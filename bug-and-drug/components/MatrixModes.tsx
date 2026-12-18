'use client';
/* The Reference page opens on "Pick a bug"; the full grid is one tap away (and opens directly for deep links). */
import { useEffect, useState, type ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { cx } from '@/components/ui';

export function MatrixModes({ finder, grid, locked }: { finder: ReactNode; grid: ReactNode; locked?: boolean }) {
  const [mode, setMode] = useState<'bug' | 'grid'>('bug');
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.has('drug') || q.has('organism') || q.has('compare')) setMode('grid');
  }, []);
  const tab = (id: 'bug' | 'grid', label: ReactNode) => (
    <button type="button" role="tab" aria-selected={mode === id} onClick={() => setMode(id)} className={cx('inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-[10px] px-4 text-[1rem] font-semibold sm:flex-none', mode === id ? 'bg-ink text-cream' : 'text-ink-soft hover:text-ink')}>{label}</button>
  );
  return (
    <div>
      <div role="tablist" className="inline-flex w-full gap-1 rounded-[12px] border border-rule-strong bg-cream-raised p-1 sm:w-auto">
        {tab('bug', 'Pick a bug')}
        {tab('grid', <>Full grid{locked && <Lock className="size-4" aria-label="locked" />}</>)}
      </div>
      <div className="mt-6">{mode === 'bug' ? finder : grid}</div>
    </div>
  );
}

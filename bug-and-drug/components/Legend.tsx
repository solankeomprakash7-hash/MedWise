import { LEGEND_ORDER, RATING_META, type DisplayRating } from '@/lib/ratings';
import { cx } from './ui';

export const CELL_CLASS: Record<DisplayRating, string> = {
  preferred: 'bg-r-preferred text-white',
  active: 'bg-r-active text-ink',
  urinary_only: 'bg-r-urinary text-ink',
  combination_only: 'bg-r-combination text-ink',
  variable: 'bg-r-variable text-ink',
  not_active: 'bg-r-none text-muted',
  unreviewed: 'cell-unreviewed text-ink-soft',
};

export function RatingSwatch({ rating, className }: { rating: DisplayRating; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx('inline-flex size-6 shrink-0 items-center justify-center rounded-[2px] font-mono text-[0.8rem] font-medium', CELL_CLASS[rating], className)}
    >
      {RATING_META[rating].symbol}
    </span>
  );
}

export function Legend({ compact }: { compact?: boolean }) {
  return (
    <ul className={cx('grid gap-x-6 gap-y-2', compact ? 'grid-cols-2 sm:grid-cols-4' : 'sm:grid-cols-2')}>
      {LEGEND_ORDER.map((r) => (
        <li key={r} className="flex items-center gap-2.5">
          <RatingSwatch rating={r} />
          <span className="leading-tight">
            <span className="label block !text-[0.68rem] text-ink">{RATING_META[r].label}</span>
            {!compact && <span className="text-[0.95rem] text-muted">{RATING_META[r].description}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

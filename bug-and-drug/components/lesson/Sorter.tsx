'use client';
/* Tap-to-sort exercise. In MDX (plain strings only):
   <Sorter prompt="Gram-positive or Gram-negative?" bins="Gram-positive | Gram-negative"
     items="Staphylococcus aureus = 0 :: Clusters of purple cocci. ; Escherichia coli = 1 :: Pink rods." />
   Each item: label = bin number (from 0) :: optional explanation, separated by " ; " (a semicolon with a space on each side). */
import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, RotateCcw, X } from 'lucide-react';
import { cx } from '../ui';
import { parseSorter } from '@/lib/sorter';
export { parseSorter };

export function Sorter({ prompt, bins, items }: { prompt: string; bins: string; items: string }) {
  const data = useMemo(() => parseSorter(bins, items), [bins, items]);
  const [placed, setPlaced] = useState<Record<number, number>>({});
  const reduce = useReducedMotion();
  const done = Object.keys(placed).length;
  const right = data.items.filter((it) => placed[it.i] === it.bin).length;

  return (
    <div className="not-prose my-8 border border-ink bg-cream-raised p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="label !text-[0.62rem] text-red">Try it · sort</p>
        <p className="label !text-[0.6rem] text-muted" aria-live="polite">{right} / {data.items.length} right</p>
      </div>
      <p className="mt-1 font-display text-xl leading-snug">{prompt}</p>
      <ul className="not-prose mt-4 list-none space-y-2 p-0">
        {data.items.map((it) => {
          const at = placed[it.i];
          const ok = at === it.bin;
          return (
            <li key={it.i} className={cx('border px-3 py-2.5 transition-colors', at === undefined ? 'border-rule-strong' : ok ? 'border-green bg-green/5' : 'border-red bg-red-wash/50')}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-auto text-[1.04rem] leading-snug">{it.label}</span>
                {data.bins.map((b, bi) => (
                  <button
                    key={b}
                    type="button"
                    disabled={at !== undefined}
                    onClick={() => setPlaced((p) => ({ ...p, [it.i]: bi }))}
                    className={cx(
                      'label inline-flex min-h-10 items-center gap-1 border px-3 !text-[0.58rem]',
                      at === undefined && 'border-ink hover:bg-ink hover:text-cream',
                      at !== undefined && bi === it.bin && 'border-green bg-green text-cream',
                      at === bi && bi !== it.bin && 'border-red bg-red text-cream',
                      at !== undefined && bi !== it.bin && at !== bi && 'border-rule text-muted opacity-50',
                    )}
                  >
                    {at !== undefined && bi === it.bin && <Check className="size-3.5" aria-hidden />}
                    {at === bi && bi !== it.bin && <X className="size-3.5" aria-hidden />}
                    {b}
                  </button>
                ))}
              </div>
              <AnimatePresence>
                {at !== undefined && it.why && (
                  <motion.p initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden text-[0.98rem] leading-snug text-ink-soft">
                    <span className="mt-1.5 block">{it.why}</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
      {done === data.items.length && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="font-display text-lg">{right === data.items.length ? 'All correct.' : `${right} of ${data.items.length}. Read the notes on the red ones.`}</p>
          <button type="button" onClick={() => setPlaced({})} className="label inline-flex min-h-10 items-center gap-1.5 border border-ink px-3 !text-[0.58rem] hover:text-red"><RotateCcw className="size-3.5" aria-hidden />Again</button>
        </div>
      )}
    </div>
  );
}

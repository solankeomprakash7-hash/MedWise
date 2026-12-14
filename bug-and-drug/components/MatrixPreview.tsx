'use client';
/* The landing-page hero: a living preview of the Spectrum Matrix. The cells light up, then a spotlight
   moves from drug to drug. It pauses when reduced motion is requested. */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { RATING_META } from '@/lib/ratings';
import { cellView, type MatrixData } from '@/lib/matrix';
import { CELL_CLASS } from './Legend';
import { cx } from './ui';

export function MatrixPreview({ data, showDrafts }: { data: MatrixData; showDrafts: boolean }) {
  const reduce = useReducedMotion();
  const [spot, setSpot] = useState<number | null>(null);

  useEffect(() => {
    if (reduce) return;
    let i = 0;
    const start = setTimeout(() => setSpot(0), 1800);
    const tick = setInterval(() => { i = (i + 1) % data.drugs.length; setSpot(i); }, 2600);
    return () => { clearTimeout(start); clearInterval(tick); };
  }, [reduce, data.drugs.length]);

  const spotDrug = spot === null ? null : data.drugs[spot];
  const covered = spotDrug
    ? data.orgs.filter((o) => ['preferred', 'active'].includes(cellView(data.cells, spotDrug.id, o.id, showDrafts).shown))
    : [];

  return (
    <Link href="/reference" aria-label="Open the Spectrum Matrix" className="group block">
      <div className="rounded-[12px] border border-rule-strong bg-cream-raised p-3 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.35)] transition-transform duration-300 group-hover:-translate-y-0.5 sm:p-4">
        <div className="flex items-center justify-between border-b border-rule pb-2">
          <span className="label !text-[0.75rem] text-red">Spectrum Matrix · preview</span>
          <span className="label !text-[0.75rem] text-muted">{data.drugs.length} × {data.orgs.length}</span>
        </div>
        <div className="mt-3 grid gap-[3px]" style={{ gridTemplateColumns: `minmax(5.5rem,auto) repeat(${data.drugs.length}, minmax(0,1fr))` }}>
          <span />
          {data.drugs.map((d, ci) => (
            <span
              key={d.id}
              className={cx('label truncate text-center !text-[0.6875rem] !tracking-[0.02em] transition-colors duration-300', spot === ci ? 'text-red' : 'text-muted')}
              title={d.name}
            >
              {d.name.slice(0, 4)}
            </span>
          ))}
          {data.orgs.map((o, ri) => [
            <span key={`${o.id}-n`} className="truncate pr-1 font-serif text-[0.8125rem] italic leading-6">{o.short}</span>,
            ...data.drugs.map((d, ci) => {
              const { shown } = cellView(data.cells, d.id, o.id, showDrafts);
              const dim = spot !== null && spot !== ci;
              return (
                <motion.span
                  key={`${o.id}-${d.id}`}
                  aria-hidden
                  initial={reduce ? false : { opacity: 0, scale: 0.4 }}
                  animate={{ opacity: dim ? 0.18 : 1, scale: 1 }}
                  transition={{ delay: spot === null && !reduce ? (ri + ci) * 0.03 : 0, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className={cx('flex h-6 items-center justify-center rounded-[2px] font-mono text-[0.75rem]', CELL_CLASS[shown])}
                >
                  {RATING_META[shown].symbol}
                </motion.span>
              );
            }),
          ])}
        </div>
        <p className="mt-3 min-h-12 border-t border-rule pt-2 text-[1rem] leading-snug text-ink-soft" aria-live="off">
          {spotDrug ? (
            <>
              <span className="font-display font-semibold text-ink">{spotDrug.name}</span> reliably covers{' '}
              {covered.length ? covered.map((o) => o.short).join(', ') : 'none of these'}.
            </>
          ) : (
            'Every drug against every organism, with the reason and the source for each cell.'
          )}
        </p>
      </div>
    </Link>
  );
}

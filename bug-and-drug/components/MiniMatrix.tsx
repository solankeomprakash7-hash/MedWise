'use client';
/* A small Spectrum Matrix: drugs across, organisms down. Phase 1 uses it for the sample data;
   the full matrix (sticky headers, compare mode, ~85 × 70) is built in Phases 2–3. */
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RATING_META } from '@/lib/ratings';
import { cellKey, cellView, type MatrixData } from '@/lib/matrix';
import { CELL_CLASS } from './Legend';
import { cx } from './ui';

export function MiniMatrix({ data, showDrafts, sources }: { data: MatrixData; showDrafts: boolean; sources: Record<string, string> }) {
  const [sel, setSel] = useState<{ drug: string; org: string } | null>(null);
  const reduce = useReducedMotion();
  const selCell = sel ? data.cells[cellKey(sel.drug, sel.org)] : undefined;
  const selView = sel ? cellView(data.cells, sel.drug, sel.org, showDrafts) : undefined;
  const selDrug = data.drugs.find((d) => d.id === sel?.drug);
  const selOrg = data.orgs.find((o) => o.id === sel?.org);

  let lastGroup = '';
  return (
    <div>
      {data.drugs.length > 4 && (
        <p className="label mb-2 !text-[0.6875rem] text-muted md:hidden">Swipe sideways for all {data.drugs.length} drugs →</p>
      )}
      <div className="relative overflow-x-auto overscroll-x-contain rounded-[8px] border border-rule bg-cream-raised">
        <table className="border-separate border-spacing-0">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-20 min-w-32 border-b border-r border-rule bg-cream-raised p-2 text-left align-bottom">
                <span className="label !text-[0.6875rem] text-muted">Organism ↓ · Drug →</span>
              </th>
              {data.drugs.map((d) => (
                <th key={d.id} scope="col" className="h-48 w-11 min-w-11 max-w-11 border-b border-rule p-0 align-bottom">
                  <div className="mx-auto flex h-full w-11 items-end justify-center overflow-hidden pb-2">
                    <span className="label rotate-180 !text-[0.75rem] !tracking-[0.06em] text-ink [writing-mode:vertical-rl]">{d.name}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.orgs.map((o, ri) => {
              const header = o.groupName !== lastGroup ? o.groupName : null;
              lastGroup = o.groupName;
              return [
                header && (
                  <tr key={`g-${o.groupId}`}>
                    <th colSpan={data.drugs.length + 1} scope="colgroup" className="sticky left-0 border-b border-rule bg-paper px-2 py-1 text-left">
                      <span className="label !text-[0.6875rem] text-red">{header}</span>
                    </th>
                  </tr>
                ),
                <tr key={o.id}>
                  <th scope="row" className="sticky left-0 z-10 border-b border-r border-rule bg-cream-raised px-2 py-1 text-left font-serif text-[1rem] font-normal italic whitespace-nowrap">
                    {o.short}
                  </th>
                  {data.drugs.map((d, ci) => {
                    const { shown, draft } = cellView(data.cells, d.id, o.id, showDrafts);
                    const isSel = sel?.drug === d.id && sel?.org === o.id;
                    return (
                      <td key={d.id} className="border-b border-rule p-[3px]">
                        <motion.button
                          type="button"
                          onClick={() => setSel(isSel ? null : { drug: d.id, org: o.id })}
                          aria-label={`${d.name} against ${o.name}: ${RATING_META[shown].label}${draft ? ' (draft)' : ''}`}
                          aria-pressed={isSel}
                          initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: reduce ? 0 : (ri + ci) * 0.025, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                          className={cx(
                            'relative flex size-10 items-center justify-center rounded-[2px] font-mono text-sm font-medium',
                            CELL_CLASS[shown],
                            isSel && 'ring-2 ring-ink ring-offset-1 ring-offset-cream-raised',
                          )}
                        >
                          {RATING_META[shown].symbol}
                          {draft && <span aria-hidden className="absolute right-0.5 top-0.5 size-1.5 rounded-full bg-ink/70" />}
                        </motion.button>
                      </td>
                    );
                  })}
                </tr>,
              ];
            })}
          </tbody>
        </table>
      </div>

      <div aria-live="polite" className="mt-4 min-h-24 border-l-2 border-red bg-cream-raised px-4 py-3">
        {sel && selCell && selView && selDrug && selOrg ? (
          <div>
            <p className="label text-muted">
              {selDrug.name} × {selOrg.short} · AWaRe {selDrug.aware}
            </p>
            <p className="mt-1 font-display text-xl">
              {RATING_META[selView.shown].label}
              {selView.draft && <span className="label ml-2 !text-[0.6875rem] text-gold-ink">Draft · awaiting review</span>}
            </p>
            {selView.shown !== 'unreviewed' && <p className="mt-1 text-ink-soft">{selCell.reason}</p>}
            {selView.shown !== 'unreviewed' && selCell.india_note && (
              <p className="mt-2 text-ink-soft"><span className="label mr-2 !text-[0.75rem] text-red">India</span>{selCell.india_note}</p>
            )}
            <p className="label mt-2 !text-[0.6875rem] text-muted">Source: {sources[selCell.source] ?? selCell.source}</p>
          </div>
        ) : (
          <p className="text-muted">Tap any cell to see the rating, the reason and its source.</p>
        )}
      </div>
    </div>
  );
}

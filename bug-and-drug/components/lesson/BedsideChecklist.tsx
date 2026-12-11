'use client';
/* The MedWise bedside checklist: eight questions for every antibiotic decision.
   <BedsideChecklist current="3" /> highlights the step the lesson is about. Tap any step for its one-line rule. */
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cx } from '../ui';

export const BEDSIDE_STEPS = [
  { q: 'Is it infection?', rule: 'Fever and a raised count mean inflammation. Name the infection you suspect, or look again.' },
  { q: 'Where?', rule: 'Find the source: history, examination, then the right sample and the right scan.' },
  { q: 'Which bugs?', rule: 'The site and the setting predict the organisms before any culture does.' },
  { q: 'How sick?', rule: 'Shock or neutropenia: first dose within the hour. Stable: you have time to sample first.' },
  { q: 'Which local resistance?', rule: 'Your antibiogram, recent antibiotics and hospital exposure decide how broad to go.' },
  { q: 'Which narrowest drug?', rule: 'Cover the likely bugs, and no more. Check allergy, interactions and pregnancy.' },
  { q: 'What dose and route?', rule: 'Full dose for the site and weight, adjusted for the kidneys; IV only while it is needed.' },
  { q: 'When to review and stop?', rule: 'Write the review date (48–72 h) and the planned stop date on day 0.' },
];

export function BedsideChecklist({ current }: { current?: string }) {
  const cur = current ? Number(current) - 1 : -1;
  const [open, setOpen] = useState<number>(cur);
  const reduce = useReducedMotion();
  return (
    <div className="not-prose my-8 border-2 border-ink bg-cream-raised">
      <p className="label border-b border-ink px-4 py-2 !text-[0.62rem] text-red">The MedWise bedside checklist</p>
      <ol className="list-none p-0">
        {BEDSIDE_STEPS.map((s, i) => (
          <li key={s.q} className="border-b border-rule last:border-b-0">
            <button
              type="button"
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? -1 : i)}
              className={cx('flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left', i === cur ? 'bg-red text-cream' : 'hover:bg-paper/60')}
            >
              <span className={cx('font-mono text-sm tabular-nums', i === cur ? 'text-cream' : 'text-red')}>{i + 1}</span>
              <span className={cx('font-display text-lg leading-tight', i < cur && 'text-muted line-through decoration-rule-strong')}>{s.q}</span>
              {i === cur && <span className="label ml-auto !text-[0.55rem] text-cream/80">This lesson</span>}
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.p initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden">
                  <span className="block px-4 pb-3 pl-11 pt-2 text-[1rem] leading-snug text-ink-soft">{s.rule}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </li>
        ))}
      </ol>
    </div>
  );
}

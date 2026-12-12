'use client';
import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cx } from '../ui';

export function RevealGrid({ children }: { children: ReactNode }) {
  return <div className="my-6 grid gap-3 sm:grid-cols-2">{children}</div>;
}

/** A card that shows a prompt and reveals the explanation on tap. */
export function RevealCard({ front, back }: { front: string; back: string }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={() => setOpen((o) => !o)}
      className={cx(
        'min-h-28 border p-4 text-left transition-colors duration-200',
        open ? 'border-ink bg-cream-raised' : 'border-rule-strong bg-paper/60 hover:border-ink',
      )}
    >
      <span className="label block !text-[0.75rem] text-red">{open ? 'Why it fools you' : 'Tap to reveal'}</span>
      <span className="mt-1 block font-display text-lg leading-snug">{front}</span>
      <AnimatePresence initial={false}>
        {open && (
          <motion.span
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduce ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="block overflow-hidden"
          >
            <span className="mt-2 block text-[1.0625rem] leading-relaxed text-ink-soft">{back}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

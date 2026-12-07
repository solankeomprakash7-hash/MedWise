import { AnimatePresence, motion } from 'framer-motion';
import { useMemo } from 'react';
import { ease, groupVariants, itemVariants, spring, stagger } from '../design/motion';
import { useReducedMotion } from '../systems/motionPrefs';
import { scanReviewItems } from '../systems/reviewScan';
import { useReview } from '../store/review';
import { Pressable } from './Pressable';
import { CheckIcon, CloseIcon } from './Icons';
import { RulerBar } from './RulerBar';

/** Hidden Review Mode: every fact still marked reviewed: false, so it can be checked by hand. */
export function ReviewMode({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {open && (
        <motion.section
          className="pt-safe pb-safe fixed inset-0 z-[60] flex flex-col bg-cream text-ink"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : 16, transition: { duration: 0.2, ease: ease.exit } }}
          transition={{ duration: 0.36, ease: ease.enter }}
          role="dialog"
          aria-modal="true"
          aria-label="Review Mode"
        >
          <Body onClose={onClose} />
        </motion.section>
      )}
    </AnimatePresence>
  );
}

function Body({ onClose }: { onClose: () => void }) {
  const items = useMemo(scanReviewItems, []);
  const { checked, toggle } = useReview();
  const done = items.filter((i) => checked[i.id]).length;

  return (
    <>
      <header className="border-b border-ink/10 px-5 pt-3 pb-4">
        <div className="flex items-center justify-between">
          <p className="eyebrow text-brand">Review Mode</p>
          <Pressable onClick={onClose} aria-label="Close Review Mode" className="-mr-2 grid h-10 w-10 place-items-center rounded-full text-ink/60">
            <CloseIcon width={20} height={20} />
          </Pressable>
        </div>
        <h2 className="font-display text-[28px] leading-tight">
          {items.length} {items.length === 1 ? 'fact' : 'facts'} to verify
        </h2>
        <div className="mt-3 flex items-center gap-3">
          <RulerBar value={items.length ? done / items.length : 1} tone="light" className="flex-1" label="Review progress" />
          <span className="font-mono text-[12px] text-ink/60">{done}/{items.length}</span>
        </div>
      </header>

      <motion.div
        className="no-scrollbar flex-1 overflow-y-auto px-4 py-4"
        variants={groupVariants(stagger.tight, 0.1)}
        initial="hidden"
        animate="show"
      >
        {items.map((it) => {
          const on = !!checked[it.id];
          return (
            <motion.div key={it.id} variants={itemVariants} className="mb-2.5">
              <Pressable
                onClick={() => toggle(it.id)}
                aria-pressed={on}
                className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left transition-colors duration-200 ${
                  on ? 'border-access/40 bg-access/[0.07]' : 'border-ink/12 bg-white/50'
                }`}
              >
                <span
                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-colors duration-200 ${
                    on ? 'border-access bg-access text-white' : 'border-ink/25 text-transparent'
                  }`}
                >
                  <motion.span initial={false} animate={{ scale: on ? 1 : 0.4, opacity: on ? 1 : 0 }} transition={spring.playful}>
                    <CheckIcon width={14} height={14} />
                  </motion.span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className="font-display text-[18px] leading-snug">{it.label}</span>
                    {it.todo && <span className="eyebrow rounded bg-watch/20 px-1.5 py-0.5 text-[9.5px] text-ink">TODO_VERIFY</span>}
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-[11px] text-ink/50">
                    {it.file} · {it.path}
                  </span>
                  <span className="mt-1 block text-[12.5px] leading-snug text-ink-soft">
                    {it.source ?? 'No source given'}
                  </span>
                </span>
              </Pressable>
            </motion.div>
          );
        })}
        <p className="px-1 pt-3 text-[12.5px] leading-snug text-ink-soft">
          Ticks stay on this phone. To clear a fact for good, set reviewed to true in its file.
        </p>
      </motion.div>
    </>
  );
}

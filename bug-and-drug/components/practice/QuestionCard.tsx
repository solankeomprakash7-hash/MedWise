'use client';
/* One single-best-answer question with instant feedback: why the answer is right, and why each other option is wrong.
   Used by the Quiz Bank and the Daily Bug Challenge. */
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { cx } from '../ui';

export type BankQuestion = {
  key: string;
  stem: string;
  options: { id: string; text: string }[];
  answer: string;
  explanation: string;
  why_not: Record<string, string>;
  level: string;
  drugs: string[];
  organisms: string[];
  module?: string;
  lesson?: string;
  source: string;
};

const LETTERS = 'ABCDEF';

export function QuestionCard({ q, picked, onPick, disabled, sourceName, timedOut }: {
  q: BankQuestion;
  picked?: string;
  onPick: (id: string) => void;
  disabled?: boolean;
  sourceName?: string;
  timedOut?: boolean;
}) {
  const reduce = useReducedMotion();
  const answered = !!picked || !!timedOut;
  const right = picked === q.answer;
  const letter = (id: string) => LETTERS[q.options.findIndex((o) => o.id === id)];
  return (
    <div>
      <p className="text-[1.25rem] leading-snug sm:text-[1.375rem]">{q.stem}</p>
      <ul className="mt-4 space-y-2" role="list">
        {q.options.map((o, oi) => {
          const state = !answered ? 'idle' : o.id === q.answer ? 'right' : o.id === picked ? 'wrong' : 'other';
          return (
            <li key={o.id}>
              <button
                type="button"
                disabled={answered || disabled}
                onClick={() => onPick(o.id)}
                aria-pressed={o.id === picked}
                className={cx(
                  'flex min-h-12 w-full items-start gap-3 rounded-[8px] border px-3 py-2.5 text-left text-[1.0625rem] leading-snug transition-colors',
                  state === 'idle' && 'border-rule-strong bg-cream-raised hover:border-ink',
                  state === 'right' && 'border-green bg-green/10',
                  state === 'wrong' && 'border-red bg-red-wash',
                  state === 'other' && 'border-rule bg-cream-raised opacity-60',
                )}
              >
                <span className={cx('label mt-0.5 flex size-6 shrink-0 items-center justify-center border !text-[0.75rem]', state === 'right' ? 'border-green bg-green text-cream' : state === 'wrong' ? 'border-red bg-red text-cream' : 'border-rule-strong')}>
                  {state === 'right' ? <Check className="size-3.5" aria-hidden /> : state === 'wrong' ? <X className="size-3.5" aria-hidden /> : LETTERS[oi]}
                </span>
                <span className="flex-1">{o.text}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <AnimatePresence>
        {answered && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={cx('mt-4 border-l-[3px] px-4 py-3', right ? 'border-green bg-green/5' : 'border-red bg-red-wash/50')}
            role="status"
          >
            <p className={cx('label !text-[0.75rem]', right ? 'text-green' : 'text-red')}>
              {right ? 'Correct' : timedOut && !picked ? `Time up: the answer is ${letter(q.answer)}` : `Not quite: the answer is ${letter(q.answer)}`}
            </p>
            <p className="mt-1 text-[1.0625rem] leading-snug">{q.explanation}</p>
            {picked && !right && q.why_not[picked] && <p className="mt-2 text-[1rem] leading-snug text-ink-soft"><strong>Why not {letter(picked)}:</strong> {q.why_not[picked]}</p>}
            <details className="mt-2">
              <summary className="label cursor-pointer !text-[0.75rem] text-muted">Why the other options are wrong</summary>
              <ul className="mt-2 space-y-1.5">
                {q.options.filter((o) => o.id !== q.answer && o.id !== picked).map((o) => (
                  <li key={o.id} className="text-[1rem] leading-snug text-ink-soft"><strong>{letter(o.id)}.</strong> {q.why_not[o.id]}</li>
                ))}
              </ul>
            </details>
            {sourceName && <p className="label mt-3 !text-[0.75rem] text-muted">Source: {sourceName}</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

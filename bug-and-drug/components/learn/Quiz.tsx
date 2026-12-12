'use client';
import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, RotateCcw, X } from 'lucide-react';
import { recordQuiz } from '@/lib/progress';
import { trackAnswer } from '@/lib/track';
import { quizVerdict, scoreQuiz } from '@/lib/quiz';
import { cx } from '../ui';

export type QuizItem = {
  id: string;
  stem: string;
  options: { id: string; text: string }[];
  answer: string;
  explanation: string;
  why_not: Record<string, string>;
};

const LETTERS = 'ABCDEF';

export function Quiz({ questions, progressKey }: { questions: QuizItem[]; progressKey?: string }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [round, setRound] = useState(0);
  const reduce = useReducedMotion();
  const s = useMemo(() => scoreQuiz(questions, answers), [questions, answers]);

  const choose = (q: QuizItem, opt: string) => {
    if (answers[q.id]) return;
    const next = { ...answers, [q.id]: opt };
    setAnswers(next);
    if (progressKey) trackAnswer(`${progressKey}#${q.id}`, opt === q.answer);
    const r = scoreQuiz(questions, next);
    if (r.done && progressKey) recordQuiz(progressKey, r.score, r.total);
  };
  const retry = (onlyWrong: boolean) => {
    setAnswers(onlyWrong ? Object.fromEntries(Object.entries(answers).filter(([id]) => !s.wrong.includes(id))) : {});
    setRound((r) => r + 1);
  };

  return (
    <section aria-labelledby="quiz-title" className="mt-12">
      <div className="flex items-end justify-between gap-4 border-b-2 border-ink pb-3">
        <div>
          <p className="label !text-[0.75rem] text-red">Check yourself</p>
          <h2 id="quiz-title" className="mt-1 text-3xl">Quiz</h2>
        </div>
        <p className="label !text-[0.75rem] text-muted" aria-live="polite">{s.answered} of {s.total} answered · {s.score} correct</p>
      </div>

      <ol className="mt-6 space-y-8">
        {questions.map((q, qi) => {
          const picked = answers[q.id];
          const right = picked === q.answer;
          return (
            <li key={`${q.id}-${round}`} className="scroll-mt-24">
              <p className="flex gap-3 text-[1.125rem] leading-snug">
                <span className="mt-1 font-mono text-sm text-red tabular-nums">{String(qi + 1).padStart(2, '0')}</span>
                <span>{q.stem}</span>
              </p>
              <ul className="mt-3 space-y-2 pl-7" role="list">
                {q.options.map((o, oi) => {
                  const isAnswer = o.id === q.answer;
                  const isPicked = o.id === picked;
                  const state = !picked ? 'idle' : isAnswer ? 'right' : isPicked ? 'wrong' : 'other';
                  return (
                    <li key={o.id}>
                      <button
                        type="button"
                        disabled={!!picked}
                        onClick={() => choose(q, o.id)}
                        aria-pressed={isPicked}
                        className={cx(
                          'flex min-h-12 w-full items-start gap-3 rounded-[8px] border px-3 py-2.5 text-left text-[1.0625rem] leading-snug transition-colors',
                          state === 'idle' && 'border-rule-strong bg-cream-raised hover:border-ink',
                          state === 'right' && 'border-green bg-green/10',
                          state === 'wrong' && 'border-red bg-red-wash',
                          state === 'other' && 'border-rule bg-cream-raised opacity-60',
                        )}
                      >
                        <span className={cx('label mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[4px] border !text-[0.75rem]', state === 'right' ? 'border-green bg-green text-cream' : state === 'wrong' ? 'border-red bg-red text-cream' : 'border-rule-strong')}>
                          {state === 'right' ? <Check className="size-3.5" aria-hidden /> : state === 'wrong' ? <X className="size-3.5" aria-hidden /> : LETTERS[oi]}
                        </span>
                        <span className="flex-1">{o.text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <AnimatePresence>
                {picked && (
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className={cx('ml-7 mt-3 border-l-[3px] px-4 py-3', right ? 'border-green bg-green/5' : 'border-red bg-red-wash/50')}
                    role="status"
                  >
                    <p className={cx('label !text-[0.75rem]', right ? 'text-green' : 'text-red')}>{right ? 'Correct' : `Not quite: the answer is ${LETTERS[q.options.findIndex((o) => o.id === q.answer)]}`}</p>
                    <p className="mt-1 text-[1.0625rem] leading-snug">{q.explanation}</p>
                    {!right && q.why_not[picked] && <p className="mt-2 text-[1rem] leading-snug text-ink-soft"><strong>Why not {LETTERS[q.options.findIndex((o) => o.id === picked)]}:</strong> {q.why_not[picked]}</p>}
                    <details className="mt-2">
                      <summary className="label cursor-pointer !text-[0.75rem] text-muted">Why the other options are wrong</summary>
                      <ul className="mt-2 space-y-1.5">
                        {q.options.filter((o) => o.id !== q.answer && o.id !== picked).map((o) => (
                          <li key={o.id} className="text-[1rem] leading-snug text-ink-soft"><strong>{LETTERS[q.options.indexOf(o)]}.</strong> {q.why_not[o.id]}</li>
                        ))}
                      </ul>
                    </details>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>

      <AnimatePresence>
        {s.done && (
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex flex-col items-center gap-5 border-2 border-ink bg-cream-raised p-6 text-center sm:flex-row sm:text-left"
          >
            <ScoreRing value={s.percent} />
            <div className="flex-1">
              <p className="font-display text-2xl">{s.score} of {s.total} correct</p>
              <p className="mt-1 text-ink-soft">{quizVerdict(s.percent)}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                {s.wrong.length > 0 && (
                  <button type="button" onClick={() => retry(true)} className="label inline-flex min-h-11 items-center gap-2 bg-ink px-4 !text-[0.75rem] text-cream hover:bg-red">
                    <RotateCcw className="size-4" aria-hidden /> Retry the {s.wrong.length} I missed
                  </button>
                )}
                <button type="button" onClick={() => retry(false)} className="label inline-flex min-h-11 items-center border border-ink px-4 !text-[0.75rem] hover:border-red hover:text-red">Start again</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function ScoreRing({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const r = 34, c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 80 80" className="size-24 shrink-0" role="img" aria-label={`${value} per cent`}>
      <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-rule)" strokeWidth="6" />
      <motion.circle
        cx="40" cy="40" r={r} fill="none" stroke={value >= 60 ? 'var(--color-green)' : 'var(--color-red)'} strokeWidth="6" strokeLinecap="round"
        transform="rotate(-90 40 40)" strokeDasharray={c}
        initial={{ strokeDashoffset: reduce ? c * (1 - value / 100) : c }}
        animate={{ strokeDashoffset: c * (1 - value / 100) }}
        transition={{ duration: reduce ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
      />
      <text x="40" y="45" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="15" fill="var(--color-ink)">{value}%</text>
    </svg>
  );
}

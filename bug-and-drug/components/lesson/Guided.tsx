'use client';
/* Guided lesson player: one step per screen, a depth switch (Ward / Exam / Deep dive), "got it / unsure" marks,
   and answers that later steps can recall. In MDX:
   <Guided>
     <Step title="The patient"> …markdown or components… </Step>
     <Step title="The one rule"> … <Depth level="exam"> only shown at Exam or Deep dive </Depth> </Step>
   </Guided>
   <Commit id="cap-first" question="…" options="A | B | C" answer="1" feedback="… | … | …" />
   <Commit recall="cap-first" … /> shows what the learner chose earlier before they answer again. */
import { Children, createContext, isValidElement, useContext, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, HelpCircle, ThumbsUp } from 'lucide-react';
import { cx } from '../ui';

export type DepthLevel = 'ward' | 'exam' | 'deep';
const DEPTHS: { id: DepthLevel; label: string; hint: string }[] = [
  { id: 'ward', label: 'Ward', hint: 'The rule and the order' },
  { id: 'exam', label: 'Exam', hint: 'Adds mechanisms and numbers' },
  { id: 'deep', label: 'Deep dive', hint: 'Adds trials and debates' },
];
const RANK: Record<DepthLevel, number> = { ward: 0, exam: 1, deep: 2 };

type Ctx = { depth: DepthLevel; answers: Record<string, number>; chose: Record<string, string>; setAnswer: (id: string, i: number, text: string) => void };
const GuidedCtx = createContext<Ctx>({ depth: 'deep', answers: {}, chose: {}, setAnswer: () => {} });

const DEPTH_KEY = 'bd-depth';

export function Guided({ children, lessonKey = 'lesson' }: { children: ReactNode; lessonKey?: string }) {
  const steps = useMemo(
    () => Children.toArray(children).filter((c): c is ReactElement<{ title?: string; children?: ReactNode }> => isValidElement(c)),
    [children],
  );
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState(1);
  const [depth, setDepth] = useState<DepthLevel>('ward');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  // The words chosen, not just the position: a later question has different options.
  const [chose, setChose] = useState<Record<string, string>>({});
  const [marks, setMarks] = useState<Record<number, 'got' | 'unsure'>>({});
  const top = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const markKey = `bd-marks:${lessonKey}`;

  useEffect(() => {
    try {
      const d = localStorage.getItem(DEPTH_KEY) as DepthLevel | null;
      if (d && d in RANK) setDepth(d);
      const m = localStorage.getItem(markKey);
      if (m) setMarks(JSON.parse(m));
    } catch { /* storage blocked */ }
  }, [markKey]);

  const chooseDepth = (d: DepthLevel) => { setDepth(d); try { localStorage.setItem(DEPTH_KEY, d); } catch { /* */ } };
  const mark = (i: number, v: 'got' | 'unsure') => {
    setMarks((m) => { const n = { ...m, [i]: v }; try { localStorage.setItem(markKey, JSON.stringify(n)); } catch { /* */ } return n; });
  };
  const go = (i: number) => {
    if (i < 0 || i >= steps.length) return;
    setDir(i > at ? 1 : -1); setAt(i);
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
  };
  const last = at === steps.length - 1;
  const unsure = Object.entries(marks).filter(([, v]) => v === 'unsure').map(([k]) => Number(k)).filter((i) => i < steps.length);
  const ctx = useMemo<Ctx>(() => ({ depth, answers, chose, setAnswer: (id, i, text) => { setAnswers((a) => ({ ...a, [id]: i })); setChose((c) => ({ ...c, [id]: text })); } }), [depth, answers, chose]);

  return (
    <GuidedCtx.Provider value={ctx}>
      <div ref={top} className="not-prose scroll-mt-24">
        {/* Depth switch */}
        <div className="rounded-[12px] border border-rule bg-cream-raised p-3 sm:p-4">
          <p className="label !text-[0.75rem] text-muted">How deep do you want to go?</p>
          <div role="radiogroup" aria-label="Lesson depth" className="mt-2 grid grid-cols-3 gap-1.5">
            {DEPTHS.map((d) => (
              <button key={d.id} type="button" role="radio" aria-checked={depth === d.id} onClick={() => chooseDepth(d.id)}
                className={cx('min-h-14 rounded-[8px] border px-2 py-2 text-left transition-colors active:scale-[0.98]', depth === d.id ? 'border-ink bg-ink text-cream' : 'border-rule-strong bg-cream hover:border-ink')}>
                <span className="block text-[1rem] font-semibold leading-tight">{d.label}</span>
                <span className={cx('mt-0.5 block text-[0.8125rem] leading-snug', depth === d.id ? 'text-cream/75' : 'text-muted')}>{d.hint}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Progress */}
        <div className="mt-6 flex items-center justify-between gap-3">
          <p className="label !text-[0.75rem] text-red">Step {at + 1} of {steps.length}</p>
          <p className="label !text-[0.75rem] text-muted">{steps[at]?.props.title}</p>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden>
          {steps.map((s, i) => (
            <button key={i} type="button" tabIndex={-1} onClick={() => go(i)} title={s.props.title}
              className={cx('h-2 flex-1 rounded-full transition-colors', i < at ? 'bg-ink' : i === at ? 'bg-red' : marks[i] === 'unsure' ? 'bg-gold' : 'bg-rule')} />
          ))}
        </div>

        {/* The step */}
        <div className="relative mt-6 min-h-[16rem]">
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.section key={at} custom={dir} aria-label={steps[at]?.props.title}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 28 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -28 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
              <h2 className="font-display text-[1.75rem] font-semibold leading-tight sm:text-[2rem]">{steps[at]?.props.title}</h2>
              <div className="prose-mw mt-4">{steps[at]?.props.children}</div>
            </motion.section>
          </AnimatePresence>
        </div>

        {/* Self-check */}
        <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-rule pt-4">
          <span className="mr-1 text-[0.9375rem] text-ink-soft">This step:</span>
          <button type="button" onClick={() => mark(at, 'got')} aria-pressed={marks[at] === 'got'}
            className={cx('inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[0.9375rem] active:scale-[0.97]', marks[at] === 'got' ? 'border-green bg-green/10 text-green' : 'border-rule-strong hover:border-ink')}>
            <ThumbsUp className="size-4" aria-hidden /> Got it
          </button>
          <button type="button" onClick={() => mark(at, 'unsure')} aria-pressed={marks[at] === 'unsure'}
            className={cx('inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[0.9375rem] active:scale-[0.97]', marks[at] === 'unsure' ? 'border-gold bg-gold-wash text-gold-ink' : 'border-rule-strong hover:border-ink')}>
            <HelpCircle className="size-4" aria-hidden /> Not sure yet
          </button>
        </div>

        {last && (
          <div className="mt-6 rounded-[12px] border border-ink bg-cream-raised p-5">
            <p className="font-semibold">You have reached the end of the guided part.</p>
            {unsure.length > 0 ? (
              <div className="mt-2 text-ink-soft">
                You marked {unsure.length === 1 ? 'one step' : `${unsure.length} steps`} as not sure yet. Go back to:{' '}
                {unsure.map((i, n) => <span key={i}>{n > 0 && ', '}<button type="button" onClick={() => go(i)} className="font-semibold text-marker underline underline-offset-4">{steps[i].props.title}</button></span>)}
              </div>
            ) : <p className="mt-2 text-ink-soft">Now check yourself with the quiz below.</p>}
            <a href="#quiz" className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-red underline underline-offset-4">Go to the quiz <ArrowRight className="size-4" aria-hidden /></a>
          </div>
        )}

        {/* Navigation */}
        <div className="mt-6 flex items-center justify-between gap-3">
          <button type="button" onClick={() => go(at - 1)} disabled={at === 0}
            className="inline-flex min-h-12 items-center gap-2 rounded-[8px] border border-rule-strong px-4 font-medium disabled:opacity-40 hover:border-ink active:scale-[0.97]">
            <ArrowLeft className="size-4" aria-hidden /> Back
          </button>
          {!last && (
            <button type="button" onClick={() => go(at + 1)}
              className="inline-flex min-h-12 items-center gap-2 rounded-[8px] bg-ink px-6 font-semibold text-cream hover:bg-ink-soft active:scale-[0.97]">
              Next <ArrowRight className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </GuidedCtx.Provider>
  );
}

/** One screen of a guided lesson. Guided reads its title and children. */
export function Step({ children }: { title: string; children?: ReactNode }) {
  return <>{children}</>;
}

/** Content shown only at this depth or deeper. */
export function Depth({ level, children }: { level: DepthLevel; children?: ReactNode }) {
  const { depth } = useContext(GuidedCtx);
  if (RANK[depth] < RANK[level]) return null;
  return (
    <div className={cx('my-5 border-l-[3px] pl-4', level === 'exam' ? 'border-marker' : 'border-gold')}>
      <p className={cx('label !text-[0.75rem]', level === 'exam' ? 'text-marker' : 'text-gold-ink')}>{level === 'exam' ? 'Exam depth' : 'Deep dive'}</p>
      <div className="mt-1 [&_p:last-child]:mb-0">{children}</div>
    </div>
  );
}

/** The one sentence to remember. */
export function OneRule({ children }: { children?: ReactNode }) {
  return (
    <div className="not-prose my-6 rounded-[12px] bg-ink p-6 text-cream sm:p-8">
      <p className="label !text-[0.75rem] text-gold">The one rule</p>
      <div className="mt-3 font-display text-[1.5rem] font-semibold leading-snug sm:text-[1.75rem] [&_p]:m-0">{children}</div>
    </div>
  );
}

/** Commit to an answer before the teaching. */
export function Commit({ id, recall, question, options, answer, feedback = '' }: { id?: string; recall?: string; question: string; options: string; answer: string; feedback?: string }) {
  const { answers, chose, setAnswer } = useContext(GuidedCtx);
  const opts = options.split('|').map((s) => s.trim());
  const notes = feedback.split('|').map((s) => s.trim());
  const right = Number(answer) - 1; // answer is 1-based in lesson files
  const key = id ?? `commit:${question}`;
  const picked = answers[key];
  const earlier = recall !== undefined ? chose[recall] : undefined;
  return (
    <div className="not-prose my-6 rounded-[12px] border border-ink bg-cream-raised p-4 sm:p-5">
      <p className="label !text-[0.75rem] text-red">{recall ? 'Decide again' : 'Your call first'}</p>
      <p className="mt-1 font-display text-[1.25rem] font-semibold leading-snug">{question}</p>
      {recall && earlier !== undefined && (
        <p className="mt-2 text-[0.9375rem] text-ink-soft">At the start you chose: <strong>{earlier}</strong></p>
      )}
      <ul className="mt-4 grid list-none gap-2 p-0">
        {opts.map((o, i) => {
          const chosen = picked === i;
          const show = picked !== undefined;
          return (
            <li key={i}>
              <button type="button" disabled={show} onClick={() => setAnswer(key, i, opts[i])}
                className={cx('flex min-h-12 w-full items-center gap-3 rounded-[8px] border px-4 py-2.5 text-left text-[1.0625rem] leading-snug transition-colors',
                  !show ? 'border-rule-strong bg-cream hover:border-ink active:scale-[0.99]' : i === right ? 'border-green bg-green/10' : chosen ? 'border-red bg-red-wash/60' : 'border-rule opacity-60')}>
                <span className="flex-1">{o}</span>
                {show && i === right && <Check className="size-5 shrink-0 text-green" aria-label="Best answer" />}
              </button>
            </li>
          );
        })}
      </ul>
      {picked !== undefined && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 text-[1rem] leading-relaxed">
          <p className={cx('font-semibold', picked === right ? 'text-green' : 'text-red')}>{picked === right ? 'Right.' : 'Not the best choice.'}</p>
          {notes[picked] && <p className="mt-1 text-ink-soft">{notes[picked]}</p>}
          {picked !== right && notes[right] && <p className="mt-1 text-ink-soft"><strong>Best:</strong> {opts[right]}. {notes[right]}</p>}
          {id?.endsWith('-first') && <p className="mt-2 text-[0.9375rem] text-muted">Keep going: we come back to this patient at the end.</p>}
        </motion.div>
      )}
    </div>
  );
}

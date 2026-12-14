'use client';
/* First visit: a two-step welcome hosted by Cocci. Step 1 "Who are you?" picks the learning path;
   step 2 offers exactly three ways in. "Test what I know" runs a 5-question check that recommends where to begin.
   It is a page, not a pop-up: nothing interrupts a visitor who did not ask for it. */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, ClipboardCheck, Search } from 'lucide-react';
import { Cocci } from '../help/Cocci';
import { QuestionCard, type BankQuestion } from '../practice/QuestionCard';
import { cx } from '../ui';
import { ROLE_PATH, ROLES, setProfile, useProfile, type Role } from '@/lib/profile';
import { DUR, EASE, stepVariants } from '@/lib/motion';

export type PathStart = { title: string; href: string; lesson: string; module: string };
export type CheckPick = BankQuestion;
type Start = { min: number; label: string; href: string; lesson: string; module: string };
type Step = 'role' | 'goal' | 'check' | 'result';

const BASE = 'lift group flex w-full items-center gap-4 rounded-[12px] border p-4 text-left transition-colors active:scale-[0.98] sm:p-5';
const BIG = `${BASE} border-bench-rule bg-bench-raised text-bench-ink hover:border-agar`;
const PRIMARY = `${BASE} border-agar bg-agar text-ink`;

export function WelcomeFlow({ paths, check, starts, sources }: { paths: Record<string, PathStart>; check: CheckPick[]; starts: Start[]; sources: Record<string, string> }) {
  const profile = useProfile();
  const [step, setStep] = useState<Step>('role');
  const [dir, setDir] = useState(1);
  const [qi, setQi] = useState(0);
  const [picks, setPicks] = useState<Record<number, string>>({});
  // From "Start learning free": the visitor has already said what they want, so choosing a role opens Lesson 1.
  const [goLearn, setGoLearn] = useState(false);
  useEffect(() => { setGoLearn(new URLSearchParams(window.location.search).get('go') === 'learn'); }, []);
  const go = (s: Step, d = 1) => { setDir(d); setStep(s); window.scrollTo({ top: 0 }); };

  const role = profile.role;
  const path = paths[profile.path ?? (role ? ROLE_PATH[role] : 'mbbs-student')];
  const score = check.filter((q, i) => picks[i] === q.answer).length;
  const start = starts.find((s) => score >= s.min)!;

  const chooseRole = (r: Role) => { setProfile({ role: r, path: ROLE_PATH[r] }); go('goal'); };
  const finish = (startAt?: string) => setProfile({ welcomed: true, ...(startAt ? { startAt } : {}) });

  const say: Record<Step, string> = {
    role: goLearn ? 'Hi, I’m Cocci. Tell me who you are and I’ll open your first lesson.' : 'Hi, I’m Cocci. Two quick questions and I’ll point you to the right place.',
    goal: 'Good. What would you like to do first?',
    check: 'Five questions, basics to advanced. Guess if you are not sure.',
    result: score >= 3 ? 'Nicely done.' : 'That tells me exactly where to start.',
  };
  const counter = step === 'role' ? (goLearn ? 'One question' : 'Step 1 of 2') : step === 'goal' ? 'Step 2 of 2' : step === 'check' ? `Question ${qi + 1} of ${check.length}` : 'Your starting point';

  return (
    <div className="min-h-[calc(100dvh-7rem)] bg-bench text-bench-ink">
      <div className="mx-auto max-w-xl px-5 pb-16 pt-8 sm:pt-14">
        <div className="flex items-center justify-between">
          <p className="label text-agar" aria-live="polite">{counter}</p>
          {step !== 'result' && (
            <Link href="/" onClick={() => finish()} className="inline-flex min-h-11 items-center px-2 text-[1rem] text-bench-muted underline-offset-4 hover:text-bench-ink hover:underline">Skip</Link>
          )}
        </div>
        {(step === 'role' || step === 'goal') && !goLearn && (
          <div className="mt-2 flex gap-1.5" aria-hidden>
            <span className="h-1 flex-1 rounded-full bg-agar" />
            <span className={cx('h-1 flex-1 rounded-full transition-colors duration-300', step === 'goal' ? 'bg-agar' : 'bg-bench-rule')} />
          </div>
        )}

        <div className="mt-6 flex items-end gap-4">
          <Cocci size={76} className="shrink-0" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={step + (step === 'check' ? qi : '')} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: DUR.ui, ease: EASE }}
              className="relative mb-3 rounded-[12px] rounded-bl-[4px] bg-bench-raised px-4 py-3 text-[1.0625rem] leading-snug">
              {say[step]}
            </motion.p>
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.section key={step + (step === 'check' ? qi : '')} custom={dir} variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: DUR.step, ease: EASE }} className="mt-8">
            {step === 'role' && (
              <>
                <h1 className="text-[2rem] leading-tight sm:text-[2.5rem]">Who are you?</h1>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {ROLES.map((r) => {
                    const cls = cx(BASE, 'min-h-20 flex-col items-start justify-center gap-0.5 bg-bench-raised text-bench-ink hover:border-agar', role === r.id ? 'border-agar' : 'border-bench-rule');
                    const inner = (<><span className="text-[1.25rem] font-semibold">{r.label}</span><span className="text-[0.9375rem] text-bench-muted">{r.hint}</span></>);
                    const target = paths[ROLE_PATH[r.id]];
                    return (
                      <li key={r.id}>
                        {goLearn && target ? (
                          <Link href={target.href} onClick={() => setProfile({ role: r.id, path: ROLE_PATH[r.id], welcomed: true, startAt: target.href })} className={cls}>{inner}</Link>
                        ) : (
                          <button type="button" onClick={() => chooseRole(r.id)} className={cls}>{inner}</button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            {step === 'goal' && (
              <>
                <h1 className="text-[2rem] leading-tight sm:text-[2.5rem]">What do you want to do first?</h1>
                <ul className="mt-6 grid gap-3">
                  <li>
                    <Link href={path.href} onClick={() => finish(path.href)} className={PRIMARY}>
                      <BookOpen aria-hidden className="size-7 shrink-0" />
                      <span className="flex-1"><span className="block text-[1.25rem] font-semibold">Start learning from the basics</span><span className="block text-[0.9375rem] opacity-80">{path.title} · Lesson 1: {path.lesson}</span></span>
                      <ArrowRight aria-hidden className="size-5" />
                    </Link>
                  </li>
                  <li>
                    <Link href="/search" onClick={() => finish()} className={BIG}>
                      <Search aria-hidden className="size-7 shrink-0 text-agar" />
                      <span className="flex-1"><span className="block text-[1.25rem] font-semibold">Look up a drug or bug</span><span className="block text-[0.9375rem] text-bench-muted">What it covers, doses, traps</span></span>
                      <ArrowRight aria-hidden className="size-5 text-bench-muted" />
                    </Link>
                  </li>
                  <li>
                    <button type="button" onClick={() => { setQi(0); setPicks({}); go('check'); }} className={BIG}>
                      <ClipboardCheck aria-hidden className="size-7 shrink-0 text-agar" />
                      <span className="flex-1"><span className="block text-[1.25rem] font-semibold">Test what I know</span><span className="block text-[0.9375rem] text-bench-muted">5 questions, then I’ll suggest where to begin</span></span>
                      <ArrowRight aria-hidden className="size-5 text-bench-muted" />
                    </button>
                  </li>
                </ul>
                <button type="button" onClick={() => go('role', -1)} className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-[1rem] text-bench-muted hover:text-bench-ink"><ArrowLeft aria-hidden className="size-4" /> Back</button>
              </>
            )}

            {step === 'check' && (
              <div className="rounded-[16px] bg-cream p-5 text-ink sm:p-6">
                <QuestionCard q={check[qi]} picked={picks[qi]} onPick={(id) => setPicks((p) => (p[qi] ? p : { ...p, [qi]: id }))} sourceName={sources[check[qi].source]} />
                {picks[qi] && (
                  <button type="button" onClick={() => (qi + 1 < check.length ? (setDir(1), setQi(qi + 1), window.scrollTo({ top: 0 })) : go('result'))}
                    className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-ink px-6 text-[1.0625rem] font-semibold text-cream active:scale-[0.97] sm:w-auto">
                    {qi + 1 < check.length ? 'Next question' : 'See where to start'} <ArrowRight aria-hidden className="size-5" />
                  </button>
                )}
              </div>
            )}

            {step === 'result' && (
              <>
                <h1 className="text-[2rem] leading-tight sm:text-[2.5rem]">You scored {score} of {check.length}</h1>
                <div className="mt-3 flex gap-1.5" aria-hidden>
                  {check.map((q, i) => <span key={i} className={cx('h-2 flex-1 rounded-full', picks[i] === q.answer ? 'bg-agar' : 'bg-bench-rule')} />)}
                </div>
                <p className="mt-5 text-[1.125rem] text-bench-muted">{start.label}</p>
                <Link href={start.href} onClick={() => finish(start.href)} className={cx(PRIMARY, 'mt-6')}>
                  <BookOpen aria-hidden className="size-7 shrink-0" />
                  <span className="flex-1"><span className="block text-[1.25rem] font-semibold">Start lesson</span><span className="block text-[0.9375rem] opacity-80">{start.module} · {start.lesson}</span></span>
                  <ArrowRight aria-hidden className="size-5" />
                </Link>
              </>
            )}
          </motion.section>
        </AnimatePresence>
      </div>
    </div>
  );
}

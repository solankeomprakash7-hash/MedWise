'use client';
/* Small client islands that read the learner's progress from this device. */
import { useEffect } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, CircleCheck } from 'lucide-react';
import { lessonKey, markVisited, moduleShare, updateLesson, useProgress } from '@/lib/progress';
import { cx } from '../ui';
import { trackLesson } from '@/lib/track';

/** On a lesson page: records the visit and offers "Mark complete". */
export function LessonComplete({ moduleId, slug, title, nextHref, nextTitle }: { moduleId: string; slug: string; title: string; nextHref?: string; nextTitle?: string }) {
  const p = useProgress();
  const key = lessonKey(moduleId, slug);
  const done = !!p.lessons[key]?.completedAt;
  const reduce = useReducedMotion();
  useEffect(() => { markVisited(moduleId, slug, title); }, [moduleId, slug, title]);
  return (
    <div className="mt-10 flex flex-col items-start gap-4 border-y border-rule py-6 sm:flex-row sm:items-center sm:justify-between">
      <button
        type="button"
        onClick={() => {
          if (!done) trackLesson(key);
          updateLesson(key, { completedAt: done ? undefined : Date.now() });
        }}
        aria-pressed={done}
        className={cx('label inline-flex min-h-12 items-center gap-2 border-2 px-5 !text-[0.75rem] transition-colors', done ? 'border-green bg-green text-cream' : 'border-ink hover:border-green hover:text-green')}
      >
        <motion.span key={String(done)} initial={reduce || !done ? false : { scale: 0.4, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 18 }}>
          {done ? <CircleCheck className="size-5" aria-hidden /> : <Check className="size-5" aria-hidden />}
        </motion.span>
        {done ? 'Completed' : 'Mark complete'}
      </button>
      {nextHref && (
        <Link href={nextHref} className="label inline-flex min-h-12 items-center gap-2 bg-ink px-5 !text-[0.75rem] text-cream hover:bg-red">
          Next: {nextTitle} <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

/** Tick beside a lesson in the module's lesson list. */
export function LessonTick({ moduleId, slug }: { moduleId: string; slug: string }) {
  const p = useProgress();
  const l = p.lessons[lessonKey(moduleId, slug)];
  if (!l?.completedAt && l?.quizScore === undefined) return null;
  return (
    <span className="label inline-flex items-center gap-1 !text-[0.75rem] text-green">
      {l.completedAt && <><CircleCheck className="size-3.5" aria-hidden />Done</>}
      {l.quizScore !== undefined && <span className="text-muted">· quiz {l.quizScore}/{l.quizTotal}</span>}
    </span>
  );
}

/** Progress bar on a module card or module page. */
export function ModuleBar({ moduleId, slugs, showLabel }: { moduleId: string; slugs: string[]; showLabel?: boolean }) {
  const p = useProgress();
  const share = moduleShare(p, moduleId, slugs);
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="h-[3px] w-full bg-rule" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)} aria-label="Module progress">
        <motion.div className="h-full bg-red" initial={false} animate={{ width: `${share * 100}%` }} transition={{ duration: reduce ? 0 : 0.6 }} />
      </div>
      {showLabel && share > 0 && <p className="label mt-2 !text-[0.75rem] text-muted">{Math.round(share * slugs.length)} of {slugs.length} lessons done</p>}
    </div>
  );
}

/** "Start learning" becomes "Continue" once the learner has begun this module. */
export function ModuleStart({ moduleId, lessons, fallbackHref }: { moduleId: string; lessons: { slug: string; title: string; open: boolean }[]; fallbackHref?: string }) {
  const p = useProgress();
  const started = lessons.some((l) => p.lessons[lessonKey(moduleId, l.slug)]?.completedAt || p.lessons[lessonKey(moduleId, l.slug)]?.visitedAt);
  const next = lessons.find((l) => l.open && !p.lessons[lessonKey(moduleId, l.slug)]?.completedAt);
  const href = started && next ? `/learn/${moduleId}/${next.slug}` : fallbackHref;
  if (!href) return <span className="label text-muted">Lessons for this module are being written</span>;
  return (
    <Link href={href} className="label inline-flex min-h-12 items-center gap-2 bg-ink px-6 !text-[0.75rem] text-cream hover:bg-red">
      {started && next ? `Continue: ${next.title}` : started ? 'Review the module' : 'Start learning'} <ArrowRight className="size-4" aria-hidden />
    </Link>
  );
}

/** "Continue where you left off" on the Learn home page. */
export function ContinueCard({ titles }: { titles: Record<string, string> }) {
  const p = useProgress();
  if (!p.last) return null;
  const done = Object.values(p.lessons).filter((l) => l.completedAt).length;
  return (
    <Link href={`/learn/${p.last.module}/${p.last.lesson}`} className="lift group mt-8 flex items-center justify-between gap-4 rounded-[12px] border-2 border-ink bg-cream-raised p-5 hover:border-red">
      <div>
        <p className="label !text-[0.75rem] text-red">Continue where you left off</p>
        <p className="mt-1 font-display text-xl leading-tight">{p.last.title}</p>
        <p className="label mt-1 !text-[0.75rem] text-muted">{titles[p.last.module] ?? ''}{done ? ` · ${done} lesson${done === 1 ? '' : 's'} completed` : ''}</p>
      </div>
      <ArrowRight className="size-6 shrink-0 text-red transition-transform group-hover:translate-x-1" aria-hidden />
    </Link>
  );
}

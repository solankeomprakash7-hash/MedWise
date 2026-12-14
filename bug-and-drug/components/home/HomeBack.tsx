'use client';
/* Home for someone who has been here before: one big "Continue" card, today's challenge, two shortcuts,
   then (below the fold) their path as a short list of stops. Nothing else. */
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Check, LibraryBig, Stethoscope } from 'lucide-react';
import { lessonKey, useProgress, type Progress } from '@/lib/progress';
import { pathFor, ROLES, useProfile } from '@/lib/profile';
import { DUR, EASE } from '@/lib/motion';
import { cx } from '../ui';

export type HomeModule = { id: string; number: number; title: string; lessons: { slug: string; title: string }[] };
export type HomePath = { id: string; title: string; modules: string[] };

type Next = { verb: 'Continue' | 'Start' | 'Next'; module: HomeModule; index: number; done: number } | null;

function nextLesson(p: Progress, path: HomePath, mods: Record<string, HomeModule>, startAt?: string): Next {
  const doneIn = (m: HomeModule) => m.lessons.filter((l) => p.lessons[lessonKey(m.id, l.slug)]?.completedAt).length;
  // 1. The lesson they were last in, if they have not finished it.
  if (p.last && mods[p.last.module] && !p.lessons[lessonKey(p.last.module, p.last.lesson)]?.completedAt) {
    const m = mods[p.last.module];
    const index = m.lessons.findIndex((l) => l.slug === p.last!.lesson);
    if (index >= 0) return { verb: 'Continue', module: m, index, done: doneIn(m) };
  }
  // 2. Where the welcome check sent them, if they have not started anything yet.
  if (startAt && !Object.keys(p.lessons).length) {
    const [, , mid, slug] = startAt.split('/');
    const m = mods[mid];
    const index = m ? m.lessons.findIndex((l) => l.slug === slug) : -1;
    if (m && index >= 0) return { verb: 'Start', module: m, index, done: 0 };
  }
  // 3. The first unfinished lesson along their path.
  for (const id of path.modules) {
    const m = mods[id];
    if (!m) continue;
    const index = m.lessons.findIndex((l) => !p.lessons[lessonKey(m.id, l.slug)]?.completedAt);
    if (index >= 0) return { verb: Object.keys(p.lessons).length ? 'Next' : 'Start', module: m, index, done: doneIn(m) };
  }
  return null;
}

export function HomeBack({ paths, modules }: { paths: Record<string, HomePath>; modules: HomeModule[] }) {
  const p = useProgress();
  const prof = useProfile();
  const mods = Object.fromEntries(modules.map((m) => [m.id, m]));
  const path = paths[pathFor(prof)] ?? Object.values(paths)[0];
  const next = nextLesson(p, path, mods, prof.startAt);
  const role = ROLES.find((r) => r.id === prof.role)?.label;
  const share = next ? next.done / next.module.lessons.length : 1;

  return (
    <div>
      <p className="label text-agar">{role ? `${role} · ${path.title}` : path.title}</p>
      <h1 className="mt-2 text-[2.1rem] leading-[1.05] sm:text-[3rem]">Welcome back</h1>

      {next ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: DUR.step, ease: EASE }}
          className="mt-6 rounded-[16px] border border-bench-rule bg-bench-raised p-5 sm:p-6">
          <p className="text-[1rem] text-bench-muted">{next.verb}: Lesson {next.index + 1} of {next.module.lessons.length} · Module {next.module.number}</p>
          <p className="mt-1 text-[1.5rem] font-semibold leading-tight sm:text-[1.75rem]">{next.module.lessons[next.index].title}</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-bench-rule" aria-hidden>
            <motion.div className="h-full rounded-full bg-agar" initial={{ width: 0 }} animate={{ width: `${Math.max(share * 100, 3)}%` }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 }} />
          </div>
          <p className="mt-2 text-[0.875rem] text-bench-muted">{next.module.title}: {next.done} of {next.module.lessons.length} done</p>
          <Link href={`/learn/${next.module.id}/${next.module.lessons[next.index].slug}`}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-agar px-6 text-[1.125rem] font-semibold text-ink active:scale-[0.97] sm:w-auto">
            {next.verb === 'Continue' ? 'Continue lesson' : 'Start lesson'} <ArrowRight aria-hidden className="size-5" />
          </Link>
        </motion.div>
      ) : (
        <div className="mt-6 rounded-[16px] border border-agar bg-bench-raised p-5">
          <p className="text-[1.25rem] font-semibold">You have finished the {path.title}.</p>
          <Link href="/learn" className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-agar">Choose what to learn next <ArrowRight aria-hidden className="size-4" /></Link>
        </div>
      )}
    </div>
  );
}

export function HomeShortcuts() {
  const cls = 'lift flex min-h-16 items-center gap-3 rounded-[12px] border border-rule bg-cream-raised px-4 text-[1.0625rem] font-semibold hover:border-ink active:scale-[0.98]';
  return (
    <div className="grid grid-cols-2 gap-3">
      <Link href="/search" className={cls}><LibraryBig aria-hidden className="size-6 shrink-0 text-agar-deep" /> Look up a drug</Link>
      <Link href="/practice/case-simulator" className={cls}><Stethoscope aria-hidden className="size-6 shrink-0 text-agar-deep" /> Practice a case</Link>
    </div>
  );
}

/** Below the fold: the path as a short list of stops with ticks. */
export function PathMini({ paths, modules }: { paths: Record<string, HomePath>; modules: HomeModule[] }) {
  const p = useProgress();
  const prof = useProfile();
  const path = paths[pathFor(prof)] ?? Object.values(paths)[0];
  const mods = Object.fromEntries(modules.map((m) => [m.id, m]));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[1.375rem]">Your path</h2>
        <Link href="/learn" className="text-[1rem] font-semibold text-marker underline-offset-4 hover:underline">See it all</Link>
      </div>
      <ol className="mt-4 grid gap-0">
        {path.modules.map((id, i) => {
          const m = mods[id];
          if (!m) return null;
          const done = m.lessons.filter((l) => p.lessons[lessonKey(m.id, l.slug)]?.completedAt).length;
          const complete = done === m.lessons.length;
          return (
            <li key={id} className="relative flex items-center gap-3 py-2.5">
              {i < path.modules.length - 1 && <span aria-hidden className="absolute left-[15px] top-10 h-[calc(100%-1.75rem)] w-0.5 bg-rule" />}
              <span className={cx('grid size-8 shrink-0 place-items-center rounded-full border-2 font-mono text-[0.8125rem]', complete ? 'border-green bg-green text-cream' : done ? 'border-agar-deep text-agar-deep' : 'border-rule-strong text-muted')}>
                {complete ? <Check aria-hidden className="size-4" /> : m.number}
              </span>
              <Link href={`/learn/${m.id}`} className="min-w-0 flex-1 truncate text-[1.0625rem] hover:underline">{m.title}</Link>
              <span className="font-mono text-[0.8125rem] text-muted">{done}/{m.lessons.length}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

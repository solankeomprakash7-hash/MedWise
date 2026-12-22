import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { ModuleBar } from '@/components/learn/ProgressBits';
import { ButtonLink, Container, Kicker, LevelBadge } from '@/components/ui';
import { loadModules, loadPaths } from '@/lib/content';
import { moduleMinutes } from '@/lib/stats';
import { pathStats } from '@/components/learn/Paths';

type Props = { params: Promise<{ path: string }> };
export const generateStaticParams = () => loadPaths().map((p) => ({ path: p.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = (await params).path;
  const p = loadPaths().find((x) => x.id === id);
  return p ? { title: p.title, description: p.summary } : {};
}

export default async function PathPage({ params }: Props) {
  const id = (await params).path;
  const p = loadPaths().find((x) => x.id === id);
  if (!p) notFound();
  const all = loadModules();
  const mods = p.modules.map((mid) => all.find((m) => m.id === mid)).filter((m): m is NonNullable<typeof m> => !!m);
  const st = pathStats(p.modules);
  return (
    <Container narrow className="py-10 sm:py-14">
      <Link href="/learn/paths" className="label inline-flex min-h-11 items-center gap-1.5 !text-[0.75rem] text-muted hover:text-red">← All paths</Link>
      <Kicker className="mt-6">{p.audience}</Kicker>
      <h1 className="mt-3 text-4xl sm:text-5xl">{p.title}</h1>
      <p className="mt-3 text-[1.125rem] text-ink-soft">{p.summary}</p>
      <p className="label mt-4 !text-[0.75rem] text-muted">{st.modules} modules · about {st.hours} hours</p>

      {p.mode === 'revision' ? (
        <div className="mt-8 rounded-[12px] border-2 border-ink bg-cream-raised p-5">
          <p className="font-display text-2xl">Revise with questions, not reading</p>
          <p className="mt-2 text-ink-soft">Pick a module below in the Quiz Bank, go timed, and drill the flashcards every day.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <ButtonLink href="/practice/quiz-bank">Open the Quiz Bank</ButtonLink>
            <ButtonLink href="/practice/flashcards" variant="secondary">Flashcards</ButtonLink>
            <ButtonLink href="/practice/daily-challenge" variant="secondary">Today’s challenge</ButtonLink>
          </div>
        </div>
      ) : null}

      <ol className="mt-10 border-t-2 border-ink">
        {mods.map((m, i) => (
          <li key={m.id} className="border-b border-rule">
            <Link href={`/learn/${m.id}`} className="group flex items-start gap-4 py-5">
              <span className="font-mono text-sm text-red tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <span className="flex-1">
                <span className="flex flex-wrap items-center gap-2"><LevelBadge level={m.level} /><span className="label !text-[0.75rem] text-muted">{m.lessons.length} lessons · {moduleMinutes(m)} min</span></span>
                <span className="mt-2 block font-display text-2xl group-hover:text-red">{m.title}</span>
                <span className="mt-1 block text-ink-soft">{m.summary}</span>
                <span className="mt-3 block"><ModuleBar moduleId={m.id} slugs={m.lessons.map((l) => l.slug)} showLabel /></span>
              </span>
              <ArrowRight className="mt-1 size-5 shrink-0 text-red" aria-hidden />
            </Link>
          </li>
        ))}
      </ol>
    </Container>
  );
}

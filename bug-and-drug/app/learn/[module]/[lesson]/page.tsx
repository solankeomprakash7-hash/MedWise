import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Lock } from 'lucide-react';
import { TakeawaysCard } from '@/components/lesson/Callouts';
import { LessonComplete } from '@/components/learn/ProgressBits';
import { Quiz } from '@/components/learn/Quiz';
import { Badge, ButtonLink, Container, Kicker, Ruler } from '@/components/ui';
import { loadCompetencies, loadModule, loadModules, loadQuizzes, loadSettings } from '@/lib/content';
import { compileLesson } from '@/lib/lesson';
import { isLessonFree } from '@/lib/stats';

type Props = { params: Promise<{ module: string; lesson: string }> };

export const generateStaticParams = () =>
  loadModules().flatMap((m) => m.lessons.map((l) => ({ module: m.id, lesson: l.slug })));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const l = loadModule(p.module)?.lessons.find((x) => x.slug === p.lesson);
  return l ? { title: l.title, description: l.subtitle } : {};
}

export default async function LessonPage({ params }: Props) {
  const p = await params;
  const m = loadModule(p.module);
  const idx = m?.lessons.findIndex((l) => l.slug === p.lesson) ?? -1;
  if (!m || idx < 0) notFound();
  const ref = m.lessons[idx];
  const settings = loadSettings();
  const free = isLessonFree(idx, settings.freeLessonsPerModule);
  const open = free || settings.previewAllLessons;
  const prev = m.lessons[idx - 1];
  const next = m.lessons[idx + 1];

  const nav = (
    <nav aria-label="Lessons" className="mt-10 flex justify-between gap-4 border-t border-rule pt-6">
      {prev ? <Link href={`/learn/${m.id}/${prev.slug}`} className="label text-muted hover:text-ink">← {prev.title}</Link> : <span />}
      {next ? <Link href={`/learn/${m.id}/${next.slug}`} className="label text-right text-muted hover:text-ink">{next.title} →</Link> : <span />}
    </nav>
  );

  const header = (minutes: number, competencies: string[]) => {
    const comps = loadCompetencies().filter((c) => competencies.includes(c.code));
    return (
      <>
        <Link href={`/learn/${m.id}`} className="label text-muted hover:text-ink">← {m.title}</Link>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="label !text-[0.65rem] text-muted">Lesson {idx + 1} of {m.lessons.length} · {minutes} min read</span>
          {comps.map((c) => (
            <span key={c.code} title={`${c.subject}: ${c.text}`}><Badge tone="muted">NMC {c.code}</Badge></span>
          ))}
        </div>
      </>
    );
  };

  if (!open || ref.status !== 'written') {
    return (
      <Container narrow className="py-10 sm:py-14">
        {header(ref.minutes, ref.competencies)}
        <h1 className="mt-4 text-4xl">{ref.title}</h1>
        <p className="mt-2 text-xl text-ink-soft">{ref.subtitle}</p>
        <div className="mt-10 border border-rule bg-cream-raised p-6">
          {!open ? (
            <>
              <p className="label flex items-center gap-2 text-ink"><Lock className="size-4" aria-hidden />Premium lesson</p>
              <p className="mt-2 text-ink-soft">This lesson unlocks with the Founding Member plan.</p>
              <ButtonLink href="/#offer" variant="gold" className="mt-5">View offer</ButtonLink>
            </>
          ) : (
            <p className="text-ink-soft">This lesson is being written.</p>
          )}
        </div>
        {nav}
      </Container>
    );
  }

  const lesson = await compileLesson(m.id, ref.slug);
  if (!lesson) notFound();
  const quiz = ref.quiz ? loadQuizzes().find((q) => q.id === ref.quiz) : undefined;

  return (
    <Container narrow className="py-10 sm:py-14">
      {header(lesson.meta.minutes, lesson.meta.competencies)}
      <h1 className="mt-4 text-4xl sm:text-5xl">{lesson.meta.title}</h1>
      <div className="mt-6 border-y border-ink py-5">
        <Kicker>The case</Kicker>
        <p className="mt-2 font-display text-[1.35rem] italic leading-snug">{lesson.meta.hook}</p>
      </div>
      <article className="prose-mw mt-8">{lesson.content}</article>
      {!free && <p className="label mt-6 border border-dashed border-gold px-3 py-2 !text-[0.6rem] text-gold-ink">Premium lesson · open to you for checking before launch</p>}
      {quiz && <Quiz questions={quiz.questions} progressKey={`${m.id}/${ref.slug}`} />}
      <TakeawaysCard items={lesson.meta.takeaways} title={lesson.meta.title} kicker={`${m.title} · Lesson ${idx + 1}`} slug={ref.slug} />
      <LessonComplete moduleId={m.id} slug={ref.slug} title={lesson.meta.title} nextHref={next ? `/learn/${m.id}/${next.slug}` : undefined} nextTitle={next?.title} />
      <Ruler />
      {nav}
    </Container>
  );
}

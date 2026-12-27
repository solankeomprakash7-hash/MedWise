import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TakeawaysCard } from '@/components/lesson/Callouts';
import { LessonComplete } from '@/components/learn/ProgressBits';
import { Quiz } from '@/components/learn/Quiz';
import { Container, Kicker, Ruler } from '@/components/ui';
import { loadModule, loadModules, loadQuizzes, loadSettings } from '@/lib/content';
import { compileLesson, lessonLinks } from '@/lib/lesson';
import { RelatedLinks } from '@/components/RelatedLinks';
import { AUTHOR, JsonLd, ORGANIZATION, absUrl, breadcrumbs, clip } from '@/lib/seo';
import { lessonPublic } from '@/lib/publicPages';
import { lessonOpen } from '@/lib/access';
import { getViewer } from '@/lib/server/viewer';
import { Paywall } from '@/components/account/Paywall';
import { FREE_MODULES } from '@/lib/access';

type Props = { params: Promise<{ module: string; lesson: string }> };

export const generateStaticParams = () =>
  loadModules().flatMap((m) => m.lessons.map((l) => ({ module: m.id, lesson: l.slug })));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const m = loadModule(p.module);
  const i = m?.lessons.findIndex((x) => x.slug === p.lesson) ?? -1;
  const l = m?.lessons[i];
  // Locked lessons show search engines only a title and a payment card, so they stay out of Google; the free ones go in.
  return l ? { title: `${l.title} · ${m!.title}`, description: clip(`${l.subtitle}. An antibiotic lesson for medical students and doctors, from the module “${m!.title}”.`), ...(lessonPublic(m!, i) ? {} : { robots: { index: false, follow: true } }) } : {};
}

export default async function LessonPage({ params }: Props) {
  const p = await params;
  const m = loadModule(p.module);
  const idx = m?.lessons.findIndex((l) => l.slug === p.lesson) ?? -1;
  if (!m || idx < 0) notFound();
  const ref = m.lessons[idx];
  const settings = loadSettings();
  const viewer = await getViewer();
  const free = idx < settings.freeLessonsPerModule || FREE_MODULES.includes(m.id);
  const open = lessonOpen(idx, settings, viewer, m.id);
  const prev = m.lessons[idx - 1];
  const next = m.lessons[idx + 1];

  const nav = (
    <nav aria-label="Lessons" className="mt-10 flex justify-between gap-4 border-t border-rule pt-6">
      {prev ? <Link href={`/learn/${m.id}/${prev.slug}`} className="label inline-flex min-h-11 items-center gap-1.5 text-muted hover:text-ink">← {prev.title}</Link> : <span />}
      {next ? <Link href={`/learn/${m.id}/${next.slug}`} className="label text-right text-muted hover:text-ink">{next.title} →</Link> : <span />}
    </nav>
  );

  const header = (minutes: number) => {
    return (
      <>
        <i hidden data-crumb={`/learn/${m.id}`}>{m.title}</i>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="label !text-[0.75rem] text-muted">Lesson {idx + 1} of {m.lessons.length} · {minutes} min read</span>
        </div>
      </>
    );
  };

  if (!open || ref.status !== 'written') {
    return (
      <Container narrow className="py-10 sm:py-14">
        {header(ref.minutes)}
        <h1 className="mt-4 text-4xl">{ref.title}</h1>
        <p className="mt-2 text-xl text-ink-soft">{ref.subtitle}</p>
        {!open ? (
          <Paywall title="Premium lesson" body={`Module 0 and the first lesson of every module are free. This one, and every other lesson, case and quiz, unlocks with the Founding Member plan.`} signedIn={!!viewer} />
        ) : (
          <div className="mt-10 rounded-[12px] border border-rule bg-cream-raised p-6"><p className="text-ink-soft">This lesson is being written.</p></div>
        )}
        {nav}
      </Container>
    );
  }

  const lesson = await compileLesson(m.id, ref.slug);
  if (!lesson) notFound();
  const quiz = ref.quiz ? loadQuizzes().find((q) => q.id === ref.quiz) : undefined;

  return (
    <Container narrow className="py-10 sm:py-14">
      <JsonLd graph={[
        { '@type': 'Article', headline: lesson.meta.title, description: ref.subtitle, mainEntityOfPage: absUrl(`/learn/${m.id}/${ref.slug}`), image: absUrl(`/learn/${m.id}/${ref.slug}/opengraph-image`), inLanguage: 'en-IN', isAccessibleForFree: free, author: AUTHOR, publisher: ORGANIZATION },
        breadcrumbs([['Learn', '/learn'], [m.title, `/learn/${m.id}`], [lesson.meta.title, `/learn/${m.id}/${ref.slug}`]]),
      ]} />
      {header(lesson.meta.minutes)}
      <h1 className="mt-4 text-4xl sm:text-5xl">{lesson.meta.title}</h1>
      <div className="mt-6 border-y border-ink py-5">
        <Kicker>The case</Kicker>
        <p className="mt-2 font-display text-[1.375rem] font-medium leading-snug">{lesson.meta.hook}</p>
      </div>
      <article className="prose-mw mt-8">{lesson.content}</article>
      {false && <p className="label mt-6 border border-dashed border-gold px-3 py-2 !text-[0.75rem] text-gold-ink">Premium lesson · open to you for checking before launch</p>}
      {quiz && <div id="quiz" className="scroll-mt-24"><Quiz questions={quiz.questions} progressKey={`${m.id}/${ref.slug}`} /></div>}
      <TakeawaysCard items={lesson.meta.takeaways} title={lesson.meta.title} kicker={`${m.title} · Lesson ${idx + 1}`} slug={ref.slug} />
      <LessonComplete moduleId={m.id} slug={ref.slug} title={lesson.meta.title} nextHref={next ? `/learn/${m.id}/${next.slug}` : undefined} nextTitle={next?.title} />
      <RelatedLinks title="Look up what this lesson mentions" links={lessonLinks(m.id, ref.slug)} />
      <Ruler />
      {nav}
    </Container>
  );
}

import { FREE_MODULES } from '@/lib/access';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Lock } from 'lucide-react';
import { ModuleIcon } from '@/components/ModuleIcon';
import { LessonTick, ModuleBar, ModuleStart } from '@/components/learn/ProgressBits';
import { Badge, Container, Kicker, LevelBadge, Ruler, cx } from '@/components/ui';
import { loadModule, loadModules, loadQuizzes, loadSettings } from '@/lib/content';
import { isLessonFree, moduleMinutes } from '@/lib/stats';
import { lessonOpen } from '@/lib/access';
import { getViewer } from '@/lib/server/viewer';

import { JsonLd, ORGANIZATION, absUrl, breadcrumbs, clip } from '@/lib/seo';

type Props = { params: Promise<{ module: string }> };

export const generateStaticParams = () => loadModules().map((m) => ({ module: m.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = loadModule((await params).module);
  return m ? { title: `${m.title}: antibiotic lessons`, description: clip(m.summary) } : {};
}

export default async function ModulePage({ params }: Props) {
  const m = loadModule((await params).module);
  if (!m) notFound();
  const settings = loadSettings();
  const { freeLessonsPerModule } = settings;
  const viewer = await getViewer();
  const canOpen = (i: number) => lessonOpen(i, settings, viewer, m.id);
  const quizCounts = new Map(loadQuizzes().map((q) => [q.id, q.questions.length]));
  const firstOpen = m.lessons.find((l, i) => l.status === 'written' && canOpen(i));

  return (
    <>
      <JsonLd graph={[
        { '@type': 'Course', name: m.title, description: m.summary, url: absUrl(`/learn/${m.id}`), inLanguage: 'en-IN', provider: ORGANIZATION },
        breadcrumbs([['Learn', '/learn'], [m.title, `/learn/${m.id}`]]),
      ]} />
      <section className="border-b border-rule bg-paper/50">
        <Container className="py-10 sm:py-14">
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <ModuleIcon name={m.icon} className="size-7 text-red" />
            <LevelBadge level={m.level} />
            <span className="label !text-[0.75rem] text-muted">Module {m.number} · {m.lessons.length} lessons · {moduleMinutes(m)} min</span>
          </div>
          <h1 className="mt-4 text-4xl sm:text-5xl">{m.title}</h1>
          <p className="mt-3 font-display text-xl font-medium text-red">{m.promise}</p>
          <p className="mt-4 max-w-2xl text-ink-soft">{m.intro}</p>
          <div className="mt-7 max-w-md">
            <ModuleStart
              moduleId={m.id}
              lessons={m.lessons.map((l, i) => ({ slug: l.slug, title: l.title, open: l.status === 'written' && canOpen(i) }))}
              fallbackHref={firstOpen ? `/learn/${m.id}/${firstOpen.slug}` : undefined}
            />
            <div className="mt-5"><ModuleBar moduleId={m.id} slugs={m.lessons.map((l) => l.slug)} showLabel /></div>
          </div>
        </Container>
      </section>

      <Container className="grid gap-12 py-12 lg:grid-cols-[1fr_1.6fr]">
        <section aria-labelledby="objectives" className="reveal">
          <Kicker>You will be able to</Kicker>
          <h2 id="objectives" className="sr-only">Learning objectives</h2>
          <ol className="mt-4 space-y-3">
            {m.objectives.map((o, i) => (
              <li key={o} className="flex gap-3">
                <span className="font-mono text-sm text-red tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <span>{o}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="lessons" className="reveal">
          <Kicker>Lessons</Kicker>
          <h2 id="lessons" className="sr-only">Lessons</h2>
          <Ruler className="mt-4" />
          <ol className="mt-2">
            {m.lessons.map((l, i) => {
              const free = isLessonFree(i, freeLessonsPerModule) || FREE_MODULES.includes(m.id);
              const open = canOpen(i) && l.status === 'written';
              const quizN = l.quiz ? quizCounts.get(l.quiz) : undefined;
              const body = (
                <div className={cx('flex items-center gap-4 border-b border-rule py-4', !open && !free && 'bg-paper/40')}>
                  <span className="w-7 font-mono text-sm text-muted tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg leading-snug">{l.title}</p>
                    <p className="text-[1rem] text-ink-soft">{l.subtitle}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      {settings.previewAllLessons ? null : free ? <Badge tone="gold">Free</Badge> : viewer?.pro ? null : <Badge tone="muted"><Lock className="size-3" aria-hidden />Premium</Badge>}
                      <span className="label !text-[0.75rem] text-muted">{l.minutes} min{quizN ? ` · ${quizN}-question quiz` : ''}</span>
                      {l.status === 'planned' && <span className="label !text-[0.75rem] text-muted">· In writing</span>}
                      <LessonTick moduleId={m.id} slug={l.slug} />
                    </div>
                  </div>
                  {open ? <ArrowRight className="size-5 shrink-0 text-red" aria-hidden /> : !free ? <Lock className="size-4 shrink-0 text-muted" aria-label="Locked" /> : null}
                </div>
              );
              return <li key={l.slug}>{open ? <Link href={`/learn/${m.id}/${l.slug}`} className="block hover:bg-cream-raised">{body}</Link> : body}</li>;
            })}
          </ol>
        </section>
      </Container>
    </>
  );
}

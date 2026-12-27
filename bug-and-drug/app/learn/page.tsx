import type { Metadata } from 'next';
import Link from 'next/link';
import { LearnTabs } from '@/components/learn/LearnTabs';
import { FREE_MODULES } from '@/lib/access';
import { ModuleCatalogue } from '@/components/ModuleCatalogue';
import { PathCarousel } from '@/components/learn/Paths';
import { ContinueCard } from '@/components/learn/ProgressBits';
import { Container, Kicker, StatTile } from '@/components/ui';
import { loadModules, loadSettings, loadTools } from '@/lib/content';
import { catalogueStats, moduleMinutes } from '@/lib/stats';

export const metadata: Metadata = { title: 'Learn antibiotics: free lessons for medical students', description: 'Short antibiotic lessons with quizzes: Gram stain, how antibiotics work, resistance, empirical therapy, renal dosing and stewardship on Indian wards.' };

export default function LearnPage() {
  const settings = loadSettings();
  const modules = loadModules();
  const stats = catalogueStats(modules, loadTools().length);
  const cards = modules.map((m) => ({
    id: m.id, number: m.number, title: m.title, summary: m.summary, level: m.level, icon: m.icon,
    lessons: m.lessons.length, minutes: moduleMinutes(m), free: settings.previewAllLessons ? 0 : FREE_MODULES.includes(m.id) ? m.lessons.length : Math.min(settings.freeLessonsPerModule, m.lessons.length), slugs: m.lessons.map((l) => l.slug),
  }));
  return (
    <Container className="py-8 sm:py-14">
      <LearnTabs on="lessons" />
      <h1 className="mt-6 text-4xl sm:text-5xl">Antibiotics, one module at a time</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">Short lessons with a clinical hook, an interactive piece and a quiz. Start anywhere: every module opens with free lessons.</p>

      <ContinueCard titles={Object.fromEntries(modules.map((m) => [m.id, m.title]))} />

      {!settings.previewAllLessons && <div className="mt-10 border border-gold bg-gold-wash/50 px-5 py-4">
        <p className="text-[1.0625rem]">
          Start with <strong>all of Module 0 and the first {settings.freeLessonsPerModule === 1 ? 'lesson' : `${settings.freeLessonsPerModule} lessons`} of every module, free</strong> · Get every lesson with the{' '}
          <Link href="/pricing" className="font-semibold text-gold-ink underline underline-offset-4">{settings.offer.name} offer</Link>
        </p>
      </div>}

      <div className="mt-10">
        <ModuleCatalogue cards={cards} />
      </div>

      <section className="mt-16">
        <Kicker>Learning paths</Kicker>
        <h2 className="mt-3 text-3xl sm:text-4xl">Not sure where to start?</h2>
        <p className="mt-2 max-w-2xl text-ink-soft">Pick the path for your stage: the right modules, in the right order.</p>
        <PathCarousel />
      </section>

      <div className="mt-16 grid grid-cols-2 gap-6 sm:grid-cols-4">
        <StatTile value={stats.modules} label="Modules" />
        <StatTile value={stats.lessons} label="Lessons" />
        <StatTile value={stats.hours} label="Hours" />
        <StatTile value={stats.tools} label="Interactive tools" />
      </div>

    </Container>
  );
}

import type { Metadata } from 'next';
import { ModuleCatalogue } from '@/components/ModuleCatalogue';
import { ContinueCard } from '@/components/learn/ProgressBits';
import { Container, Kicker, StatTile } from '@/components/ui';
import { loadModules, loadSettings, loadTools } from '@/lib/content';
import { catalogueStats, moduleMinutes } from '@/lib/stats';

export const metadata: Metadata = { title: 'Learn' };

export default function LearnPage() {
  const settings = loadSettings();
  const modules = loadModules();
  const stats = catalogueStats(modules, loadTools().length);
  const cards = modules.map((m) => ({
    id: m.id, number: m.number, title: m.title, summary: m.summary, level: m.level, icon: m.icon,
    lessons: m.lessons.length, minutes: moduleMinutes(m), free: Math.min(settings.freeLessonsPerModule, m.lessons.length), slugs: m.lessons.map((l) => l.slug),
  }));
  return (
    <Container className="py-10 sm:py-14">
      <Kicker>Learn</Kicker>
      <h1 className="mt-3 text-4xl sm:text-5xl">Antibiotics, one module at a time</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">Short lessons with a clinical hook, an interactive piece and a quiz. Start anywhere: every module opens with free lessons.</p>

      <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
        <StatTile value={stats.modules} label="Modules" />
        <StatTile value={stats.lessons} label="Lessons" />
        <StatTile value={stats.hours} label="Hours" />
        <StatTile value={stats.tools} label="Interactive tools" />
      </div>

      <ContinueCard titles={Object.fromEntries(modules.map((m) => [m.id, m.title]))} />

      <div className="mt-10 border border-gold bg-gold-wash/50 px-5 py-4">
        <p className="text-[1.05rem]">
          Start with <strong>{settings.freeLessonsPerModule} free lessons in every module</strong> · Unlock everything with the{' '}
          <a href="/#offer" className="font-semibold text-gold-ink underline underline-offset-4">{settings.offer.name} offer</a>
        </p>
      </div>

      <div className="mt-10">
        <ModuleCatalogue cards={cards} />
      </div>
    </Container>
  );
}

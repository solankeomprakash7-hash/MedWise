import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { loadModules, loadPaths } from '@/lib/content';
import { moduleMinutes } from '@/lib/stats';
import { OptionCarousel } from '@/components/OptionCarousel';

export function pathStats(moduleIds: string[]) {
  const mods = loadModules().filter((m) => moduleIds.includes(m.id));
  const minutes = mods.reduce((n, m) => n + moduleMinutes(m), 0);
  return { modules: mods.length, hours: Math.max(1, Math.round(minutes / 60)) };
}

export function PathGrid() {
  return (
    <ul className="mt-10 grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
      {loadPaths().map((p) => {
        const st = pathStats(p.modules);
        return (
          <li key={p.id} className="bg-cream">
            <Link href={`/learn/paths/${p.id}`} className="group flex h-full flex-col p-6 hover:bg-cream-raised">
              <p className="label !text-[0.75rem] text-red">{p.mode === 'revision' ? 'Quizzes and flashcards' : `${st.modules} modules · about ${st.hours} h`}</p>
              <h2 className="mt-2 text-2xl group-hover:text-red">{p.title}</h2>
              <p className="mt-1 text-[1rem] text-muted">{p.audience}</p>
              <p className="mt-3 flex-1 text-ink-soft">{p.summary}</p>
              <ArrowRight className="mt-4 size-5 text-red transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** The same paths as a swipeable carousel: one choice in front at a time. */
export function PathCarousel() {
  return (
    <OptionCarousel
      label="Learning paths"
      options={loadPaths().map((p) => {
        const st = pathStats(p.modules);
        return { id: p.id, href: `/learn/paths/${p.id}`, kicker: p.mode === 'revision' ? 'Quizzes and flashcards' : `${st.modules} modules · about ${st.hours} h`, title: p.title, sub: p.audience, summary: p.summary, cta: 'Start this path' };
      })}
    />
  );
}

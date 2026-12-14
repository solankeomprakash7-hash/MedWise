'use client';
import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Level } from '@/lib/schema';
import { ModuleIcon } from './ModuleIcon';
import { ModuleBar } from './learn/ProgressBits';
import { Badge, LevelBadge, cx } from './ui';

export type CatalogueCard = { id: string; number: number; title: string; summary: string; level: Level; icon: string; lessons: number; minutes: number; free: number; slugs: string[] };
const FILTERS = ['All', 'Foundation', 'Core', 'Advanced'] as const;

export function ModuleCatalogue({ cards }: { cards: CatalogueCard[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const reduce = useReducedMotion();
  const shown = cards.filter((c) => filter === 'All' || c.level === filter);
  return (
    <div>
      <div role="group" aria-label="Filter by level" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={cx(
              'label min-h-11 rounded-[8px] border px-4 transition-colors',
              filter === f ? 'border-ink bg-ink text-cream' : 'border-rule-strong text-ink-soft hover:border-ink',
            )}
          >
            {f}
          </button>
        ))}
      </div>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((c) => (
            <motion.li
              key={c.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link href={`/learn/${c.id}`} className="lift group flex h-full flex-col rounded-[12px] border border-rule bg-cream-raised p-5 transition-colors hover:border-ink">
                <div className="flex items-start justify-between">
                  <ModuleIcon name={c.icon} className="size-7 text-red" />
                  <span className="label !text-[0.75rem] text-muted">Module {c.number}</span>
                </div>
                <h2 className="mt-4 text-[1.375rem]">{c.title}</h2>
                <p className="mt-2 line-clamp-2 text-[1.0625rem] text-ink-soft">{c.summary}</p>
                <div className="mt-auto pt-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <LevelBadge level={c.level} />
                    {c.free > 0 && <Badge tone="gold">{c.free} free</Badge>}
                    <span className="label !text-[0.75rem] text-muted">{c.lessons} lessons · {c.minutes} min</span>
                  </div>
                  <div className="mt-4"><ModuleBar moduleId={c.id} slugs={c.slugs} /></div>
                  <span className="label mt-3 inline-flex items-center gap-1 !text-[0.75rem] text-ink group-hover:text-red">
                    Open module <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

'use client';
import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { Level } from '@/lib/schema';
import { ModuleIcon } from './ModuleIcon';
import { Badge, LevelBadge, cx } from './ui';

export type CatalogueCard = { id: string; number: number; title: string; summary: string; level: Level; icon: string; lessons: number; minutes: number; free: number };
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
              'label min-h-11 rounded-[3px] border px-4 transition-colors',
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
              <Link href={`/learn/${c.id}`} className="group flex h-full flex-col border border-rule bg-cream-raised p-5 transition-colors hover:border-ink">
                <div className="flex items-start justify-between">
                  <ModuleIcon name={c.icon} className="size-7 text-red" />
                  <span className="label !text-[0.62rem] text-muted">Module {c.number}</span>
                </div>
                <h3 className="mt-4 text-[1.4rem]">{c.title}</h3>
                <p className="mt-2 line-clamp-2 text-[1.02rem] text-ink-soft">{c.summary}</p>
                <div className="mt-auto pt-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <LevelBadge level={c.level} />
                    <Badge tone="gold">{c.free} free</Badge>
                    <span className="label !text-[0.62rem] text-muted">{c.lessons} lessons · {c.minutes} min</span>
                  </div>
                  {/* Progress bar: fills for signed-in learners from Phase 8 */}
                  <div className="mt-4 h-[3px] w-full bg-rule" aria-hidden><div className="h-full w-0 bg-red" /></div>
                  <span className="label mt-3 inline-flex items-center gap-1 !text-[0.65rem] text-ink group-hover:text-red">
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

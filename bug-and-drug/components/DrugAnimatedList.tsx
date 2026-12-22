'use client';
/* A list of drugs built on React Bits' AnimatedList. Rows pop in as they appear, a ring follows the row
   under your finger or cursor, and the arrow keys plus Enter work once the list is focused.
   Each row is a real link, so it opens the drug page with a tap, a middle-click or Enter. */
import { useRef } from 'react';
import Link from 'next/link';
import { HugeiconsIcon } from '@hugeicons/react';
import { InjectionIcon, Medicine01Icon } from '@hugeicons/core-free-icons';
import AnimatedList from '@/components/reactbits/AnimatedList';
import { AWARE_TONE } from '@/components/reference';

/** href defaults to the drug page; badge replaces the AWaRe tag (TB entries show their short code, e.g. Bdq). */
export type DrugListItem = { id: string; name: string; sub?: string; aware: string; routes: string[]; href?: string; badge?: string };

export function DrugAnimatedList({ items, maxHeight = 'none', label }: { items: DrugListItem[]; maxHeight?: number | string; label?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const fromLink = useRef(false);

  return (
    <div ref={root} aria-label={label}>
      <AnimatedList
        items={items.map((d) => ({ ...d, title: d.name }))}
        theme="light"
        accentColor="#b0202e"
        width="100%"
        maxHeight={maxHeight}
        radius={12}
        gap={6}
        stagger={0.04}
        animateOnce
        showGradients={maxHeight !== 'none'}
        onItemSelect={(_, i) => {
          // A tap on the link already navigates; Enter on a selected row clicks the link for you.
          if (fromLink.current) { fromLink.current = false; return; }
          // Let the keypress finish first, then open the page (navigating mid-keypress upset the scroll animations).
          const link = root.current?.querySelectorAll<HTMLAnchorElement>('a[data-drug-link]')[i];
          (document.activeElement as HTMLElement | null)?.blur();
          requestAnimationFrame(() => link?.click());
        }}
        renderItem={(d) => {
          const iv = d.routes.some((r) => /IV|IM/i.test(r)) && !d.routes.some((r) => /oral/i.test(r));
          return (
            <Link
              href={d.href ?? `/reference/drugs/${d.id}`}
              data-drug-link
              tabIndex={-1}
              onClick={() => { fromLink.current = true; }}
              className="flex w-full min-w-0 items-center gap-3"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-[9px] bg-paper text-ink-soft" aria-hidden>
                <HugeiconsIcon icon={iv ? InjectionIcon : Medicine01Icon} size={18} strokeWidth={1.8} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-display text-[1.0625rem] font-bold leading-tight tracking-[-0.01em] text-ink [overflow-wrap:anywhere]">{d.name}</span>
                {d.sub && <span className="truncate max-sm:hidden font-serif text-[0.875rem] leading-snug text-muted">{d.sub}</span>}
              </span>
              {d.badge
                ? <span className="label inline-flex h-6 shrink-0 items-center rounded-[4px] border border-ink/25 bg-cream-raised px-1.5 !text-[0.6875rem] text-ink">{d.badge}</span>
                : <span title={`WHO AWaRe: ${d.aware}`} className={`label inline-flex h-6 shrink-0 items-center rounded-[4px] border px-1.5 !text-[0.6875rem] ${AWARE_TONE[d.aware] ?? ''}`}>{d.aware === 'Not classified' ? '—' : d.aware}</span>}
            </Link>
          );
        }}
      />
    </div>
  );
}

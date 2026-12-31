import Link from 'next/link';
import type { ReactNode } from 'react';
import { RATING_META, type DisplayRating } from '@/lib/ratings';
import { RatingSwatch } from './Legend';
import { Container, cx } from './ui';
import { ArrowLeftRight, ChevronDown, ChevronRight, Grid3x3, Microscope, Pill, TriangleAlert, Wind } from 'lucide-react';

/** Find something, or check something: the six tools of Look up, all visible at once. */
const TABS = [
  { href: '/reference', label: 'Chart', icon: Grid3x3 },
  { href: '/reference/drugs', label: 'Drugs', icon: Pill },
  { href: '/reference/organisms', label: 'Bugs', icon: Microscope },
  { href: '/reference/compare', label: 'Compare', icon: ArrowLeftRight },
  { href: '/reference/interactions', label: 'Interactions', icon: TriangleAlert },
  { href: '/reference/tb', label: 'TB', icon: Wind },
];

/** The six tools, on the same dark strip as Ward's tabs. */
export function LookupTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Look up sections" className="border-b border-bench-rule bg-bench px-3 py-2.5 text-bench-ink">
      <ul className="mx-auto grid max-w-3xl grid-cols-3 gap-1.5 md:grid-cols-6">
        {TABS.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} aria-current={active === href ? 'page' : undefined}
              className={cx('flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-[0.875rem] font-semibold transition-colors', active === href ? 'bg-agar text-ink' : 'bg-bench-raised text-bench-ink hover:text-agar')}>
              <Icon className="size-4 shrink-0" aria-hidden />{label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The screen shared by the Look up tools: the tabs, then a light page with a title, one line and the tool. */
export function LookupScreen({ active, title, intro, children }: { active: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <>
      <LookupTabs active={active} />
      <Container className="pb-16 pt-5 sm:pt-8">
        <h1 className="font-title text-[2rem] font-extrabold leading-[1.05] tracking-[-0.015em] sm:text-[3rem]">{title}</h1>
        {intro && <p className="mt-1.5 max-w-2xl text-[1rem] leading-snug text-ink-soft">{intro}</p>}
        <div className="mt-4">{children}</div>
      </Container>
    </>
  );
}

export type FoldGroup = { id: string; name: string; names: string[]; /** <li> rows, or any list */ rows: ReactNode; plain?: boolean };
/** A long list as one tidy block: each group is a row naming its first few entries, and opens to all of them. */
export function FoldList({ groups, openFirst }: { groups: FoldGroup[]; openFirst?: boolean }) {
  return (
    <div className="divide-y divide-rule overflow-hidden rounded-[18px] border border-rule-strong bg-cream-raised">
      {groups.map((g, i) => (
        <details key={g.id} id={g.id} open={openFirst && i === 0} className="group scroll-mt-24">
          <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 transition-colors hover:bg-paper/60 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 flex-1">
              <span className="block font-title text-[1.1875rem] font-bold leading-snug">{g.name}</span>
              <span className="block truncate text-[0.875rem] text-muted group-open:hidden">{g.names.slice(0, 4).join(', ')}</span>
            </span>
            <span className="text-[0.9375rem] text-muted">{g.names.length}</span>
            <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          {g.plain ? <ul className="fold-rows grid gap-2 px-3 pb-4 sm:grid-cols-2 lg:grid-cols-3">{g.rows}</ul> : <div className="px-2 pb-3">{g.rows}</div>}
        </details>
      ))}
    </div>
  );
}

export const AWARE_TONE: Record<string, string> = {
  Access: 'border-green text-green',
  Watch: 'border-gold bg-gold-wash text-gold-ink',
  Reserve: 'border-red bg-red text-cream-raised',
  'Not classified': 'border-rule-strong text-muted',
};
export function AwareBadge({ group, note }: { group: string; note?: string }) {
  return (
    <span title={note} className={cx('label inline-flex h-6 items-center gap-1 rounded-[4px] border px-2 !text-[0.75rem] whitespace-nowrap', AWARE_TONE[group])}>
      AWaRe {group}{note && <span aria-label="see note">*</span>}
    </span>
  );
}

// Review status is hidden from the site for now (demo); the data still records it.
export function DraftBadge(_: { reviewed: boolean }) {
  return null;
}

export function Section({ title, children, className, id }: { title: string; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} data-gs-section className={cx('reveal mt-10 scroll-mt-24', className)}>
      <h2 className="label !text-[0.75rem] text-red">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function Bullets({ items, empty = 'None of note.' }: { items: string[]; empty?: string }) {
  if (!items.length) return <p className="text-muted">{empty}</p>;
  return (
    <ul className="space-y-2">
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-[1.0625rem] leading-snug">
          <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 bg-red" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export function RatingChip({ href, rating, label, title }: { href: string; rating: DisplayRating; label: string; title?: string }) {
  return (
    <Link href={href} title={title ?? RATING_META[rating].label} className="inline-flex min-h-9 items-center gap-1.5 overflow-hidden rounded-[8px] border border-rule bg-cream-raised pr-2.5 text-[1rem] italic hover:border-ink">
      <RatingSwatch rating={rating} className="!size-9 !rounded-none" />
      <span className="truncate">{label}</span>
    </Link>
  );
}

export function SourceList({ sources }: { sources: { id: string; full: string; url?: string }[] }) {
  return (
    <ol className="space-y-1.5 text-[1rem] leading-snug text-muted">
      {sources.map((s) => (
        <li key={s.id}>{s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">{s.full}</a> : s.full}</li>
      ))}
    </ol>
  );
}

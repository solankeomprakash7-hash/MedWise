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

/** The dark app screen shared by every Look up tool: the six tabs, a title, one line, then the tool. */
export function LookupScreen({ active, title, intro, children }: { active: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="appdark">
      <nav aria-label="Look up sections" className="border-b border-rule bg-cream px-3 py-2.5">
        <ul className="mx-auto grid max-w-3xl grid-cols-3 gap-1.5 md:grid-cols-6">
          {TABS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={active === href ? 'page' : undefined}
                className={cx('press flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-[0.875rem] font-semibold', active === href ? 'bg-marker text-cream' : 'bg-cream-raised text-ink-soft hover:text-ink')}>
                <Icon className="size-4 shrink-0" aria-hidden />{label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Container className="pb-16 pt-5 sm:pt-8">
        <h1 className="font-title text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.015em] sm:text-[2.75rem]">{title}</h1>
        {intro && <p className="mt-1.5 max-w-2xl text-[1rem] leading-snug text-ink-soft">{intro}</p>}
        <div className="mt-4">{children}</div>
      </Container>
    </div>
  );
}

export type FoldGroup = { id: string; name: string; items: { href: string; name: string; sub?: string; aware?: string; italic?: boolean }[] };
/** A long list as one tidy block: each group is a row naming its first few entries, and opens to all of them. */
export function FoldList({ groups }: { groups: FoldGroup[] }) {
  return (
    <div className="divide-y divide-rule overflow-hidden rounded-[18px] bg-cream-raised">
      {groups.map((g) => (
        <details key={g.id} id={g.id} className="group scroll-mt-24">
          <summary className="press flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 flex-1">
              <span className="block text-[1.0625rem] font-bold leading-snug">{g.name}</span>
              <span className="block truncate text-[0.875rem] text-muted group-open:hidden">{g.items.slice(0, 4).map((x) => x.name).join(', ')}</span>
            </span>
            <span className="text-[0.9375rem] text-muted">{g.items.length}</span>
            <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <ul className="grid gap-2 px-3 pb-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((x) => (
              <li key={x.href}>
                <Link href={x.href} className="press flex h-full min-h-14 items-center gap-3 rounded-[14px] bg-paper px-3.5 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className={cx('block font-semibold leading-snug [overflow-wrap:anywhere]', x.italic && 'italic')}>{x.name}</span>
                    {x.sub && <span className="mt-0.5 line-clamp-2 text-[0.875rem] leading-snug text-ink-soft">{x.sub}</span>}
                  </span>
                  {x.aware && x.aware !== 'Not classified' && <span title={`WHO AWaRe: ${x.aware}`} className={cx('shrink-0 rounded-full px-2 py-0.5 text-[0.75rem] font-semibold', AWARE_PILL[x.aware])}>{x.aware}</span>}
                  <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
const AWARE_PILL: Record<string, string> = { Access: 'bg-green-wash text-green', Watch: 'bg-gold-wash text-gold-ink', Reserve: 'bg-red-wash text-red-deep' };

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

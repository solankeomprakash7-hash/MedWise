import Link from 'next/link';
import type { ReactNode } from 'react';
import { RATING_META, type DisplayRating } from '@/lib/ratings';
import { RatingSwatch } from './Legend';
import { cx } from './ui';

const TABS = [
  { href: '/reference', label: 'Spectrum Matrix' },
  { href: '/reference/drugs', label: 'Drugs' },
  { href: '/reference/organisms', label: 'Organisms' },
  { href: '/reference/tb', label: 'TB drugs' },
  { href: '/reference/surgical-prophylaxis', label: 'Surgery' },
  { href: '/reference/paediatrics', label: 'Paediatrics' },
  { href: '/reference/interactions', label: 'Interactions' },
];

export function ReferenceTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Reference sections" className="border-b border-rule">
      <ul className="flex gap-6 overflow-x-auto whitespace-nowrap [scrollbar-width:none]">
        {TABS.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              aria-current={active === t.href ? 'page' : undefined}
              className={cx('label -mb-px inline-flex min-h-11 items-center border-b-2 !text-[0.75rem]', active === t.href ? 'border-red text-ink' : 'border-transparent text-muted hover:text-ink')}
            >
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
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
      AWaRe {group}{note && <span aria-label="to be confirmed">*</span>}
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

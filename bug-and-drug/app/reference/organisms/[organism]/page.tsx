import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { RatingSwatch } from '@/components/Legend';
import { AwareBadge, Bullets, DraftBadge, Section, SourceList } from '@/components/reference';
import { Container, Kicker, Ruler, cx } from '@/components/ui';
import { loadOrganisms } from '@/lib/content';
import { RATING_META } from '@/lib/ratings';
import { getOrganismPage } from '@/lib/reference';

type Props = { params: Promise<{ organism: string }> };

export const generateStaticParams = () => loadOrganisms().map((o) => ({ organism: o.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getOrganismPage((await params).organism);
  return p ? { title: `${p.org.short}: which antibiotics cover it`, description: `${p.org.name}: Gram stain, habitat, infections, intrinsic resistance and the drugs of choice.` } : {};
}

const GRAM: Record<string, string> = { positive: 'Gram-positive', negative: 'Gram-negative', 'not applicable': 'Gram stain not useful' };

export default async function OrganismPage({ params }: Props) {
  const p = getOrganismPage((await params).organism);
  if (!p) notFound();
  const { org } = p;
  const first = p.ranked.filter((x) => x.shown === 'preferred');
  const reliable = p.ranked.filter((x) => x.shown === 'active');
  const conditional = p.ranked.filter((x) => x.shown !== 'preferred' && x.shown !== 'active');

  const DrugRow = ({ x }: { x: (typeof p.ranked)[number] }) => (
    <li>
      <Link href={`/reference/drugs/${x.id}`} className="group grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 py-3 hover:bg-paper/50 sm:grid-cols-[auto_14rem_1fr]">
        <RatingSwatch rating={x.shown} className="mt-0.5" />
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-[1.08rem] group-hover:text-red">{x.name}</span>
          <AwareBadge group={x.aware} />
        </span>
        <span className="col-start-2 text-[0.98rem] leading-snug text-ink-soft sm:col-start-3">
          {x.reason}
          {x.india && <span className="mt-1 block text-gold-ink"><span className="label mr-1 !text-[0.55rem]">India</span>{x.india}</span>}
        </span>
      </Link>
    </li>
  );

  return (
    <>
      <section className="border-b border-rule bg-paper/50">
        <Container className="py-8 sm:py-12">
          <nav aria-label="Breadcrumb" className="label !text-[0.6rem] text-muted">
            <Link href="/reference" className="hover:text-ink">Reference</Link> /{' '}
            <Link href="/reference/organisms" className="hover:text-ink">Organisms</Link> / <span className="text-ink-soft">{p.groupName}</span>
          </nav>
          <Kicker className="mt-5">{p.groupName}</Kicker>
          <h1 className="mt-2 text-4xl italic sm:text-6xl">{org.name}</h1>
          {org.short !== org.name && <p className="mt-2 font-display text-lg text-ink-soft">“{org.short}” in the matrix</p>}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className={cx('label inline-flex h-6 items-center border px-2 !text-[0.62rem]', org.gram === 'positive' ? 'border-gram-pos text-gram-pos' : org.gram === 'negative' ? 'border-gram-neg text-gram-neg' : 'border-rule-strong text-muted')}>
              {GRAM[org.gram] ?? org.gram}
            </span>
            <span className="label inline-flex h-6 items-center border border-ink px-2 !text-[0.62rem]">{org.shape}</span>
            <span className="label inline-flex h-6 items-center border border-ink px-2 !text-[0.62rem]">{org.oxygen}</span>
            <DraftBadge reviewed={org.reviewed} />
          </div>
          {p.related.length > 0 && (
            <p className="mt-4 flex flex-wrap items-center gap-2 text-[0.98rem] text-ink-soft">
              <span className="label !text-[0.6rem] text-muted">Related</span>
              {p.related.map((r) => <Link key={r.id} href={`/reference/organisms/${r.id}`} className="border-b border-rule-strong italic hover:border-red hover:text-red">{r.short}</Link>)}
            </p>
          )}
          <div className="mt-6">
            <Link href={`/reference?organism=${org.id}`} className="label inline-flex min-h-11 items-center gap-2 bg-ink px-4 !text-[0.65rem] text-cream hover:bg-red">
              Show in the matrix <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </Container>
      </section>

      <Container className="pb-16">
        {org.india_resistance && (
          <aside className="mt-8 border border-gold bg-gold-wash/50 px-5 py-4">
            <p className="label !text-[0.65rem] text-gold-ink">Resistance in India</p>
            <p className="mt-2 text-[1.08rem] leading-snug">{org.india_resistance}</p>
          </aside>
        )}

        <div className="grid gap-x-10 md:grid-cols-3">
          <Section title="Where it lives"><Bullets items={org.habitat} /></Section>
          <Section title="Infections it causes"><Bullets items={org.infections} /></Section>
          <Section title="Intrinsic resistance"><Bullets items={org.intrinsic_resistance} empty="No class-wide intrinsic resistance in the matrix." /></Section>
        </div>

        <Section title="Drugs of choice" id="drugs">
          {first.length > 0 ? (
            <ul className="divide-y divide-rule border-y-2 border-ink">{first.map((x) => <DrugRow key={x.id} x={x} />)}</ul>
          ) : (
            <p className="text-ink-soft">
              {p.showDrafts ? 'No single first-line drug: choose from the reliable options below, guided by susceptibility.' : 'Ratings for this organism are awaiting specialist review.'}
            </p>
          )}
        </Section>

        {reliable.length > 0 && (
          <Section title={`Also reliably active · Access first, then narrowest (${reliable.length})`}>
            <ul className="divide-y divide-rule border-y border-rule">{reliable.map((x) => <DrugRow key={x.id} x={x} />)}</ul>
          </Section>
        )}

        {conditional.length > 0 && (
          <Section title={`With conditions (${conditional.length})`}>
            <p className="mb-2 text-[0.95rem] text-muted">{RATING_META.urinary_only.label}, {RATING_META.combination_only.label.toLowerCase()}, or {RATING_META.variable.label.toLowerCase()}.</p>
            <ul className="divide-y divide-rule border-y border-rule">{conditional.map((x) => <DrugRow key={x.id} x={x} />)}</ul>
          </Section>
        )}

        {p.notActive.length > 0 && (
          <details className="mt-10">
            <summary className="label cursor-pointer !text-[0.7rem] text-red">Not active or not reliable ({p.notActive.length})</summary>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {p.notActive.map((d) => (
                <li key={d.id}><Link href={`/reference/drugs/${d.id}`} className="inline-flex min-h-9 items-center gap-1.5 border border-rule pr-2.5 text-[0.95rem] text-ink-soft hover:border-ink"><RatingSwatch rating="not_active" className="!size-9 rounded-none" />{d.name}</Link></li>
              ))}
            </ul>
          </details>
        )}
        {p.unreviewedCount > 0 && <p className="mt-6 text-[0.95rem] text-muted">{p.unreviewedCount} drug ratings for this organism are awaiting specialist review.</p>}

        <Ruler className="mt-14" />
        <Section title="Sources"><SourceList sources={p.sources} /></Section>
      </Container>
    </>
  );
}

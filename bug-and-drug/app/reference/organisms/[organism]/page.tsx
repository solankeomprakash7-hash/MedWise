import { lastReviewedLabel } from '@/lib/reviewed';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { RatingSwatch } from '@/components/Legend';
import { AwareBadge, DraftBadge, SourceList } from '@/components/reference';
import { Container } from '@/components/ui';
import { BentoGrid, DSec, Glow, Lines, tileSpans } from '@/components/drugPage';
import { DrugMotion } from '@/components/DrugMotion';
import { Gradient } from '@/components/Gradient';
import { StarButton } from '@/components/StarButton';
import { StainSlide } from '@/components/StainSlide';
import { loadDrugs, loadOrganisms } from '@/lib/content';
import { RATING_META } from '@/lib/ratings';
import { getOrganismPage } from '@/lib/reference';
import { SaveButton, TrackVisit } from '@/components/ShelfBits';
import { ProGate } from '@/components/ProGate';

import { RelatedLinks } from '@/components/RelatedLinks';
import { JsonLd, breadcrumbs, clip, medicalPage } from '@/lib/seo';

type Props = { params: Promise<{ organism: string }> };

export const generateStaticParams = () => loadOrganisms().map((o) => ({ organism: o.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getOrganismPage((await params).organism);
  return p ? { title: `${p.org.short}: antibiotic coverage and drugs of choice`, description: describe(p.org) } : {};
}

const describe = (o: { name: string; infections: string[]; drugs_of_choice: string[] }) =>
  clip(`Antibiotics for ${o.name}. ${o.drugs_of_choice.length ? `Drugs of choice: ${o.drugs_of_choice.join(', ')}. ` : ''}Causes: ${o.infections.join('; ')}. Gram stain, resistance in India and sources.`);

/** The lesson that explains this bug's resistance. */
const LESSON: Record<string, [string, string]> = {
  'esbl-e-coli': ['how-bugs-fight-back', 'How bacteria resist antibiotics: ESBL, AmpC and carbapenemases'],
  'esbl-k-pneumoniae': ['how-bugs-fight-back', 'How bacteria resist antibiotics: ESBL, AmpC and carbapenemases'],
  mrsa: ['how-bugs-fight-back', 'How bacteria resist antibiotics: MRSA, VRE and ESBL'],
};

const GRAM: Record<string, string> = { positive: 'Gram-positive', negative: 'Gram-negative', 'not applicable': 'Gram stain not useful' };

export default async function OrganismPage({ params }: Props) {
  const p = getOrganismPage((await params).organism);
  if (!p) notFound();
  const { org } = p;
  const byName = new Map(loadDrugs().map((d) => [d.name, d.id]));
  const rated = new Map(p.ranked.map((x) => [x.id, x]));
  const choice = org.drugs_of_choice.map((n) => ({ name: n, id: byName.get(n), x: rated.get(byName.get(n) ?? '') }));
  const inChoice = new Set(choice.map((c) => c.id));
  const reliable = p.ranked.filter((x) => (x.shown === 'preferred' || x.shown === 'active') && !inChoice.has(x.id));
  const conditional = p.ranked.filter((x) => x.shown !== 'preferred' && x.shown !== 'active' && !inChoice.has(x.id));
  const sp = tileSpans(([
    ['choice', 2, true],
    ['does', 1, true],
    ['lives', 1, true],
    ['india', 2, !!org.india_resistance],
    ['intrinsic', 2, true],
    ['reliable', 4, reliable.length > 0],
    ['conditional', 4, conditional.length > 0],
    ['not', 4, p.notActive.length > 0],
    ['sources', 4, true],
  ] as const).filter(([, , show]) => show).map(([id, w]) => ({ id, w })));
  let n = 0;
  const num = () => String(++n).padStart(2, '0');

  const DrugRow = ({ x }: { x: (typeof p.ranked)[number] }) => (
    <li>
      <Link href={`/reference/drugs/${x.id}`} className="group flex gap-3 py-3">
        <RatingSwatch rating={x.shown} className="mt-0.5 shrink-0" />
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-2"><span className="font-display text-[1.0625rem] font-bold group-hover:text-red">{x.name}</span><AwareBadge group={x.aware} /></span>
          <span className="mt-0.5 block font-serif text-[1rem] leading-snug text-ink-soft">{x.reason}</span>
          {x.india && <span className="mt-1 block font-serif text-[1rem] leading-snug text-gold-ink"><span className="label mr-1 !text-[0.75rem]">India</span>{x.india}</span>}
        </span>
      </Link>
    </li>
  );

  return (
    <div className="appdark"><DrugMotion>
      <JsonLd graph={[
        medicalPage(`/reference/organisms/${org.id}`, `${org.short}: antibiotic coverage and drugs of choice`, describe(org), { '@type': 'Thing', name: org.name, ...(org.short !== org.name ? { alternateName: org.short } : {}) }),
        breadcrumbs([['Look up', '/reference'], ['Organisms', '/reference/organisms'], [org.short, `/reference/organisms/${org.id}`]]),
      ]} />
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="grid grid-cols-1 items-start gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-12">
          <div className="min-w-0">
            <p className="label mt-5 !text-[0.8125rem]"><Gradient on="bench">{p.groupName}</Gradient></p>
            <h1 className="mt-2 font-title [overflow-wrap:anywhere] text-[clamp(1.75rem,8.6vw,2.75rem)] font-extrabold italic leading-[1] tracking-[-0.015em] sm:text-[4.5rem]">{org.name}</h1>
            {org.short !== org.name && <p className="mt-3 font-serif text-lg italic text-bench-muted">“{org.short}” in the matrix</p>}
            <div className="mt-4"><SaveButton dark item={{ href: `/reference/organisms/${org.id}`, name: org.short, kind: 'bug' }} /></div>
            <TrackVisit href={`/reference/organisms/${org.id}`} name={org.short} kind="bug" />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className={`label inline-flex h-6 items-center rounded-[4px] px-2 !text-[0.75rem] ${org.gram === 'positive' ? 'bg-gram-pos text-cream' : org.gram === 'negative' ? 'bg-gram-neg text-cream' : 'border border-bench-rule text-bench-ink'}`}>{GRAM[org.gram] ?? org.gram}</span>
              <span className="label inline-flex h-6 items-center rounded-[4px] border border-bench-rule px-2 !text-[0.75rem]">{org.shape}</span>
              <span className="label inline-flex h-6 items-center rounded-[4px] border border-bench-rule px-2 !text-[0.75rem]">{org.oxygen}</span>
              <DraftBadge reviewed={org.reviewed} />
            </div>
            <p className="mt-5 max-w-2xl font-serif text-[1.125rem] leading-[1.5] text-bench-ink/85"><strong className="font-semibold text-bench-ink">Causes:</strong> {org.infections.slice(0, 3).join('; ')}.</p>
            {p.related.length > 0 && (
              <p className="mt-4 flex flex-wrap items-center gap-2 text-[1rem] text-bench-muted">
                <span className="label !text-[0.75rem]">Related</span>
                {p.related.map((r) => <Link key={r.id} href={`/reference/organisms/${r.id}`} className="border-b border-bench-rule italic text-bench-ink hover:border-agar hover:text-agar">{r.short}</Link>)}
              </p>
            )}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <StarButton href={`/reference?organism=${org.id}`} tone="agar">Show in the matrix <ArrowRight className="size-4" aria-hidden /></StarButton>
            </div>
          </div>
          <Glow><StainSlide org={org} /></Glow>
        </Container>
      </section>

      <Container className="pb-16 pt-6">
        <BentoGrid>
          <DSec n={num()} title="Drugs of choice" sub="Preferred first; the matrix reason is under each." id="drugs" dark span={sp['choice']}>
            <ul className="divide-y divide-bench-rule">
              {choice.map((c) => (
                <li key={c.name} className="py-3 first:pt-0">
                  {c.id ? <Link href={`/reference/drugs/${c.id}`} className="font-display text-[1.5rem] font-black leading-tight tracking-[-0.01em] hover:text-agar">{c.name}</Link> : <span className="font-display text-[1.5rem] font-black">{c.name}</span>}
                  {c.x?.reason && <p className="mt-1 font-serif text-[1rem] leading-snug text-bench-muted">{c.x.reason}</p>}
                  {c.x?.india && <p className="mt-1 font-serif text-[1rem] leading-snug text-[#e6b450]"><span className="label mr-1 !text-[0.6875rem]">India</span>{c.x.india}</p>}
                </li>
              ))}
            </ul>
            {!choice.length && <p className="text-bench-muted">No single first-line drug: choose from the reliable options, guided by susceptibility.</p>}
          </DSec>
        </BentoGrid>
        <ProGate body={`Everything ${org.short} causes, where it lives, its resistance in India, every drug that works or fails, and the sources are part of Pro. The stain and the drugs of choice above are free.`}>
        <BentoGrid className="mt-3 sm:mt-4">
          <DSec n={num()} title="What it causes" id="does" span={sp['does']}><Lines items={org.infections} /></DSec>
          <DSec n={num()} title="Where it lives" id="lives" span={sp['lives']}><Lines items={org.habitat} /></DSec>
          {org.india_resistance && (
            <DSec n={num()} title="Resistance in India" id="india" fold tone="gold" span={sp['india']}>
              <p className="font-serif text-[1.0625rem] leading-[1.5]">{org.india_resistance}</p>
            </DSec>
          )}
          <DSec n={num()} title="Intrinsic resistance" sub="Drugs it always resists, whatever the report says." id="intrinsic" fold tone="red" span={sp['intrinsic']}>
            <Lines items={org.intrinsic_resistance} empty="No class-wide intrinsic resistance in the matrix." />
          </DSec>
          {reliable.length > 0 && (
            <DSec n={num()} title={`Also reliably active (${reliable.length})`} sub="Access drugs first, then the narrowest." id="reliable" fold span={sp['reliable']}>
              <ul className="grid gap-x-8 divide-y divide-rule md:grid-cols-2 md:divide-y-0">{reliable.map((x) => <DrugRow key={x.id} x={x} />)}</ul>
            </DSec>
          )}
          {conditional.length > 0 && (
            <DSec n={num()} title={`With conditions (${conditional.length})`} sub={`${RATING_META.urinary_only.label}, ${RATING_META.combination_only.label.toLowerCase()}, or ${RATING_META.variable.label.toLowerCase()}.`} id="conditional" fold span={sp['conditional']}>
              <ul className="grid gap-x-8 divide-y divide-rule md:grid-cols-2 md:divide-y-0">{conditional.map((x) => <DrugRow key={x.id} x={x} />)}</ul>
            </DSec>
          )}
          {p.notActive.length > 0 && (
            <DSec n={num()} title={`Not active or not reliable (${p.notActive.length})`} id="not" fold tone="red" span={sp['not']}>
              <ul className="flex flex-wrap gap-1.5">
                {p.notActive.map((d) => (
                  <li key={d.id}><Link href={`/reference/drugs/${d.id}`} className="inline-flex min-h-9 items-center gap-1.5 overflow-hidden rounded-[8px] border border-rule pr-2.5 text-[1rem] text-ink-soft hover:border-ink"><RatingSwatch rating="not_active" className="!size-9 !rounded-none" />{d.name}</Link></li>
                ))}
              </ul>
              {p.unreviewedCount > 0 && <p className="mt-3 text-[1rem] text-muted">{p.unreviewedCount} drug ratings for this organism are awaiting review.</p>}
            </DSec>
          )}
          <DSec n={num()} title="Sources" id="sources" fold span={sp['sources']}><SourceList sources={p.sources} /></DSec>
        </BentoGrid>
        </ProGate>
        <RelatedLinks title={`${org.short}: related pages`} links={[
          { href: '/reference', label: 'Antibiotic coverage chart' },
          { href: '/ward', label: 'Guideline recommendations by infection' },
          { href: `/learn/${LESSON[org.id]?.[0] ?? 'bacteria-you-must-know'}`, label: LESSON[org.id]?.[1] ?? 'Gram-positive and Gram-negative bacteria, explained' },
        ]} />
        {lastReviewedLabel(p.org.last_reviewed) && <p className="mt-4 text-[0.875rem] text-muted">{lastReviewedLabel(p.org.last_reviewed)}</p>}
      </Container>
    </DrugMotion></div>
  );
}

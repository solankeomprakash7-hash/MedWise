'use client';
import Link from 'next/link';
import { Finder, type FinderItem } from './Finder';

export type PaedItem = FinderItem & {
  kind: 'condition' | 'drug'; regimen?: string; duration?: string; child?: string; neonate?: string; max?: string; drugId?: string; source: string; url: string;
};

function Card({ it }: { it: PaedItem }) {
  const rows = (it.kind === 'condition'
    ? [['Give', it.regimen], ['Duration', it.duration]]
    : [['Children', it.child], ['Neonates', it.neonate], ['Maximum', it.max]]) as [string, string | undefined][];
  return (
    <article className="h-full rounded-[14px] border border-rule bg-cream-raised p-4">
      <span className="label rounded-full bg-paper px-2 py-0.5 !text-[0.625rem] text-ink-soft">{it.group}</span>
      <h3 className="mt-2 text-[1.1875rem] font-semibold leading-snug">{it.title}</h3>
      <dl className="mt-2 space-y-1.5 text-[0.9375rem] leading-snug">
        {rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="label !text-[0.6875rem] text-red">{k}</dt><dd className={k === 'Give' || k === 'Children' ? 'font-display text-[1.0625rem] font-bold' : 'text-ink-soft'}>{v}</dd></div>)}
      </dl>
      {it.drugId && <Link href={`/reference/drugs/${it.drugId}`} className="label mt-2 inline-block !text-[0.6875rem] text-red underline underline-offset-2">Full drug page →</Link>}
      <p className="mt-2 text-[0.8125rem] text-muted">Source: <a href={it.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{it.source}</a></p>
    </article>
  );
}

export function PaedFinder({ items }: { items: PaedItem[] }) {
  return <Finder items={items} groups={['Neonates', 'Children', 'Dose by drug']} placeholder="Type a condition or drug: sepsis, pneumonia, ceftriaxone…" examples={['sepsis', 'pneumonia', 'UTI', 'typhoid', 'gentamicin', 'ceftriaxone']} render={(it) => <Card it={it} />} />;
}

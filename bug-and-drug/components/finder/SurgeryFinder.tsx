'use client';
import Link from 'next/link';
import { Finder, type FinderItem } from './Finder';

export type SurgeryItem = FinderItem & {
  give: boolean; india: boolean; regimen: string; covers?: string; allergy?: string; timing?: string; redose?: string; stop?: string; note?: string;
  source: string; url: string; drugLinks: [string, string][];
};

export const SURGERY_GROUPS = ['General & GI', 'Obs & Gynae', 'Orthopaedics', 'ENT', 'Eye', 'Cardiothoracic', 'Neuro', 'Urology', 'Transplant'];

function Card({ it }: { it: SurgeryItem }) {
  const rows = ([['Allergic to penicillin', it.allergy], ['When', it.timing], ['Re-dose', it.redose], ['Stop', it.stop], ['Covers', it.covers]] as const).filter(([, v]) => v);
  return (
    <article className="h-full rounded-[14px] border border-rule bg-cream-raised p-4">
      <p className="flex flex-wrap items-center gap-1.5">
        <span className={`label rounded-full px-2 py-0.5 !text-[0.625rem] ${it.give ? 'bg-green-wash text-green' : 'bg-gold-wash text-gold-ink'}`}>{it.give ? 'Give' : 'No antibiotic'}</span>
        <span className="label rounded-full bg-paper px-2 py-0.5 !text-[0.625rem] text-ink-soft">{it.group}</span>
        <span className="label rounded-full bg-paper px-2 py-0.5 !text-[0.625rem] text-ink-soft">{it.india ? 'India' : 'International'}</span>
      </p>
      <h3 className="mt-2 text-[1.1875rem] font-semibold leading-snug">{it.title}</h3>
      {it.regimen && <p className="mt-1 font-display text-[1.0625rem] font-bold leading-snug text-red-deep">{it.regimen}</p>}
      {rows.length > 0 && (
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[0.9375rem] leading-snug">
          {rows.map(([k, v]) => <div key={k} className="contents"><dt className="font-semibold">{k}</dt><dd className="text-ink-soft">{v}</dd></div>)}
        </dl>
      )}
      {it.note && <p className="mt-2 text-[0.9375rem] text-ink-soft">{it.note}</p>}
      {it.drugLinks.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-1.5">{it.drugLinks.map(([id, name]) => <Link key={id} href={`/reference/drugs/${id}`} className="label rounded-full border border-rule-strong px-2 py-1 !text-[0.625rem] hover:border-red hover:text-red">{name} page →</Link>)}</p>
      )}
      <p className="mt-2 text-[0.8125rem] text-muted">Source: <a href={it.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{it.source}</a></p>
    </article>
  );
}

export function SurgeryFinder({ items }: { items: SurgeryItem[] }) {
  return <Finder items={items} groups={SURGERY_GROUPS} placeholder="Type an operation: LSCS, hernia, TKR…" examples={['LSCS', 'cholecystectomy', 'hernia', 'hysterectomy', 'joint replacement', 'cataract']} render={(it) => <Card it={it} />} />;
}

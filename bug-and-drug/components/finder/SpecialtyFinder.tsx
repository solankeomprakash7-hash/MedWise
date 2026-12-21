'use client';
import Link from 'next/link';
import { doseNotes } from '@/lib/paedCalc';
import { useState } from 'react';
import { Finder, type FinderItem, type Section } from './Finder';

type Src = { source: string; url?: string };
type RegRow = { setting: string; drug: string; role: string; dose: string; duration?: string; notes?: string; drugLinks: [string, string][] };
export type SpecItem = FinderItem & Src & (
  | { kind: 'op'; give: boolean; india: boolean; regimen: string; covers?: string; allergy?: string; timing?: string; redose?: string; stop?: string; note?: string; drugLinks: [string, string][] }
  | { kind: 'paed-cond'; regimen: string; duration: string }
  | { kind: 'paed-reg'; rows: RegRow[] }
  | { kind: 'paed-drug'; child: string; neonate: string; max: string; drugId?: string; calc?: { mgkg: [number, number]; every: string; maxDose?: number } }
  | { kind: 'obs-note'; body: string }
  | { kind: 'obs-drug'; pregnancy: string; lactation: string; drugId?: string }
  | { kind: 'obs-inf'; regimen: string; duration?: string; note?: string }
);

export const SECTIONS: Section[] = [
  { name: 'Surgery', groups: ['General & GI', 'Orthopaedics', 'ENT', 'Eye', 'Cardiothoracic', 'Neuro', 'Urology', 'Transplant'] },
  { name: 'Obs & Gynae', groups: ['Operations', 'Labour: GBS', 'Infections in pregnancy', 'Pregnancy & breastfeeding'] },
  { name: 'Paediatrics', groups: ['Neonates', 'Children', 'Dose by drug'] },
];

const Tag = ({ children, tone = 'bg-paper text-ink-soft' }: { children: React.ReactNode; tone?: string }) => <span className={`label rounded-full px-2 py-0.5 !text-[0.625rem] ${tone}`}>{children}</span>;
const Rows = ({ rows }: { rows: [string, string | undefined][] }) => {
  const r = rows.filter(([, v]) => v);
  return r.length ? <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[0.9375rem] leading-snug">{r.map(([k, v]) => <div key={k} className="contents"><dt className="font-semibold">{k}</dt><dd className="text-ink-soft">{v}</dd></div>)}</dl> : null;
};
const round = (mg: number) => (mg >= 100 ? Math.round(mg / 5) * 5 : Math.round(mg * 10) / 10);

function Calc({ calc, weight }: { calc: NonNullable<Extract<SpecItem, { kind: 'paed-drug' }>['calc']>; weight: number }) {
  const [lo, hi] = calc.mgkg.map((x) => x * weight);
  const cap = (x: number) => (calc.maxDose ? Math.min(x, calc.maxDose) : x);
  const capped = calc.maxDose && hi > calc.maxDose;
  const range = lo === hi ? `${round(cap(lo))} mg` : `${round(cap(lo))}–${round(cap(hi))} mg`;
  return (
    <p className="mt-2 rounded-[10px] bg-marker-wash px-3 py-2 text-[0.9375rem]">
      <strong>For {weight} kg:</strong> {range} {calc.every}{capped ? ` (capped at the ${calc.maxDose} mg maximum)` : ''}. Never above the adult dose.
    </p>
  );
}

function Card({ it, weight }: { it: SpecItem; weight: number }) {
  return (
    <article className="h-full rounded-[14px] border border-rule bg-cream-raised p-4">
      <p className="flex flex-wrap items-center gap-1.5">
        {it.kind === 'op' && <Tag tone={it.give ? 'bg-green-wash text-green' : 'bg-gold-wash text-gold-ink'}>{it.give ? 'Give' : 'No antibiotic'}</Tag>}
        <Tag>{it.group}</Tag>
        {it.kind === 'op' && <Tag>{it.india ? 'India' : 'International'}</Tag>}
        {(it.kind === 'paed-cond' || it.kind === 'paed-reg') && <Tag>{/^(IAP|ICMR)/.test(it.source) ? 'India' : 'International'}</Tag>}
      </p>
      <h3 className="mt-2 text-[1.1875rem] font-semibold leading-snug">{it.title}</h3>
      {it.kind === 'op' && (<>
        {it.regimen && <p className="mt-1 font-display text-[1.0625rem] font-bold leading-snug text-red-deep">{it.regimen}</p>}
        <Rows rows={[['Penicillin allergy', it.allergy], ['When', it.timing], ['Re-dose', it.redose], ['Stop', it.stop], ['Covers', it.covers]]} />
        {it.note && <p className="mt-2 text-[0.9375rem] text-ink-soft">{it.note}</p>}
        {it.drugLinks.length > 0 && <p className="mt-2 flex flex-wrap gap-1.5">{it.drugLinks.map(([id, n]) => <Link key={id} href={`/reference/drugs/${id}`} className="label rounded-full border border-rule-strong px-2 py-1 !text-[0.625rem] hover:border-red hover:text-red">{n} page →</Link>)}</p>}
      </>)}
      {(it.kind === 'paed-cond' || it.kind === 'obs-inf') && (<>
        <p className="mt-1 whitespace-pre-line font-display text-[1.0625rem] font-bold leading-snug text-red-deep">{it.kind === 'paed-cond' ? <Dosed text={it.regimen} kg={weight} /> : it.regimen}</p>
        <Rows rows={[['Duration', it.duration], ['Note', it.kind === 'obs-inf' ? it.note : undefined]]} />
      </>)}
      {it.kind === 'paed-reg' && <Regimen rows={it.rows} kg={weight} />}
      {it.kind === 'paed-drug' && (<>
        <Rows rows={[['Children', it.child], ['Neonates', it.neonate], ['Maximum', it.max]]} />
        {it.calc && weight > 0 && <Calc calc={it.calc} weight={weight} />}
        {it.drugId && <Link href={`/reference/drugs/${it.drugId}`} className="label mt-2 inline-block !text-[0.6875rem] text-red underline underline-offset-2">Full drug page →</Link>}
      </>)}
      {it.kind === 'obs-note' && <p className="mt-1 text-[1rem] leading-snug">{it.body}</p>}
      {it.kind === 'obs-drug' && (<>
        <Rows rows={[['Pregnancy', it.pregnancy], ['Breastfeeding', it.lactation]]} />
        {it.drugId && <Link href={`/reference/drugs/${it.drugId}`} className="label mt-2 inline-block !text-[0.6875rem] text-red underline underline-offset-2">Full drug page →</Link>}
      </>)}
      <p className="mt-2 text-[0.8125rem] text-muted">Source: {it.url ? <a href={it.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{it.source}</a> : it.source}</p>
    </article>
  );
}

export function SpecialtyFinder({ items }: { items: SpecItem[] }) {
  const [weight, setWeight] = useState('');
  const w = Math.min(Number(weight) || 0, 150);
  return (
    <Finder items={items} sections={SECTIONS.filter((s) => items.some((i) => i.section === s.name))} placeholder="Type a child’s condition or a drug…"
      examples={['neonatal sepsis', 'pneumonia', 'typhoid', 'UTI', 'scrub typhus', 'meningitis', 'amoxicillin', 'gentamicin']}
      render={(it) => <Card it={it} weight={w} />}
      extra={(section) => section === 'Paediatrics' && (
        <label className="mt-2 flex items-center gap-2 text-[0.9375rem]">
          <span className="font-semibold">Child’s weight</span>
          <input inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="kg"
            className="min-h-11 w-24 rounded-[10px] border border-rule-strong bg-cream-raised px-3 text-[1.0625rem] outline-none focus:border-ink" aria-label="Child’s weight in kg" />
          <span className="text-muted">kg: every mg/kg dose below is worked out for this weight. Never above the adult dose; check your formulary.</span>
        </label>
      )} />
  );
}

/** Guideline text with the dose for the entered weight written after each per-kg dose. */
function Dosed({ text, kg }: { text: string; kg: number }) {
  const notes = doseNotes(text, kg);
  if (!notes.length) return <>{text}</>;
  const parts: React.ReactNode[] = [];
  let at = 0;
  notes.forEach((n, i) => {
    parts.push(text.slice(at, n.end), <span key={i} className="mx-0.5 rounded-[4px] bg-marker/10 px-1 font-sans text-[0.875rem] font-semibold text-marker">{n.label}</span>);
    at = n.end;
  });
  parts.push(text.slice(at));
  return <>{parts}</>;
}

/** IAP rows laid out like Ward mode: setting, then each drug with its role, dose and duration. */
function Regimen({ rows, kg }: { rows: RegRow[]; kg: number }) {
  const settings = [...new Set(rows.map((r) => r.setting))];
  return (
    <div className="mt-2 space-y-3">
      {settings.map((s) => (
        <div key={s}>
          {s && s !== '(all)' && <p className="label !text-[0.6875rem] text-muted">{s}</p>}
          <ul className="mt-1 divide-y divide-rule">
            {rows.filter((r) => r.setting === s).map((r, i) => (
              <li key={i} className="py-2">
                <p className="flex flex-wrap items-center gap-1.5">
                  <span className={`label rounded-[4px] px-1.5 py-0.5 !text-[0.625rem] ${/first|choice/i.test(r.role) ? 'bg-marker text-cream' : 'bg-paper text-ink-soft'}`}>{r.role}</span>
                  <span className="font-semibold">{r.drug.startsWith('(') ? '' : r.drug}</span>
                </p>
                <p className="mt-0.5 font-display text-[1.0625rem] font-bold leading-snug text-red-deep"><Dosed text={r.dose} kg={kg} /></p>
                {(r.duration || r.notes) && <p className="mt-0.5 text-[0.875rem] text-ink-soft">{[r.duration && `Duration: ${r.duration}`, r.notes].filter(Boolean).join(' · ')}</p>}
                {r.drugLinks.length > 0 && <p className="mt-1 flex flex-wrap gap-1.5">{r.drugLinks.map(([id, n]) => <Link key={id} href={`/reference/drugs/${id}`} className="label rounded-full border border-rule-strong px-2 py-0.5 !text-[0.625rem] hover:border-red hover:text-red">{n} →</Link>)}</p>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

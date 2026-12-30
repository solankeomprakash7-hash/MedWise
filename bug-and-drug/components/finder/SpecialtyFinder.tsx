'use client';
import Link from 'next/link';
import { doseNotes } from '@/lib/paedCalc';
import { doseTiles } from '@/lib/doseParts';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DoseChart, Marked } from '@/components/ward/Dose';
import { Finder, type FinderItem, type Section } from './Finder';

type Src = { source: string; url?: string };
type RegRow = { setting: string; drug: string; role: string; dose: string; duration?: string; notes?: string; drugLinks: [string, string][] };
export type SpecItem = FinderItem & Src & (
  | { kind: 'op'; give: boolean; india: boolean; regimen: string; covers?: string; allergy?: string; timing?: string; redose?: string; stop?: string; note?: string; drugLinks: [string, string][]; why?: { organisms: string; why: string; srcName: string; srcUrl: string } }
  | { kind: 'paed-cond'; regimen: string; duration: string }
  | { kind: 'paed-reg'; rows: RegRow[] }
  | { kind: 'paed-drug'; child: string; neonate: string; max: string; drugId?: string; calc?: { mgkg: [number, number]; every: string; maxDose?: number } }
  | { kind: 'obs-note'; body: string }
  | { kind: 'obs-drug'; pregnancy: string; lactation: string; drugId?: string }
  | { kind: 'obs-inf'; regimen: string; duration?: string; note?: string }
);

export const SECTIONS: Section[] = [
  { name: 'Surgery', groups: ['General & GI', 'Orthopaedics', 'ENT', 'Eye', 'Cardiothoracic', 'Neuro', 'Urology', 'Plastic & breast', 'Transplant', 'GI endoscopy', 'Burns', 'Trauma'] },
  { name: 'Obs & Gynae', groups: ['Operations', 'Labour: GBS', 'Infections in pregnancy', 'Pregnancy & breastfeeding'] },
  { name: 'Paediatrics', groups: ['Neonates', 'Children', 'Dose by drug'] },
];

const Tag = ({ children, tone = 'bg-paper text-ink-soft' }: { children: React.ReactNode; tone?: string }) => <span className={`rounded-full px-2.5 py-0.5 text-[0.8125rem] font-semibold ${tone}`}>{children}</span>;
const Rows = ({ rows }: { rows: [string, string | undefined][] }) => {
  const r = rows.filter(([, v]) => v);
  return r.length ? <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[0.9375rem] leading-snug">{r.map(([k, v]) => <div key={k} className="contents"><dt className="font-semibold">{k}</dt><dd className="text-ink-soft">{v}</dd></div>)}</dl> : null;
};
/** When to give, re-dose and stop, as one line through the operation. */
const Timeline = ({ steps }: { steps: [string, string | undefined][] }) => {
  const s = steps.filter(([, v]) => v);
  return s.length ? (
    <ol className="mt-3">{s.map(([k, v], i) => (
      <li key={k} className="relative flex gap-3 pb-3 last:pb-0">
        {i < s.length - 1 && <span aria-hidden className="absolute bottom-0 left-[5px] top-4 w-0.5 bg-rule-strong" />}
        <span aria-hidden className={`relative mt-1.5 size-3 shrink-0 rounded-full ${k === 'Stop' ? 'bg-red' : 'bg-marker'}`} />
        <p className="text-[0.9375rem] leading-snug"><strong className="block">{k}</strong><span className="text-ink-soft">{v}</span></p>
      </li>))}</ol>
  ) : null;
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
    <article className="h-full rounded-[18px] bg-cream-raised p-4">
      <p className="flex flex-wrap items-center gap-1.5">
        {it.kind === 'op' && <Tag tone={it.give ? 'bg-green-wash text-green' : 'bg-gold-wash text-gold-ink'}>{it.give ? 'Give' : 'No antibiotic'}</Tag>}
        <Tag>{it.group === 'Operations' ? 'Obs & Gynae' : it.group}</Tag>
        {it.kind === 'op' && <Tag>{it.india ? 'India' : 'International'}</Tag>}
        {(it.kind === 'paed-cond' || it.kind === 'paed-reg') && <Tag>{/^(IAP|ICMR)/.test(it.source) ? 'India' : 'International'}</Tag>}
      </p>
      <h3 className="mt-2 font-title text-[1.3125rem] font-extrabold leading-tight">{it.title}</h3>
      {it.kind === 'op' && (<>
        {it.regimen && <div className={`mt-2 border-l-4 pl-3.5 ${it.give ? 'border-marker' : 'border-gold'}`}>{it.give ? <DoseChart text={it.regimen} /> : <p className="text-[1.125rem] font-bold leading-snug">{it.regimen}</p>}</div>}
        {it.allergy && <p className="mt-3 rounded-[10px] bg-red-wash px-3 py-2 text-[0.9375rem] leading-snug"><strong className="block text-red-deep">If penicillin allergic</strong><Marked text={it.allergy} /></p>}
        <Timeline steps={[['Before', it.timing], ['During: give again', it.redose], ['Stop', it.stop]]} />
        <Rows rows={[['Covers', it.covers]]} />
        {it.note && <p className="mt-2 text-[0.9375rem] text-ink-soft">{it.note}</p>}
        {it.why && (
          <details className="mt-3 rounded-[12px] bg-paper px-3.5 py-1.5">
            <summary className="min-h-9 cursor-pointer leading-9 text-[0.9375rem] font-semibold">Why this, and what next</summary>
            <p className="mt-2 text-[0.875rem] text-ink-soft"><strong className="text-ink">Usual organisms:</strong> {it.why.organisms}</p>
            <p className="mt-1.5 text-[0.875rem] text-ink-soft"><strong className="text-ink">Why:</strong> {it.why.why} <a href={it.why.srcUrl} target="_blank" rel="noopener noreferrer" className="label whitespace-nowrap !text-[0.625rem] underline">{it.why.srcName}</a></p>
            <p className="mt-1.5 text-[0.875rem] text-ink-soft"><strong className="text-ink">Next:</strong> stop at closure, no post-operative doses. If the wound turns red or the patient is septic, see the checklist at the bottom of this page.</p>
          </details>
        )}
        {it.drugLinks.length > 0 && <p className="mt-2 flex flex-wrap gap-1.5">{it.drugLinks.map(([id, n]) => <Link key={id} href={`/reference/drugs/${id}`} className="press inline-flex min-h-10 items-center rounded-full bg-paper px-3.5 text-[0.875rem] font-semibold text-marker-deep">{n} page</Link>)}</p>}
      </>)}
      {(it.kind === 'paed-cond' || it.kind === 'obs-inf') && (<>
        {it.kind === 'paed-cond' ? <Points text={it.regimen} kg={weight} /> : <div className="mt-2 border-l-4 border-marker pl-3.5"><DoseChart text={it.regimen} /></div>}
        <Rows rows={[['Duration', it.duration], ['Note', it.kind === 'obs-inf' ? it.note : undefined]]} />
      </>)}
      {it.kind === 'paed-reg' && <Regimen rows={it.rows} kg={weight} />}
      {it.kind === 'paed-drug' && (<>
        <Rows rows={[['Children', it.child], ['Neonates', it.neonate], ['Maximum', it.max]]} />
        {it.calc && weight > 0 && <Calc calc={it.calc} weight={weight} />}
        {it.drugId && <Link href={`/reference/drugs/${it.drugId}`} className="mt-1 inline-flex min-h-11 items-center font-semibold text-marker underline underline-offset-4">Full drug page</Link>}
      </>)}
      {it.kind === 'obs-note' && <p className="mt-1 text-[1rem] leading-snug">{it.body}</p>}
      {it.kind === 'obs-drug' && (<>
        <Rows rows={[['Pregnancy', it.pregnancy], ['Breastfeeding', it.lactation]]} />
        {it.drugId && <Link href={`/reference/drugs/${it.drugId}`} className="mt-1 inline-flex min-h-11 items-center font-semibold text-marker underline underline-offset-4">Full drug page</Link>}
      </>)}
      <p className="mt-2 text-[0.8125rem] text-muted">Source: {it.url ? <a href={it.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{it.source}</a> : it.source}</p>
    </article>
  );
}

export function SpecialtyFinder({ items }: { items: SpecItem[] }) {
  const [weight, setWeight] = useState('');
  const w = Math.min(Number(weight) || 0, 150);
  const paed = items.some((i) => i.section === 'Paediatrics');
  return (
    <Finder items={items} sections={SECTIONS.filter((s) => items.some((i) => i.section === s.name))} placeholder={paed ? 'Child’s condition or a drug' : 'Operation: LSCS, lap chole, TKR'} quota="specialties"
      examples={paed ? ['neonatal sepsis', 'pneumonia', 'typhoid', 'UTI', 'scrub typhus', 'meningitis', 'amoxicillin', 'gentamicin'] : ['LSCS', 'appendicectomy', 'hernia', 'TKR', 'cataract', 'hysterectomy', 'TURP', 'thyroid']}
      render={(it) => <Card it={it} weight={w} />}
      extra={(section) => section === 'Paediatrics' && (
        <label className="mt-2 block rounded-[16px] bg-marker-wash p-3.5 text-[0.9375rem]">
          <span className="flex items-center gap-3"><span className="text-[1.0625rem] font-bold">Child’s weight</span>
          <input inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value.replace(/[^0-9.]/g, ''))} placeholder="0"
            className="min-h-11 w-24 rounded-[10px] border border-rule-strong bg-cream-raised px-3 text-[1.0625rem] outline-none focus:border-ink" aria-label="Child’s weight in kg" />
          <span className="font-semibold">kg</span></span>
          <span className="mt-1.5 block text-[0.875rem] text-ink-soft">{w > 0 ? `Doses per kg below are worked out for ${w} kg.` : 'Type it to see each dose per kg worked out.'} Never above the adult dose; check your formulary.</span>
        </label>
      )} />
  );
}

/** Splits a guideline paragraph into short points: one per sentence or clause, keeping "Label:" lead-ins. */
function points(text: string): string[] {
  return text.split(/\n+|;\s+|\.\s+(?=[A-Z(])/).map((x) => x.trim().replace(/\.$/, '')).filter(Boolean);
}

/** What each per-kg dose in the text comes to for this child. */
function ForWeight({ text, kg }: { text: string; kg: number }) {
  const notes = doseNotes(text, kg);
  if (!notes.length) return null;
  return (
    <span className="mt-2 block rounded-[10px] bg-marker-wash px-3 py-2 text-[0.9375rem] leading-snug">
      {notes.map((n, i) => <span key={i} className="block">{notes.length > 1 || i > 0 ? <span className="text-ink-soft">{text.slice(n.start, n.end)} </span> : <span className="text-ink-soft">For {kg} kg </span>}<strong className="text-[1.0625rem] font-bold text-marker-deep">{n.label}</strong></span>)}
    </span>
  );
}

/** One point: bold lead-in ("Outpatient:"), then the text, then what each per-kg dose comes to for the weight. */
function Point({ text, kg }: { text: string; kg: number }) {
  const m = text.match(/^([A-Z][^:]{2,48}):\s+(.*)$/);
  return <>{m ? <><strong className="block font-bold text-ink">{m[1]}</strong><Marked text={m[2]} /></> : <Marked text={text} />}<ForWeight text={text} kg={kg} /></>;
}

/** A child's dose: tiles when the text allows it, otherwise the guideline's points. */
function Dose({ text, kg }: { text: string; kg: number }) {
  if (!doseTiles(text, false)) return <Points text={text} kg={kg} />;
  return <><DoseChart text={text} named={false} /><ForWeight text={text} kg={kg} /></>;
}

function Points({ text, kg }: { text: string; kg: number }) {
  const ps = points(text);
  if (ps.length === 1) return <p className="mt-1.5 text-[1rem] leading-relaxed text-ink"><Point text={ps[0]} kg={kg} /></p>;
  return (
    <ul className="mt-1.5 space-y-2 text-[1rem] leading-relaxed text-ink">
      {ps.map((p, i) => (
        <li key={i} className="flex gap-2.5"><span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-marker" /><span className="min-w-0"><Point text={p} kg={kg} /></span></li>
      ))}
    </ul>
  );
}

/** IAP rows: one fold per setting, each naming its drugs, then every drug with its role, dose chart and duration. */
function Regimen({ rows, kg }: { rows: RegRow[]; kg: number }) {
  const settings = [...new Set(rows.map((r) => r.setting))];
  // "As above" points at a row that may be folded away, so the length it refers to is repeated beside it
  const asAbove = (r: RegRow) => {
    if (!/^as above\.?$/i.test(r.duration?.trim() ?? '')) return '';
    const prev = rows.slice(0, rows.indexOf(r)).reverse().find((x) => x.duration && !/^(as above\.?|—|not stated)$/i.test(x.duration.trim()));
    return prev ? ` (${prev.duration})` : '';
  };
  return (
    <div className="mt-3 space-y-2">
      {settings.map((s) => {
        const mine = rows.filter((r) => r.setting === s);
        const names = [...new Set(mine.map((r) => r.drug).filter((d) => !d.startsWith('(')))].join(', ');
        const list = (
          <ul className="divide-y divide-rule-strong">
            {mine.map((r, i) => (
              <li key={i} className="py-4 first:pt-2 last:pb-2">
                <p className={`text-[0.875rem] font-bold ${/first|choice/i.test(r.role) ? 'text-marker' : 'text-ink-soft'}`}>{r.role}</p>
                {!r.drug.startsWith('(') && <p className="text-[1.1875rem] font-bold leading-snug">{r.drug}</p>}
                {r.dose.trim() !== '—' && <Dose text={r.dose} kg={kg} />}
                {r.duration && r.duration.trim() !== '—' && <p className="mt-2 text-[0.9375rem] text-ink-soft">How long: <strong className="font-bold text-ink">{r.duration}{asAbove(r)}</strong></p>}
                {r.notes && <p className="mt-2 text-[0.9375rem] leading-snug text-ink-soft"><Marked text={r.notes} /><ForWeight text={r.notes} kg={kg} /></p>}
                {r.drugLinks.length > 0 && <p className="mt-1.5 flex flex-wrap gap-x-4">{r.drugLinks.map(([id, n]) => <Link key={id} href={`/reference/drugs/${id}`} className="inline-flex min-h-9 items-center text-[0.875rem] font-semibold text-marker underline underline-offset-4">{n} page</Link>)}</p>}
              </li>
            ))}
          </ul>
        );
        if (!s || s === '(all)') return <div key={s}>{list}</div>;
        return (
          <details key={s} open={settings.length <= 2} className="group rounded-[10px] bg-paper px-3.5">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-2.5 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1"><span className="block font-bold leading-snug">{s}</span>{names && <span className="block text-[0.9375rem] leading-snug text-ink-soft group-open:hidden">{names}</span>}</span>
              <ChevronDown className="size-5 shrink-0 text-ink-soft transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <div className="border-t border-rule-strong pb-2">{list}</div>
          </details>
        );
      })}
    </div>
  );
}

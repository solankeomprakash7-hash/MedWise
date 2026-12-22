'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useQuota } from '@/lib/quota';
import { FREE_SEARCHES_PER_DAY } from '@/lib/access';
import { Paywall } from '../account/Paywall';
import { X } from 'lucide-react';

export type Abx = { id: string; name: string; lines: string[]; sources: string[] };
export type Row = { abx: string[]; drug: string; examples: string[]; effect: string; action: string; severity: 'major' | 'moderate'; source: string; url: string };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const SEV = {
  major: 'border-red/40 bg-red-wash',
  moderate: 'border-gold/50 bg-gold-wash',
} as const;

// Class membership only (no interaction claims): lets "sertraline" find a row written as "SSRIs".
const CLASS: Record<string, string[]> = {
  'ssri|serotonin|serotonergic': ['sertraline', 'fluoxetine', 'escitalopram', 'citalopram', 'paroxetine', 'fluvoxamine'],
  'snri|serotonin|serotonergic': ['venlafaxine', 'duloxetine', 'desvenlafaxine'],
  'tricyclic|tca|serotonin|serotonergic': ['amitriptyline', 'nortriptyline', 'imipramine', 'clomipramine', 'dosulepin'],
  'statin|hmg': ['atorvastatin', 'simvastatin', 'rosuvastatin', 'lovastatin', 'pravastatin'],
  'anticoagulant|warfarin|coumarin': ['warfarin', 'acenocoumarol'],
  'anticoagulant|doac': ['rivaroxaban', 'apixaban', 'dabigatran', 'edoxaban'],
  'sulfonylurea|hypoglyc|antidiabetic': ['glimepiride', 'gliclazide', 'glibenclamide', 'glyburide', 'glipizide'],
  'insulin|hypoglyc|antidiabetic': ['insulin'],
  'ace inhibitor|angiotensin converting|potassium': ['enalapril', 'ramipril', 'lisinopril', 'perindopril'],
  'angiotensin receptor|arb|potassium': ['telmisartan', 'losartan', 'olmesartan', 'valsartan'],
  'potassium sparing|spironolactone|potassium': ['spironolactone', 'eplerenone', 'amiloride'],
  'loop diuretic|diuretic': ['furosemide', 'frusemide', 'torsemide', 'bumetanide'],
  'nsaid|anti inflammatory': ['ibuprofen', 'diclofenac', 'naproxen', 'aceclofenac', 'ketorolac'],
  'antacid|aluminium|aluminum|magnesium|polyvalent|multivalent': ['antacid', 'magaldrate'],
  'iron|polyvalent|multivalent': ['ferrous', 'iron'], 'calcium|polyvalent|multivalent': ['calcium'], 'zinc|polyvalent|multivalent': ['zinc'],
  'contraceptive|estrogen|oestrogen|hormonal': ['ethinylestradiol', 'levonorgestrel', 'norethisterone'],
  'antiepileptic|anticonvulsant': ['phenytoin', 'carbamazepine', 'valproate', 'sodium valproate', 'phenobarbital'],
  'calcineurin|immunosuppress': ['tacrolimus', 'ciclosporin', 'cyclosporine'],
  'corticosteroid|steroid': ['prednisolone', 'dexamethasone', 'hydrocortisone', 'methylprednisolone'],
  'calcium channel': ['amlodipine', 'nifedipine', 'diltiazem', 'verapamil'],
  'antiarrhythmic|qt': ['amiodarone', 'sotalol', 'dronedarone'],
  'opioid': ['methadone', 'tramadol', 'fentanyl', 'morphine', 'pethidine'],
  'azole|antifungal': ['fluconazole', 'itraconazole', 'voriconazole', 'ketoconazole', 'posaconazole'],
  'antiretroviral|protease inhibitor|hiv': ['ritonavir', 'lopinavir', 'atazanavir', 'darunavir'],
  'triptan|serotonergic': ['sumatriptan', 'rizatriptan'],
};
const keys = (med: string) => {
  const m = norm(med);
  return [m, ...Object.entries(CLASS).filter(([, ms]) => ms.some((x) => m.includes(x))).flatMap(([k]) => k.split('|'))];
};
// Does the typed medicine match this row? By name, by an example, or by its class.
const matches = (row: Row, med: string) => {
  const m = norm(med);
  const hay = [row.drug, ...row.examples].map(norm);
  if (hay.some((x) => x === m || x.includes(m) || (m.length > 4 && m.includes(x)))) return true;
  const ks = keys(med).slice(1).filter((k) => k.length > 2);
  return ks.length > 0 && hay.some((x) => ks.some((k) => new RegExp(`\\b${k}`).test(x)));
};

export function InteractionChecker({ abx, rows }: { abx: Abx[]; rows: Row[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const byName = useMemo(() => new Map(abx.map((d) => [norm(d.name), d])), [abx]);
  const others = useMemo(() => [...new Set(rows.flatMap((r) => [r.drug, ...r.examples]))].sort(), [rows]);
  const pool = useMemo(() => [...abx.map((d) => d.name), ...others], [abx, others]);
  const suggestions = q.trim().length < 2 ? [] : pool.filter((n) => norm(n).includes(norm(q)) && !picked.includes(n)).slice(0, 8);
  const add = (name: string) => { const n = name.trim(); if (n && !picked.some((p) => norm(p) === norm(n))) setPicked([...picked, n]); setQ(''); };

  const chosenAbx = picked.map((p) => byName.get(norm(p))).filter(Boolean) as Abx[];
  const meds = picked.filter((p) => !byName.has(norm(p)));

  const { hits, qt, fallback } = useMemo(() => {
    const hits: (Row & { with: string; abxName: string })[] = [];
    const fallback: { abx: Abx; with: string; line: string }[] = [];
    for (const a of chosenAbx) {
      const mine = rows.filter((r) => r.abx.includes(a.id));
      for (const other of picked) {
        if (norm(other) === norm(a.name)) continue;
        const found = mine.filter((r) => matches(r, other));
        found.forEach((r) => hits.push({ ...r, with: other, abxName: a.name }));
        if (!found.length) {
          const w = norm(other);
          a.lines.filter((l) => norm(l).includes(w)).forEach((line) => fallback.push({ abx: a, with: other, line }));
        }
      }
    }
    const qtAbx = chosenAbx.filter((a) => rows.some((r) => r.abx.includes(a.id) && /\bQT/i.test(`${r.drug} ${r.effect}`)) || a.lines.some((l) => /\bQT/.test(l)));
    hits.sort((x, y) => (x.severity === y.severity ? 0 : x.severity === 'major' ? -1 : 1));
    return { hits, qt: qtAbx.length > 1 ? qtAbx : [], fallback };
  }, [picked, chosenAbx, rows]);

  const qa = useQuota('interactions', chosenAbx.length ? picked.map(norm).sort().join('+') : null);
  const single = picked.length === 1 && chosenAbx.length === 1 ? rows.filter((r) => r.abx.includes(chosenAbx[0].id)) : [];

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,22rem)_1fr]">
      <div>
        <label className="font-semibold" htmlFor="ix-q">Add a medicine</label>
        <form onSubmit={(e) => { e.preventDefault(); add(suggestions[0] ?? q); }} className="mt-2 flex gap-2">
          <input id="ix-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. clarithromycin, warfarin" autoComplete="off"
            className="min-h-12 w-full rounded-[10px] border border-rule-strong bg-paper px-3 text-[1.0625rem] outline-none focus:border-ink" />
          <button className="min-h-12 rounded-[10px] bg-ink px-4 font-semibold text-cream">Add</button>
        </form>
        {suggestions.length > 0 && (
          <ul className="mt-1 overflow-hidden rounded-[10px] border border-rule bg-cream-raised">
            {suggestions.map((n) => <li key={n}><button type="button" onClick={() => add(n)} className="block min-h-11 w-full px-3 text-left hover:bg-paper">{n}{byName.has(norm(n)) && <span className="label ml-2 !text-[0.625rem] text-red">antibiotic</span>}</button></li>)}
          </ul>
        )}
        <p className="mt-2 text-[0.875rem] text-muted">Add one antibiotic to see everything it interacts with, or add the patient’s other medicines to check them against it.</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {picked.map((p) => (
            <li key={p} className="inline-flex min-h-10 items-center gap-1 rounded-full border border-rule-strong bg-cream-raised pl-3 pr-1 text-[0.9375rem]">
              {p}{byName.has(norm(p)) && <span className="label ml-1 !text-[0.625rem] text-red">abx</span>}
              <button type="button" aria-label={`Remove ${p}`} onClick={() => setPicked(picked.filter((x) => x !== p))} className="grid size-8 place-items-center rounded-full hover:bg-paper"><X className="size-4" /></button>
            </li>
          ))}
        </ul>
      </div>

      <div aria-live="polite">
        {chosenAbx.length > 0 && !qa.pro && <p className="mb-3 text-[0.875rem] text-muted">{qa.left} of {FREE_SEARCHES_PER_DAY} free checks left today. Unlimited with the full plan.</p>}
        {chosenAbx.length > 0 && !qa.allowed ? (
          <Paywall title="Free checks used for today" body={`You have used today's ${FREE_SEARCHES_PER_DAY} free interaction checks. They come back tomorrow, or get unlimited checks with the full plan.`} signedIn={qa.signedIn} />
        ) : !chosenAbx.length ? (
          <p className="rounded-[14px] border border-dashed border-rule-strong p-5 text-ink-soft">Start with an antibiotic.</p>
        ) : single.length ? (
          <>
            <h2 className="font-title text-[1.5rem] font-extrabold">{chosenAbx[0].name} interacts with</h2>
            <RowList rows={single.map((r) => ({ ...r, with: r.drug, abxName: chosenAbx[0].name }))} />
          </>
        ) : picked.length < 2 ? (
          <p className="rounded-[14px] border border-dashed border-rule-strong p-5 text-ink-soft">No interactions recorded for {chosenAbx[0].name} yet. Add the patient’s other medicines to check the drug page notes.</p>
        ) : (
          <>
            <h2 className="font-title text-[1.5rem] font-extrabold">{hits.length + fallback.length + (qt.length ? 1 : 0) ? 'Interactions found' : 'No listed interaction'}</h2>
            <ul className="mt-3 space-y-3">
              {qt.length > 0 && (
                <li className={`rounded-[14px] border p-4 ${SEV.major}`}>
                  <p className="font-semibold">QT prolongation: {qt.map((d) => d.name).join(' + ')}</p>
                  <p className="mt-1 text-[0.9375rem] text-ink-soft">Each is listed as adding QT risk. Check an ECG, potassium and magnesium, or choose another drug.</p>
                </li>
              )}
            </ul>
            <RowList rows={hits} />
            {fallback.length > 0 && (
              <ul className="mt-3 space-y-3">
                {fallback.map((h, i) => (
                  <li key={i} className={`rounded-[14px] border p-4 ${SEV.moderate}`}>
                    <p className="label !text-[0.6875rem] text-gold-ink"><Link href={`/reference/drugs/${h.abx.id}`} className="underline underline-offset-2">{h.abx.name}</Link> + {h.with}</p>
                    <p className="mt-1">{h.line}</p>
                    <p className="mt-1 text-[0.8125rem] text-muted">Sources: {h.abx.sources.join(', ')}</p>
                  </li>
                ))}
              </ul>
            )}
            {!hits.length && !fallback.length && !qt.length && <p className="mt-2 text-ink-soft">Our sources list no interaction between these{meds.length ? '' : ' antibiotics'}. That is not proof of safety: check the full label or a pharmacist.</p>}
          </>
        )}
      </div>
    </div>
  );
}

function RowList({ rows }: { rows: (Row & { with: string; abxName: string })[] }) {
  return (
    <ul className="mt-3 space-y-3">
      {rows.map((r, i) => (
        <li key={i} className={`rounded-[14px] border p-4 ${SEV[r.severity]}`}>
          <p className="flex flex-wrap items-center gap-2">
            <span className={`label rounded-full px-2 py-0.5 !text-[0.625rem] ${r.severity === 'major' ? 'bg-red text-cream' : 'bg-gold text-ink'}`}>{r.severity}</span>
            <span className="font-semibold">{r.abxName} + {r.drug}</span>
          </p>
          {r.examples.length > 0 && <p className="mt-0.5 text-[0.875rem] text-muted">{r.examples.join(', ')}</p>}
          <p className="mt-1">{r.effect}</p>
          <p className="mt-1"><strong>What to do:</strong> {r.action}</p>
          <p className="mt-1 text-[0.8125rem] text-muted">Source: <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{r.source}</a></p>
        </li>
      ))}
    </ul>
  );
}

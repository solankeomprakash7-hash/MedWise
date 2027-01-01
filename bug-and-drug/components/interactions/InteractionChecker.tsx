'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useQuota } from '@/lib/quota';
import { FREE_SEARCHES_PER_DAY } from '@/lib/access';
import { Paywall } from '../account/Paywall';
import { ArrowRight, Plus, Search, ShieldAlert, TriangleAlert, X } from 'lucide-react';
import { Glow } from '../drugPage';
import { Container } from '../ui';

export type Abx = { id: string; name: string; lines: string[]; sources: string[] };
export type Row = { abx: string[]; drug: string; examples: string[]; effect: string; action: string; severity: 'major' | 'moderate'; source: string; url: string };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/** Checks people often need, one tap each. Every pair has a row in the interaction data (tests/interactions-common.test.ts). */
export const COMMON_CHECKS: [string, string][] = [
  ['Metronidazole', 'Warfarin'], ['Linezolid', 'Sertraline'], ['Clarithromycin', 'Digoxin'], ['Ciprofloxacin', 'Tizanidine'],
  ['Meropenem', 'Sodium valproate'], ['Ciprofloxacin', 'Theophylline'], ['Rifampicin', 'Clopidogrel'], ['Doxycycline', 'Isotretinoin'],
];

/** Medicines whose own labels warn of QT prolongation: with an antibiotic that also does, the pair gets the QT warning. */
const QT_MEDS = ['haloperidol', 'ondansetron', 'domperidone', 'hydroxychloroquine', 'chloroquine', 'amiodarone', 'sotalol', 'dronedarone', 'quinidine', 'methadone', 'citalopram', 'escitalopram', 'pimozide'];
const has = (m: string, x: string) => new RegExp(`\\b${x}`).test(m); // from the start of a word: "spironolactone" is not "iron"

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
  'contraceptive|estrogen|oestrogen|hormonal': ['ethinylestradiol', 'levonorgestrel', 'norethisterone', 'desogestrel', 'drospirenone', 'contraceptive', 'oral contraceptive pill', 'ocp'],
  'antiepileptic|anticonvulsant': ['phenytoin', 'carbamazepine', 'valproate', 'sodium valproate', 'phenobarbital', 'phenobarbitone'],
  // Indian and British names for what the US labels call something else
  'valpro|divalproex': ['valproate', 'sodium valproate', 'valproic acid', 'divalproex'],
  'cyclosporin|ciclosporin': ['ciclosporin', 'cyclosporine'],
  'phenobarb|barbiturate': ['phenobarbitone', 'phenobarbital'],
  'glyburide': ['glibenclamide'], 'rifampin|rifampicin': ['rifampicin', 'rifampin'],
  'epinephrine|sympathomimetic|vasopress': ['adrenaline', 'epinephrine'],
  'norepinephrine|sympathomimetic|vasopress': ['noradrenaline', 'norepinephrine'],
  'sympathomimetic|vasopress': ['dopamine', 'phenylephrine', 'ephedrine', 'pseudoephedrine'],
  'theophylline|xanthine': ['aminophylline', 'theophylline', 'etofylline', 'deriphyllin'],
  'succinylcholine|neuromuscular|muscle relaxant': ['suxamethonium', 'succinylcholine'],
  'neuromuscular|non depolari|muscle relaxant|curar': ['vecuronium', 'rocuronium', 'atracurium', 'cisatracurium', 'pancuronium'],
  'monoamine oxidase|mao': ['selegiline', 'rasagiline', 'phenelzine', 'tranylcypromine', 'moclobemide'],
  'antidiabetic': ['metformin', 'pioglitazone', 'sitagliptin', 'vildagliptin'],
  'benzodiazepine': ['midazolam', 'diazepam', 'alprazolam', 'lorazepam', 'clonazepam'],
  'ergot': ['ergotamine', 'dihydroergotamine', 'methylergometrine'],
  'furosemide': ['frusemide'], 'qt prolonging drugs': ['haloperidol', 'ondansetron', 'domperidone', 'hydroxychloroquine', 'chloroquine', 'amiodarone', 'sotalol', 'methadone', 'citalopram', 'escitalopram'],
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
  return [m, ...Object.entries(CLASS).filter(([, ms]) => ms.some((x) => has(m, x))).flatMap(([k]) => k.split('|'))];
};
// Does the typed medicine match this row? By name, by an example, or by its class.
export const matches = (row: Row, med: string) => {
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
  const others = useMemo(() => [...new Map([...rows.flatMap((r) => [r.drug, ...r.examples]), ...Object.values(CLASS).flat().map((x) => x[0].toUpperCase() + x.slice(1))].map((x) => [norm(x), x])).values()].sort(), [rows]);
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
    const qtMeds = picked.filter((p) => QT_MEDS.some((x) => has(norm(p), x)));
    const qtKnown = hits.some((h) => /\bQT/i.test(`${h.drug} ${h.effect}`));
    hits.sort((x, y) => (x.severity === y.severity ? 0 : x.severity === 'major' ? -1 : 1));
    return { hits, qt: qtAbx.length > 1 || (qtAbx.length && qtMeds.length && !qtKnown) ? [...qtAbx.map((a) => a.name), ...qtMeds] : [], fallback };
  }, [picked, chosenAbx, rows]);

  const qa = useQuota('interactions', chosenAbx.length ? picked.map(norm).sort().join('+') : null);
  const single = picked.length === 1 && chosenAbx.length === 1 ? rows.filter((r) => r.abx.includes(chosenAbx[0].id)) : [];

  const shown = single.length ? single.map((r) => ({ ...r, with: r.drug, abxName: chosenAbx[0].name })) : hits;
  const major = shown.filter((r) => r.severity === 'major');
  const moderate = shown.filter((r) => r.severity === 'moderate');
  const total = shown.length + fallback.length + (qt.length ? 1 : 0);

  return (
    <>
      <section className="border-b border-bench-rule bg-bench pb-7 text-bench-ink sm:pb-10">
        <Container>
          <form onSubmit={(e) => { e.preventDefault(); add(suggestions[0] ?? q); }} className="relative max-w-2xl">
            <label className="sr-only" htmlFor="ix-q">Add an antibiotic or another medicine</label>
            <Search aria-hidden className="pointer-events-none absolute left-4 top-8 size-5 -translate-y-1/2 text-bench-muted" />
            <input id="ix-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={picked.length ? 'Add another medicine' : 'Clarithromycin, warfarin…'} autoComplete="off" enterKeyHint="done"
              className="h-16 w-full rounded-[14px] border-2 border-agar/70 bg-[#24212f] pl-12 pr-[5.75rem] text-[1.125rem] font-medium text-bench-ink shadow-[0_0_0_5px_rgb(167_150_255/0.14)] outline-none placeholder:text-bench-muted focus:border-agar" />
            <button className="absolute right-2 top-2 inline-flex h-12 items-center gap-1 rounded-[10px] bg-agar px-3.5 font-semibold text-[#16181b]"><Plus className="size-4" aria-hidden />Add</button>
            {suggestions.length > 0 && (
              <ul className="absolute inset-x-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-[14px] border border-rule-strong bg-cream-raised p-1.5 text-ink shadow-[0_24px_50px_-20px_rgb(0_0_0/0.6)]">
                {suggestions.map((n) => <li key={n}><button type="button" onClick={() => add(n)} className="flex min-h-12 w-full items-center justify-between gap-3 rounded-[10px] px-3 text-left font-semibold hover:bg-paper">{n}{byName.has(norm(n)) && <span className="shrink-0 rounded-full bg-marker-wash px-2 py-0.5 text-[0.75rem] text-marker-deep">Antibiotic</span>}</button></li>)}
              </ul>
            )}
          </form>
          {picked.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Medicines being checked">
              {picked.map((p) => (
                <li key={p} className={`inline-flex min-h-11 items-center gap-1 rounded-full pl-4 pr-1 font-semibold ${byName.has(norm(p)) ? 'bg-agar text-[#16181b]' : 'bg-bench-raised text-bench-ink'}`}>
                  {p}<button type="button" aria-label={`Remove ${p}`} onClick={() => setPicked(picked.filter((x) => x !== p))} className="grid size-9 place-items-center rounded-full hover:bg-black/10"><X className="size-4" /></button>
                </li>
              ))}
              <li><button type="button" onClick={() => setPicked([])} className="min-h-11 px-3 font-semibold text-bench-muted underline underline-offset-4 hover:text-bench-ink">Clear</button></li>
            </ul>
          ) : (
            <ul className="mt-6 grid grid-cols-3 gap-2.5 sm:max-w-2xl sm:gap-4">
              {[[rows.length, 'interactions'], [rows.filter((r) => r.severity === 'major').length, 'of them major'], [new Set(rows.flatMap((r) => r.abx)).size, 'antibiotics']].map(([n, l]) => (
                <li key={l}><Glow className="h-full !p-4 sm:!p-5"><p className="font-display text-[1.875rem] font-black leading-none tabular-nums sm:text-[2.75rem]">{n}</p><p className="mt-2 text-[0.875rem] font-semibold leading-tight sm:text-[1rem]">{l}</p></Glow></li>
              ))}
            </ul>
          )}
        </Container>
      </section>

      <Container className="pb-16 pt-7">
        <div aria-live="polite">
          {chosenAbx.length > 0 && !qa.pro && <p className="mb-3 text-[0.875rem] text-muted">{qa.left} of {FREE_SEARCHES_PER_DAY} free checks left today. Unlimited with Pro.</p>}
          {!picked.length ? (
            <>
              <H2>Common checks</H2>
              <ul className="rise mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {COMMON_CHECKS.filter(([a]) => byName.has(norm(a))).map(([a, b]) => (
                  <li key={a + b}>
                    <button type="button" onClick={() => setPicked([a, b])} className="bento flex h-full min-h-16 w-full items-center gap-3 p-4 text-left">
                      <span className="min-w-0 flex-1 font-title text-[1.125rem] font-bold leading-tight">{a} <span className="text-agar-deep">+</span> {b}</span>
                      <ArrowRight className="size-5 shrink-0 text-muted" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : chosenAbx.length > 0 && !qa.allowed ? (
            <Paywall title="Free checks used for today" body={`You have used today's ${FREE_SEARCHES_PER_DAY} free interaction checks. They come back tomorrow, or get unlimited checks with Pro.`} signedIn={qa.signedIn} />
          ) : !chosenAbx.length ? (
            <p className="bento p-5 text-[1.0625rem]">Now add an antibiotic to check against {picked.join(' and ')}.</p>
          ) : picked.length < 2 && !single.length ? (
            <p className="bento p-5 text-[1.0625rem]">No interactions recorded for {chosenAbx[0].name} yet. Add the patient’s other medicines to check the drug page notes.</p>
          ) : (
            <div key={picked.join('+')}>
              <H2>{single.length ? `${chosenAbx[0].name} interacts with` : total ? 'Interactions found' : 'No listed interaction'}</H2>
              {total > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {major.length + (qt.length ? 1 : 0) > 0 && <li className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-red px-3.5 font-semibold text-cream"><ShieldAlert className="size-4" aria-hidden />{major.length + (qt.length ? 1 : 0)} major</li>}
                  {moderate.length > 0 && <li className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-gold-wash px-3.5 font-semibold text-gold-ink"><TriangleAlert className="size-4" aria-hidden />{moderate.length} moderate</li>}
                  {fallback.length > 0 && <li className="inline-flex min-h-9 items-center rounded-full bg-paper px-3.5 font-semibold">{fallback.length} from drug pages</li>}
                </ul>
              )}
              {qt.length > 0 && (
                <div data-tone="red" className="bento mt-4 border-l-[5px] !border-l-red p-5">
                  <h3 className="font-title text-[1.3125rem] font-extrabold leading-tight">{qt.join(' + ')}</h3>
                  <p className="mt-2 leading-snug">Each of these can prolong the QT interval, and the risk adds up.</p>
                  <ToDo>Check an ECG, potassium and magnesium, or choose another drug.</ToDo>
                </div>
              )}
              <RowList rows={[...major, ...moderate]} />
              {fallback.length > 0 && (
                <ul className="mt-3 grid gap-3 lg:grid-cols-2">
                  {fallback.map((h, i) => (
                    <li key={i} className="bento p-5">
                      <h3 className="font-title text-[1.25rem] font-extrabold leading-tight"><Link href={`/reference/drugs/${h.abx.id}`} className="underline decoration-rule-strong underline-offset-4">{h.abx.name}</Link> + {h.with}</h3>
                      <p className="mt-2 leading-snug">{h.line}</p>
                      <p className="mt-3 text-[0.8125rem] text-muted">Sources: {h.abx.sources.join(', ')}</p>
                    </li>
                  ))}
                </ul>
              )}
              {!total && <p className="bento mt-4 p-5 text-[1.0625rem] leading-snug">Our sources list no interaction between these{meds.length ? '' : ' antibiotics'}. That is not proof of safety: check the full label or a pharmacist.</p>}
            </div>
          )}
          <p className="mt-8 text-[0.875rem] text-muted">For education only. Follow your local antibiogram, hospital policy and treating consultant.</p>
        </div>
      </Container>
    </>
  );
}

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="border-b-2 border-ink pb-2 font-title text-[1.75rem] font-extrabold leading-tight tracking-[-0.01em] sm:text-[2.25rem]">{children}</h2>;
const ToDo = ({ children }: { children: React.ReactNode }) => <p className="mt-3 rounded-[12px] bg-paper/70 px-3.5 py-3 leading-snug"><strong className="block text-[0.9375rem]">What to do</strong>{children}</p>;

function RowList({ rows }: { rows: (Row & { with: string; abxName: string })[] }) {
  return (
    <ul className="rise mt-4 grid gap-3 lg:grid-cols-2">
      {rows.map((r, i) => (
        <li key={i} data-tone={r.severity === 'major' ? 'red' : 'gold'} className={`bento flex flex-col border-l-[5px] p-5 ${r.severity === 'major' ? '!border-l-red' : '!border-l-gold'}`}>
          <p className={`flex items-center gap-1.5 text-[0.875rem] font-bold ${r.severity === 'major' ? 'text-red-deep' : 'text-gold-ink'}`}>{r.severity === 'major' ? <ShieldAlert className="size-4" aria-hidden /> : <TriangleAlert className="size-4" aria-hidden />}{r.severity === 'major' ? 'Major' : 'Moderate'}</p>
          <h3 className="mt-1 font-title text-[1.3125rem] font-extrabold leading-tight">{r.abxName} + {r.drug}</h3>
          {r.examples.length > 0 && <p className="mt-1 text-[0.9375rem] leading-snug text-muted">{r.examples.join(', ')}</p>}
          <p className="mt-2.5 leading-snug">{r.effect}</p>
          <ToDo>{r.action}</ToDo>
          <p className="mt-auto pt-3 text-[0.8125rem] text-muted">Source: <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{r.source}</a></p>
        </li>
      ))}
    </ul>
  );
}

'use client';
/* Ward mode: chapter → syndrome → type of infection, every regimen read from ICMR AMRTG 2025 (data/amrtg-2025/entries.json).
   This file holds no drug, dose or regimen text. Nothing the user enters is saved or sent. */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, ExternalLink, Info, Search } from 'lucide-react';
import type { AmrtgEntry, AmrtgOption, WardDrug } from '@/lib/amrtg';
import { usePlan } from '@/lib/plan';
import { FREE_WARD_SYNDROMES } from '@/lib/access';
import { Paywall } from '../account/Paywall';

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');
const NOT_COVERED = 'Not covered in ICMR AMRTG 2025. Follow your hospital policy, local antibiogram and consultant.';
/** Quick picks: the most common ward syndromes, as AMRTG chapter.entry numbers. */
const QUICK = ['12.5', '5.2', '5.1', '3.4', '9.3', '2.3', '3.2', '4.7', '17.1', '9.7', '18.3', '4.2'];
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const AWARE: Record<string, string> = { Access: 'bg-green-wash text-green', Watch: 'bg-gold-wash text-gold-ink', Reserve: 'bg-red-wash text-red-deep' };

type Props = { entries: AmrtgEntry[]; drugs: Record<string, WardDrug>; checkedOn: string; finder?: ReactNode };

export function WardMode({ entries, drugs, checkedOn, finder }: Props) {
  const [q, setQ] = useState('');
  const plan = usePlan();
  const [sel, setSel] = useState<string | null>(null);
  const [openCh, setOpenCh] = useState<number | null>(null);
  const [allergy, setAllergy] = useState(false);
  const [renal, setRenal] = useState<boolean | undefined>(undefined);

  /** Syndromes (chapter.entry) in order, each with its rows. */
  const syndromes = useMemo(() => {
    const m = new Map<string, AmrtgEntry[]>();
    for (const e of entries) { const k = `${e.chapter_no}.${e.entry_no}`; if (!m.has(k)) m.set(k, []); m.get(k)!.push(e); }
    return m;
  }, [entries]);
  const chapters = useMemo(() => [...new Map(entries.map((e) => [e.chapter_no, e.chapter])).entries()], [entries]);
  const found = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return [...syndromes.entries()].filter(([, rows]) => {
      const hay = rows.map((r) => `${r.chapter} ${r.syndrome} ${r.type_of_infection}`).join(' ').toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [q, syndromes]);

  // Deep link from the Surgery page: /ward?s=4.5 opens that syndrome.
  useEffect(() => { const k = new URLSearchParams(location.search).get('s'); if (k && syndromes.has(k)) setSel(k); }, [syndromes]);
  const rows = sel ? syndromes.get(sel) ?? [] : [];
  const head = rows[0];

  return (
    <div>
      <header>
        <p className="label !text-[0.8125rem] text-muted">Ward mode</p>
        <h1 className="text-[2rem] leading-tight sm:text-[2.5rem]">Your bedside reference</h1>
        <p className="mt-2 text-lg text-ink-soft">Any doubt about an antibiotic, answered on one screen, plus the ICMR AMRTG 2025 recommendations for each condition.</p>
      </header>
      <p className="mt-4 flex gap-2 rounded-[8px] border border-rule bg-paper p-3 text-[0.9375rem] text-ink-soft">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>For learning. Nothing you enter is saved or sent. Condition recommendations are reproduced from ICMR AMRTG 2025; drug cards from each drug’s cited sources. Confirm with your local antibiogram, hospital policy and consultant.</span>
      </p>

      {!sel ? (
        <div className="mt-6">
          {finder}
          <h2 className="mt-8 text-[1.25rem] font-bold">What do the guidelines recommend?</h2>
          <p className="mb-3 mt-1 text-[0.9375rem] text-ink-soft">Search a condition, or pick one below.</p>
          <label className="relative block">
            <span className="sr-only">Search syndromes</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a syndrome: pneumonia, cellulitis, CAUTI…"
              className="min-h-12 w-full rounded-[10px] border border-rule-strong bg-cream-raised pl-12 pr-4 text-[1.0625rem] placeholder:text-muted" />
          </label>

          {q.trim() ? (
            found.length ? (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {found.map(([k, r]) => <li key={k}><Pick k={k} rows={r} onPick={setSel} /></li>)}
              </ul>
            ) : <p className="mt-4 rounded-[8px] border border-gold bg-gold-wash/60 p-4 font-medium">{NOT_COVERED}</p>
          ) : (
            <>
              <h2 className="mt-7 text-[1.25rem]">Common on the ward</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {QUICK.filter((k) => syndromes.has(k)).map((k) => <li key={k}><Pick k={k} rows={syndromes.get(k)!} onPick={setSel} /></li>)}
              </ul>
              <h2 className="mt-8 text-[1.25rem]">Every ICMR chapter</h2>
              <ul className="mt-3 divide-y divide-rule rounded-[12px] border border-rule-strong bg-cream-raised">
                {chapters.map(([n, name]) => (
                  <li key={n}>
                    <button type="button" aria-expanded={openCh === n} onClick={() => setOpenCh(openCh === n ? null : n)}
                      className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2 text-left font-semibold">
                      <span><span className="font-mono text-muted">{n}.</span> {name}</span><span aria-hidden className="text-muted">{openCh === n ? '−' : '+'}</span>
                    </button>
                    {openCh === n && (
                      <ul className="grid gap-2 px-4 pb-4 sm:grid-cols-2">
                        {[...syndromes.entries()].filter(([, r]) => r[0].chapter_no === n).map(([k, r]) => <li key={k}><Pick k={k} rows={r} onPick={setSel} /></li>)}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : (
        <div className="mt-6">
          <button type="button" onClick={() => setSel(null)} className="inline-flex min-h-11 items-center gap-2 font-semibold text-marker">
            <ArrowLeft className="size-4" aria-hidden /> All syndromes
          </button>
          <p className="label mt-2 !text-[0.75rem] text-muted">Chapter {head.chapter_no}. {head.chapter}</p>
          <h2 className="text-[1.75rem] leading-tight">{sel} {head.syndrome}</h2>
          {!plan.pro && !FREE_WARD_SYNDROMES.includes(sel) ? (
            plan.ready ? <Paywall title="ICMR recommendation" body="Three common syndromes are free in Ward mode (community-acquired pneumonia, pyelonephritis and cystitis). This one, and every other ICMR AMRTG 2025 syndrome, is part of the full plan." signedIn={plan.signedIn} next="/ward" /> : <div className="mt-6 h-40 animate-pulse rounded-[14px] bg-paper" />
          ) : (<>

          <div className="mt-4 grid gap-3 rounded-[12px] border border-rule-strong bg-cream-raised p-4 sm:grid-cols-2">
            <fieldset>
              <legend className="font-semibold">Beta-lactam allergy?</legend>
              <div className="mt-2 flex gap-2"><Toggle on={allergy} onClick={() => setAllergy(true)}>Yes</Toggle><Toggle on={!allergy} onClick={() => setAllergy(false)}>No</Toggle></div>
            </fieldset>
            <fieldset>
              <legend className="font-semibold">Does the patient have suspected renal failure?</legend>
              <div className="mt-2 flex gap-2"><Toggle on={renal === true} onClick={() => setRenal(true)}>Yes</Toggle><Toggle on={renal === false} onClick={() => setRenal(false)}>No</Toggle></div>
            </fieldset>
          </div>

          {rows.length > 1 && (
            <nav aria-label="Jump to type of infection" className="mt-5">
              <p className="label !text-[0.75rem] text-muted">Jump to</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {rows.map((r, i) => <li key={r.id}><a href={`#${r.id}`} className="inline-flex min-h-10 items-center rounded-full border border-rule-strong bg-paper px-3 text-[0.9375rem] font-semibold hover:border-marker hover:text-marker">{r.type_of_infection.split('\n')[0] || `Option ${i + 1}`}</a></li>)}
              </ul>
            </nav>
          )}

          <ul className="mt-5 space-y-4">
            {rows.map((r) => <li key={r.id} id={r.id} className="scroll-mt-24"><RowCard r={r} drugs={drugs} allergy={allergy} renal={renal === true} /></li>)}
          </ul>
          </>)}
        </div>
      )}

      <p className="mt-10 text-[0.875rem] text-muted">Guideline data last checked: {fmtDate(checkedOn)}.</p>
    </div>
  );
}

function Pick({ k, rows, onPick }: { k: string; rows: AmrtgEntry[]; onPick: (k: string) => void }) {
  return (
    <button type="button" onClick={() => onPick(k)}
      className="lift flex min-h-12 w-full items-center gap-3 rounded-[10px] border border-rule-strong bg-cream-raised px-4 py-3 text-left hover:border-ink">
      <span className="font-mono text-[0.875rem] text-muted">{k}</span>
      <span className="font-semibold leading-snug">{rows[0].syndrome}</span>
      {rows[0].population === 'paediatric' && <span className="label ml-auto rounded-full bg-paper px-2 py-0.5 !text-[0.625rem] text-muted">Neonates</span>}
    </button>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cx('min-h-11 flex-1 rounded-[8px] border px-4 font-semibold transition-colors', on ? 'border-ink bg-ink text-cream' : 'border-rule-strong bg-paper hover:border-ink')}>
      {children}
    </button>
  );
}

function Chips({ ids, drugs, allergy }: { ids: string[]; drugs: Record<string, WardDrug>; allergy: boolean }) {
  if (!ids.length) return null;
  return (
    <span className="mt-1.5 flex flex-wrap gap-1.5">
      {ids.map((id) => {
        const d = drugs[id]; if (!d) return null;
        const warn = allergy && d.betaLactam;
        return (
          <Link key={id} href={`/ward/drugs/${id}`} className={cx('inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 text-[0.8125rem] font-semibold', warn ? 'border-red bg-red-wash text-red-deep' : 'border-rule-strong bg-paper hover:border-ink')}>
            {warn && <AlertTriangle className="size-3.5" aria-label="Beta-lactam" />}
            {d.name}
            {d.aware && AWARE[d.aware] && <span className={cx('rounded-full px-1.5 text-[0.6875rem]', AWARE[d.aware])}>{d.aware}</span>}
          </Link>
        );
      })}
    </span>
  );
}

/** One regimen cell: the parsed options when the extract is confident, the ICMR text as written otherwise. */
function Regimen({ title, raw, opts, high, drugs, allergy }: { title: string; raw: string; opts: AmrtgOption[]; high: boolean; drugs: Record<string, WardDrug>; allergy: boolean }) {
  if (!raw.trim()) return null;
  return (
    <div>
      <p className={cx('label inline-block rounded-[4px] px-2 py-0.5 !text-[0.75rem]', title === 'First line' ? 'bg-marker text-cream' : 'bg-paper text-ink-soft')}>{title}</p>
      {high && opts.length ? (
        <ol className="mt-2 space-y-3">
          {opts.map((o, i) => (
            <li key={i}>
              {i > 0 && <p className="label mb-2 flex items-center gap-2 !text-[0.6875rem] text-muted"><span className="h-px flex-1 bg-rule" aria-hidden />or<span className="h-px flex-1 bg-rule" aria-hidden /></p>}
              <p className="whitespace-pre-line text-[1.0625rem] font-medium leading-snug">{o.text}</p>
              <Chips ids={o.drugs} drugs={drugs} allergy={allergy} />
            </li>
          ))}
        </ol>
      ) : (
        <>
          <p className="mt-2 whitespace-pre-line text-[1.0625rem] font-medium leading-snug">{raw}</p>
          <p className="mt-1 text-[0.8125rem] text-muted">Shown exactly as written by ICMR.</p>
        </>
      )}
    </div>
  );
}

function RowCard({ r, drugs, allergy, renal }: { r: AmrtgEntry; drugs: Record<string, WardDrug>; allergy: boolean; renal: boolean }) {
  const high = r.parse_confidence === 'high';
  const noTable = !r.first_line_raw && !r.alternative_raw && !r.comments_raw;
  const firstDrugs = high ? r.first_line.flatMap((o) => o.drugs) : r.drugs_mentioned;
  const betaInFirst = allergy && firstDrugs.some((d) => drugs[d]?.betaLactam);
  const source = (
    <p className="mt-4 text-[0.875rem] text-muted">
      <a href={r.source_url} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-marker underline underline-offset-4">
        ICMR AMRTG 2025 · {r.chapter_no}.{r.entry_no} {r.syndrome}<ExternalLink className="size-3.5" aria-hidden />
      </a>{' '}· accessed on {fmtDate(r.accessed_on)}
    </p>
  );
  if (noTable) return (
    <article className="rounded-[12px] border border-rule-strong bg-cream-raised p-5">
      <p className="rounded-[8px] border border-gold bg-gold-wash/60 p-3 font-medium">{NOT_COVERED}</p>
      <p className="mt-2 text-[0.9375rem] text-ink-soft">The ICMR page for this syndrome has no treatment table. It may point to another national guideline; open it to read.</p>
      {source}
    </article>
  );
  return (
    <article className="rounded-[12px] border border-rule-strong bg-cream-raised p-5">
      {r.type_of_infection && <h3 className="-mx-5 -mt-5 mb-1 whitespace-pre-line rounded-t-[12px] border-b border-rule-strong bg-paper px-5 py-3 text-[1.1875rem] font-bold leading-snug">{r.type_of_infection}</h3>}
      {r.population === 'paediatric' && <p className="label mt-1 !text-[0.6875rem] text-marker">Neonates and children</p>}
      <div className="mt-3 space-y-4">
        <Regimen title="First line" raw={r.first_line_raw} opts={r.first_line} high={high} drugs={drugs} allergy={allergy} />
        <Regimen title="Alternative first line" raw={r.alternative_raw} opts={r.alternatives} high={high} drugs={drugs} allergy={allergy} />
        {!high && r.drugs_mentioned.length > 0 && <div><p className="label !text-[0.75rem] text-muted">Drugs named in this row</p><Chips ids={r.drugs_mentioned} drugs={drugs} allergy={allergy} /></div>}
        {r.comments_raw && <div className="rounded-[8px] border-l-4 border-gold bg-gold-wash/40 p-3"><p className="label !text-[0.75rem] text-gold-ink">ICMR comments</p><p className="mt-1 whitespace-pre-line text-ink">{r.comments_raw}</p></div>}
      </div>

      {betaInFirst && (
        <p className="mt-4 flex gap-2 rounded-[8px] border border-red bg-red-wash p-3 text-[0.9375rem] text-red-deep">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{high ? 'The first line includes' : 'This row names'} a beta-lactam (marked). See the ICMR alternatives above. Discuss with your consultant if no ICMR alternative fits.</span>
        </p>
      )}

      {renal && r.drugs_mentioned.length > 0 && (
        <div className="mt-4 rounded-[8px] border border-rule-strong bg-paper p-3">
          <ul className="space-y-2 text-[0.9375rem]">
            {r.drugs_mentioned.map((id) => { const d = drugs[id]; if (!d) return null; return (
              <li key={id}>
                <span className="font-semibold">{d.name}: </span>
                {d.renal ? <>{d.renal} <span className="text-muted">Dose adjustment for kidney function (source: {d.renalSource ?? 'drug page'}), not part of the ICMR table.</span></>
                  : <Link href={`/ward/drugs/${id}`} className="font-semibold text-marker underline underline-offset-4">Check renal dosing</Link>}
              </li>
            ); })}
          </ul>
        </div>
      )}

      <LearnMore r={r} drugs={drugs} />
      {source}
    </article>
  );
}

const AWARE_MEANING: Record<string, string> = {
  Access: 'first choice for common infections, lower resistance potential',
  Watch: 'higher resistance potential, use only when needed',
  Reserve: 'last resort for multidrug-resistant infections',
};

/** Learn more: links to each drug page, WHO AWaRe meaning and ICMR's likely-organisms annexure. No reasoning of our own. */
function LearnMore({ r, drugs }: { r: AmrtgEntry; drugs: Record<string, WardDrug> }) {
  const ids = r.drugs_mentioned.filter((id) => drugs[id]);
  if (!ids.length && !r.annexure_url) return null;
  const groups = [...new Set(ids.map((id) => drugs[id].aware).filter((a): a is string => !!a && a in AWARE_MEANING))];
  return (
    <details className="mt-4 rounded-[8px] border border-rule-strong bg-paper p-3">
      <summary className="min-h-8 cursor-pointer font-semibold">Learn more about this recommendation</summary>
      <div className="mt-2 space-y-3 text-[0.9375rem]">
        {r.annexure_url && <p><a href={r.annexure_url} target="_blank" rel="noopener" className="font-semibold text-marker underline underline-offset-4">Likely organisms (ICMR annexure)</a></p>}
        {ids.length > 0 && (
          <div>
            <p className="text-ink-soft">Read the drug pages for spectrum, dosing, kidney adjustment and interactions:</p>
            <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {ids.map((id) => <li key={id}><Link href={`/ward/drugs/${id}`} className="font-semibold text-marker underline underline-offset-4">{drugs[id].name}</Link></li>)}
            </ul>
          </div>
        )}
        {groups.length > 0 && (
          <ul className="space-y-1 text-ink-soft">
            {groups.map((g) => <li key={g}><span className={cx('rounded-full px-1.5 text-[0.75rem] font-semibold', AWARE[g])}>{g}</span> WHO AWaRe: {AWARE_MEANING[g]}.</li>)}
          </ul>
        )}
        <p className="text-muted">This app does not add reasons of its own. The treating clinician decides.</p>
      </div>
    </details>
  );
}

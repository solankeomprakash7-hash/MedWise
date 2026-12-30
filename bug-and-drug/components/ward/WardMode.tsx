'use client';
/* Ward mode: chapter → syndrome → type of infection, every regimen read from ICMR AMRTG 2025 (data/amrtg-2025/entries.json).
   This file holds no drug, dose or regimen text. Nothing the user enters is saved or sent. */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, ChevronDown, ExternalLink, Flag, Lock, Search } from 'lucide-react';
import type { AmrtgEntry, AmrtgOption, WardDrug } from '@/lib/amrtg';
import { usePlan } from '@/lib/plan';
import { withBase } from '@/lib/base';
import { FREE_BEDSIDE, FREE_WARD_SYNDROMES } from '@/lib/access';
import { reportHref } from '@/lib/report';
import { findDrugs, matchSyndrome, type FinderDrug } from '@/lib/wardSearch';
import { Paywall } from '../account/Paywall';
import { DoseChart, Marked } from './Dose';
import { notePoints } from '@/lib/doseParts';

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');
const NOT_COVERED = 'Not covered in ICMR AMRTG 2025. Follow your hospital policy, local antibiogram and consultant.';
/** Quick picks: the most common ward syndromes, as AMRTG chapter.entry numbers. */
const QUICK = ['12.5', '5.2', '5.1', '3.4', '9.3', '2.3', '3.2', '4.7', '17.1', '9.7', '18.3', '4.2'];
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const AWARE: Record<string, string> = { Access: 'bg-green-wash text-green', Watch: 'bg-gold-wash text-gold-ink', Reserve: 'bg-red-wash text-red-deep' };

type Props = { entries: AmrtgEntry[]; drugs: Record<string, WardDrug>; checkedOn: string; finder: FinderDrug[]; email: string };

export function WardMode({ entries, drugs, checkedOn, finder, email }: Props) {
  const [q, setQ] = useState('');
  const plan = usePlan();
  const [sel, setSel] = useState<string | null>(null);
  const [openCh, setOpenCh] = useState<number | null>(null);
  // Not answered until someone taps: a pre-ticked "No" could hide an allergy.
  const [allergy, setAllergy] = useState<boolean | undefined>(undefined);
  const [renal, setRenal] = useState<boolean | undefined>(undefined);

  /** Syndromes (chapter.entry) in order, each with its rows. */
  const syndromes = useMemo(() => {
    const m = new Map<string, AmrtgEntry[]>();
    for (const e of entries) { const k = `${e.chapter_no}.${e.entry_no}`; if (!m.has(k)) m.set(k, []); m.get(k)!.push(e); }
    return m;
  }, [entries]);
  const chapters = useMemo(() => [...new Map(entries.map((e) => [e.chapter_no, e.chapter])).entries()], [entries]);
  const found = useMemo(() => [...syndromes.entries()].filter(([k, rows]) => matchSyndrome(q, k, rows.map((r) => `${r.chapter} ${r.syndrome} ${r.type_of_infection}`).join(' '))), [q, syndromes]);
  const foundDrugs = useMemo(() => findDrugs(q, finder), [q, finder]);
  const locked = (k: string) => plan.ready && !plan.pro && !FREE_WARD_SYNDROMES.includes(k);

  // The open infection lives in the address (/ward?s=5.2): links from other pages work, and the phone's Back button returns to the list.
  useEffect(() => {
    const read = () => { const k = new URLSearchParams(location.search).get('s'); show(k && syndromes.has(k) ? k : null); };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [syndromes]);
  /** A new infection is a new question: the last patient's allergy and kidney answers never carry over. */
  const show = (k: string | null) => { setSel(k); setAllergy(undefined); setRenal(undefined); };
  const open = (k: string | null) => {
    history.pushState(null, '', k ? `?s=${k}` : location.pathname);
    show(k);
    window.scrollTo({ top: 0 });
  };
  const rows = sel ? syndromes.get(sel) ?? [] : [];
  const head = rows[0];

  return (
    <div>
      {!sel ? (
        <div>
          <h1 className="text-[1.75rem] leading-tight sm:text-[2.5rem]">Your bedside reference</h1>
          <label className="relative mt-4 block">
            <span className="sr-only">Search an infection or a drug</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="CAP, UTI, mero, Monocef…" autoComplete="off"
              className="min-h-14 w-full rounded-[12px] border-2 border-rule-strong bg-cream-raised pl-12 pr-4 text-[1.0625rem] outline-none placeholder:text-muted focus:border-marker" />
          </label>
          <p className="mt-2 text-[0.9375rem] text-ink-soft">Type an infection for what ICMR 2025 recommends, or a drug for its one-screen card.</p>

          {q.trim() ? (
            <div aria-live="polite">
              {found.length > 0 && <><h2 className="mt-6 text-[1.125rem] font-bold">Infections</h2>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">{found.map(([k, r]) => <li key={k}><Pick k={k} rows={r} onPick={open} locked={locked(k)} /></li>)}</ul></>}
              {foundDrugs.length > 0 && <><h2 className="mt-6 text-[1.125rem] font-bold">Drugs</h2>
                <ul className="mt-2 divide-y divide-rule overflow-hidden rounded-[10px] border border-rule-strong">
                  {foundDrugs.map((d) => (
                    <li key={d.id}>
                      <Link href={`/ward/drugs/${d.id}`} className="flex min-h-12 items-center justify-between gap-3 bg-cream-raised px-4 py-2 hover:bg-paper">
                        <span><span className="font-semibold">{d.name}</span><span className="block text-[0.8125rem] text-muted">{d.cls}{d.brands.length > 0 && ` · ${d.brands.slice(0, 2).join(', ')}`}</span></span>
                        {plan.ready && !plan.pro && !FREE_BEDSIDE.includes(d.id) ? <Lock className="size-4 shrink-0 text-gold-ink" aria-label="Full plan" /> : <span aria-hidden className="text-marker">→</span>}
                      </Link>
                    </li>
                  ))}
                </ul></>}
              {!found.length && !foundDrugs.length && <p className="mt-4 rounded-[8px] border border-gold bg-gold-wash/60 p-4 font-medium">Nothing found for “{q.trim()}”. Try the full name of the infection or the generic name of the drug. If ICMR AMRTG 2025 does not cover it, follow your hospital policy, local antibiogram and consultant.</p>}
            </div>
          ) : (
            <>
              <h2 className="mt-7 text-[1.25rem]">Common on the ward</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {QUICK.filter((k) => syndromes.has(k)).map((k) => <li key={k}><Pick k={k} rows={syndromes.get(k)!} onPick={open} locked={locked(k)} /></li>)}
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
                        {[...syndromes.entries()].filter(([, r]) => r[0].chapter_no === n).map(([k, r]) => <li key={k}><Pick k={k} rows={r} onPick={open} locked={locked(k)} /></li>)}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : (
        <div>
          <button type="button" onClick={() => open(null)} className="inline-flex min-h-11 items-center gap-2 font-semibold text-marker">
            <ArrowLeft className="size-4" aria-hidden /> All infections
          </button>
          <p className="label mt-2 !text-[0.75rem] text-muted">Chapter {head.chapter_no}. {head.chapter}</p>
          <h1 className="text-[1.75rem] leading-tight">{head.syndrome}</h1>
          {!plan.pro && !FREE_WARD_SYNDROMES.includes(sel) ? (
            plan.ready ? <Paywall title="ICMR recommendation" body="Three common syndromes are free in Ward mode (community-acquired pneumonia, pyelonephritis and cystitis). This one, and every other ICMR AMRTG 2025 syndrome, is part of the full plan." signedIn={plan.signedIn} next="/ward" /> : <div className="mt-6 h-40 animate-pulse rounded-[14px] bg-paper" />
          ) : (<>

          <div className="mt-4 grid gap-3 rounded-[12px] border border-rule-strong bg-cream-raised p-4 sm:grid-cols-2">
            <fieldset>
              <legend className="font-semibold">Beta-lactam allergy?</legend>
              <div className="mt-2 flex gap-2"><Toggle on={allergy === true} onClick={() => setAllergy(true)}>Yes</Toggle><Toggle on={allergy === false} onClick={() => setAllergy(false)}>No</Toggle></div>
            </fieldset>
            <fieldset>
              <legend className="font-semibold">Kidney problem suspected?</legend>
              <div className="mt-2 flex gap-2"><Toggle on={renal === true} onClick={() => setRenal(true)}>Yes</Toggle><Toggle on={renal === false} onClick={() => setRenal(false)}>No</Toggle></div>
            </fieldset>
          </div>

          {rows.length > 2 && <p className="mt-6 text-[1.0625rem] font-semibold">Open the type that matches. <span className="font-normal text-muted">{rows.length} types in this guideline.</span></p>}

          <ul className="mt-4 space-y-3">
            {rows.map((r) => <li key={r.id} id={r.id} className="scroll-mt-24"><RowCard r={r} drugs={drugs} allergy={allergy === true} renal={renal === true} email={email} open={rows.length <= 2} /></li>)}
          </ul>
          </>)}
        </div>
      )}

      <p className="mt-10 text-[0.875rem] text-muted">Guideline data last checked: {fmtDate(checkedOn)}. Recommendations are reproduced from ICMR AMRTG 2025; drug cards come from each drug’s cited sources. Allergy and kidney answers are not saved or sent. Confirm with your local antibiogram, hospital policy and consultant.</p>
    </div>
  );
}

function Pick({ k, rows, onPick, locked }: { k: string; rows: AmrtgEntry[]; onPick: (k: string) => void; locked: boolean }) {
  return (
    <button type="button" onClick={() => onPick(k)}
      className="lift flex min-h-12 w-full items-center gap-3 rounded-[10px] border border-rule-strong bg-cream-raised px-4 py-3 text-left hover:border-ink">
      <span className="font-mono text-[0.875rem] text-muted">{k}</span>
      <span className="font-semibold leading-snug">{rows[0].syndrome}</span>
      {rows[0].population === 'paediatric' && <span className="label ml-auto rounded-full bg-paper px-2 py-0.5 !text-[0.625rem] text-muted">Neonates</span>}
      {locked && <Lock className={cx('size-4 shrink-0 text-gold-ink', rows[0].population !== 'paediatric' && 'ml-auto')} aria-label="Full plan" />}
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

/** One regimen cell: each parsed option as a dose chart; the ICMR text as written when the extract is not confident. */
function Regimen({ title, raw, opts, high, drugs, allergy }: { title: string; raw: string; opts: AmrtgOption[]; high: boolean; drugs: Record<string, WardDrug>; allergy: boolean }) {
  if (!raw.trim() || /^-+$/.test(raw.trim())) return null;
  const first = title === 'First line';
  const list = high && opts.length ? opts : [{ text: raw, drugs: [] as string[] }];
  return (
    <section className={cx('border-l-4 pl-4', first ? 'border-marker' : 'border-rule-strong')}>
      <h4 className={cx('text-[0.9375rem] font-bold', first ? 'text-marker' : 'text-ink-soft')}>{title}</h4>
      <ol className="mt-1.5 space-y-3">
        {list.map((o, i) => (
          <li key={i}>
            {i > 0 && <p className="mb-3 flex items-center gap-3 text-[0.9375rem] font-bold text-ink-soft"><span className="h-px flex-1 bg-rule-strong" aria-hidden />or<span className="h-px flex-1 bg-rule-strong" aria-hidden /></p>}
            <DoseChart text={o.text} />
            <Chips ids={o.drugs} drugs={drugs} allergy={allergy} />
          </li>
        ))}
      </ol>
    </section>
  );
}

/** ICMR's comments as short points. The first four show when there are more than six; the rest are one tap away and the button says how many. */
function Notes({ raw }: { raw: string }) {
  const [all, setAll] = useState(false);
  const pts = notePoints(raw);
  if (!pts.length) return null;
  const more = pts.length > 6 ? pts.length - 4 : 0;
  return (
    <section className="rounded-[10px] bg-gold-wash/50 p-4">
      <h4 className="text-[0.9375rem] font-bold text-gold-ink">ICMR comments</h4>
      <ul className="mt-2 space-y-2">
        {(more && !all ? pts.slice(0, 4) : pts).map((p, i) => <li key={i} className="flex gap-2.5 leading-snug"><span aria-hidden className="mt-[0.5em] size-1.5 shrink-0 rounded-full bg-gold" /><span className="min-w-0"><Marked text={p} /></span></li>)}
      </ul>
      {more > 0 && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-1 min-h-11 font-semibold text-gold-ink underline underline-offset-4">{all ? 'Show fewer' : `Show ${more} more comments`}</button>}
    </section>
  );
}

function RowCard({ r, drugs, allergy, renal, email, open }: { r: AmrtgEntry; drugs: Record<string, WardDrug>; allergy: boolean; renal: boolean; email: string; open: boolean }) {
  const high = r.parse_confidence === 'high';
  const noTable = !r.first_line_raw && !r.alternative_raw && !r.comments_raw;
  const firstDrugs = high ? r.first_line.flatMap((o) => o.drugs) : r.drugs_mentioned;
  const betaInFirst = allergy && firstDrugs.some((d) => drugs[d]?.betaLactam);
  const source = (
    <p className="mt-4 flex flex-wrap items-center gap-x-4 border-t border-rule pt-2 text-[0.875rem] text-muted">
      <a href={r.source_url} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1 font-semibold text-marker underline underline-offset-4">ICMR AMRTG 2025, {r.chapter_no}.{r.entry_no}<ExternalLink className="size-3.5" aria-hidden /></a>
      <a href={reportHref(email, `Ward mode ${r.id} ${r.syndrome}`) || withBase('/contact')} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink-soft underline underline-offset-4"><Flag className="size-3.5" aria-hidden />Report an error</a>
      <span className="basis-full">Accessed on {fmtDate(r.accessed_on)}</span>
    </p>
  );
  if (noTable) return (
    <article className="rounded-[12px] border border-rule-strong bg-cream-raised p-5">
      <p className="rounded-[8px] border border-gold bg-gold-wash/60 p-3 font-medium">{NOT_COVERED}</p>
      <p className="mt-2 text-[0.9375rem] text-ink-soft">The ICMR page for this syndrome has no treatment table. It may point to another national guideline; open it to read.</p>
      {source}
    </article>
  );
  const preview = high ? [...new Set(firstDrugs)].map((id) => drugs[id]?.name).filter(Boolean).join(', ') : '';
  return (
    <details open={open} className="group rounded-[12px] border border-rule-strong bg-cream-raised">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-[1.125rem] font-bold leading-snug">{r.type_of_infection.replace(/\s+/g, ' ').trim() || r.syndrome}</span>
          {r.population === 'paediatric' && <span className="block text-[0.875rem] font-semibold text-marker">Neonates and children</span>}
          {preview && <span className="mt-0.5 block text-[0.9375rem] leading-snug text-ink-soft group-open:hidden">First line: {preview}</span>}
          {betaInFirst && <span className="mt-1 flex items-center gap-1.5 text-[0.875rem] font-semibold text-red-deep group-open:hidden"><AlertTriangle className="size-4 shrink-0" aria-hidden />{high ? 'First line includes a beta-lactam' : 'Names a beta-lactam'}</span>}
        </span>
        <ChevronDown className="size-5 shrink-0 text-ink-soft transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="border-t border-rule px-4 pb-3 pt-4">
      {betaInFirst && (
        <p className="mb-4 flex gap-2 rounded-[8px] border border-red bg-red-wash p-3 text-[0.9375rem] text-red-deep">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{high ? 'The first line includes' : 'This row names'} a beta-lactam (marked). See the ICMR alternatives below. Discuss with your consultant if no ICMR alternative fits.</span>
        </p>
      )}
      <div className="space-y-5">
        <Regimen title="First line" raw={r.first_line_raw} opts={r.first_line} high={high} drugs={drugs} allergy={allergy} />
        <Regimen title="Alternative first line" raw={r.alternative_raw} opts={r.alternatives} high={high} drugs={drugs} allergy={allergy} />
        {!high && r.drugs_mentioned.length > 0 && <div><p className="text-[0.875rem] text-muted">Shown exactly as written by ICMR. Drugs named here:</p><Chips ids={r.drugs_mentioned} drugs={drugs} allergy={allergy} /></div>}
        <Notes raw={r.comments_raw} />
      </div>

      {renal && r.drugs_mentioned.length > 0 && (
        <div className="mt-4 rounded-[10px] bg-paper p-4">
          <h4 className="text-[0.9375rem] font-bold">Kidney changes</h4>
          <p className="text-[0.875rem] text-muted">From each drug’s own source, not part of the ICMR table.</p>
          <ul className="mt-2 divide-y divide-rule-strong text-[0.9375rem]">
            {r.drugs_mentioned.map((id) => { const d = drugs[id]; if (!d) return null; return (
              <li key={id} className="py-2.5">
                <p className="flex flex-wrap items-center justify-between gap-x-3 font-bold">{d.name}{d.calc && <Link href={`/reference/drugs/${id}#calc`} className="inline-flex min-h-9 items-center font-semibold text-marker underline underline-offset-4">Calculate</Link>}</p>
                <p className="leading-snug">{d.renal ?? 'No kidney information on its page.'} {d.renal && <span className="text-muted">({d.renalSource ?? 'drug page'})</span>}</p>
              </li>
            ); })}
          </ul>
        </div>
      )}

      <LearnMore r={r} drugs={drugs} />
      {source}
      </div>
    </details>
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
    <details className="mt-4 rounded-[10px] bg-paper px-4 py-2">
      <summary className="min-h-9 py-1.5 cursor-pointer font-semibold">Learn more</summary>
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

'use client';
/* Ward mode: chapter → syndrome → type of infection, every regimen read from ICMR AMRTG 2025 (data/amrtg-2025/entries.json).
   This file holds no drug, dose or regimen text. Nothing the user enters is saved or sent. */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, ChevronDown, ChevronRight, ExternalLink, Flag, Lock, Search } from 'lucide-react';
import type { AmrtgEntry, AmrtgOption, WardDrug } from '@/lib/amrtg';
import { usePlan } from '@/lib/plan';
import { withBase } from '@/lib/base';
import { FREE_BEDSIDE, FREE_WARD_SYNDROMES } from '@/lib/access';
import { reportHref } from '@/lib/report';
import { findDrugs, matchSyndrome, type FinderDrug } from '@/lib/wardSearch';
import { Paywall } from '../account/Paywall';
import { DoseChart, Marked } from './Dose';
import { WardIcon } from './WardIcon';
import { notePoints } from '@/lib/doseParts';

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');
const NOT_COVERED = 'Not covered in ICMR AMRTG 2025. Follow your hospital policy, local antibiogram and consultant.';
/** Quick picks: the most common ward syndromes, as AMRTG chapter.entry numbers with the short name on the tile. */
const QUICK: [string, string][] = [['12.5', 'Community pneumonia'], ['5.2', 'Pyelonephritis'], ['5.1', 'Cystitis'], ['3.4', 'Sepsis'], ['9.3', 'Cellulitis'], ['2.3', 'Meningitis'], ['3.2', 'Enteric fever'], ['4.7', 'Peritonitis'], ['17.1', 'Febrile neutropenia'], ['9.7', 'Diabetic foot'], ['18.3', 'HAP and VAP'], ['4.2', 'Gastroenteritis']];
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
          <h1 className="font-title text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.015em] sm:text-[2.75rem]">Your bedside reference</h1>
          <div className="sticky top-[calc(var(--header-h,64px)+4px)] z-20 -mx-1 mt-3 rounded-[18px] bg-cream/90 p-1 backdrop-blur">
          <label className="relative block">
            <span className="sr-only">Search an infection or a drug</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Infection or drug: CAP, UTI, mero" autoComplete="off" enterKeyHint="search"
              className="min-h-14 w-full rounded-[16px] border border-rule-strong bg-cream-raised pl-12 pr-4 text-[1.0625rem] outline-none placeholder:text-muted focus:border-marker" />
          </label>
          </div>

          {q.trim() ? (
            <div aria-live="polite">
              {found.length > 0 && <><h2 className="mt-6 text-[1.125rem] font-bold">Infections</h2>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">{found.map(([k, r]) => <li key={k}><Pick k={k} rows={r} onPick={open} locked={locked(k)} /></li>)}</ul></>}
              {foundDrugs.length > 0 && <><h2 className="mt-6 text-[1.125rem] font-bold">Drugs</h2>
                <ul className="mt-2 divide-y divide-rule overflow-hidden rounded-[16px] bg-cream-raised">
                  {foundDrugs.map((d) => (
                    <li key={d.id}>
                      <Link href={`/ward/drugs/${d.id}`} className="press flex min-h-16 items-center gap-3 px-3.5 py-2.5 hover:bg-paper">
                        <WardIcon id="drug" />
                        <span className="min-w-0 flex-1"><span className="font-semibold">{d.name}</span><span className="block text-[0.8125rem] text-muted">{d.cls}{d.brands.length > 0 && ` · ${d.brands.slice(0, 2).join(', ')}`}</span></span>
                        {plan.ready && !plan.pro && !FREE_BEDSIDE.includes(d.id) ? <Lock className="size-4 shrink-0 text-gold-ink" aria-label="Pro" /> : <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />}
                      </Link>
                    </li>
                  ))}
                </ul></>}
              {!found.length && !foundDrugs.length && <p className="mt-4 rounded-[8px] border border-gold bg-gold-wash/60 p-4 font-medium">Nothing found for “{q.trim()}”. Try the full name of the infection or the generic name of the drug. If ICMR AMRTG 2025 does not cover it, follow your hospital policy, local antibiogram and consultant.</p>}
            </div>
          ) : (
            <>
              <h2 className="mt-6 text-[1.125rem] font-bold">Common infections</h2>
              <ul className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {QUICK.filter(([k]) => syndromes.has(k)).map(([k, name]) => (
                  <li key={k}>
                    <button type="button" onClick={() => open(k)} className="press relative flex h-full min-h-[6.75rem] w-full flex-col items-start justify-between gap-2.5 rounded-[18px] bg-cream-raised p-3.5 text-left hover:bg-paper">
                      <WardIcon id={k} />
                      <span className="font-bold leading-tight">{name}</span>
                      {locked(k) && <Lock className="absolute right-3.5 top-3.5 size-4 text-gold" aria-label="Pro" />}
                    </button>
                  </li>
                ))}
              </ul>
              <h2 className="mt-8 text-[1.125rem] font-bold">Common drugs</h2>
              <ul className="-mx-5 mt-2.5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
                {FREE_BEDSIDE.map((id) => finder.find((d) => d.id === id)).filter((d) => !!d).map((d) => (
                  <li key={d.id} className="shrink-0"><Link href={`/ward/drugs/${d.id}`} className="press inline-flex min-h-11 items-center rounded-full bg-cream-raised px-4 font-semibold hover:bg-paper">{d.name}</Link></li>
                ))}
              </ul>
              <h2 className="mt-8 text-[1.125rem] font-bold">All infections by body system</h2>
              <ul className="mt-2.5 divide-y divide-rule overflow-hidden rounded-[18px] bg-cream-raised">
                {chapters.map(([n, name]) => (
                  <li key={n}>
                    <button type="button" aria-expanded={openCh === n} onClick={() => setOpenCh(openCh === n ? null : n)}
                      className="press flex min-h-16 w-full items-center gap-3 px-3.5 py-2.5 text-left font-semibold leading-snug">
                      <WardIcon id={n} /><span className="min-w-0 flex-1">{name}</span>
                      <ChevronDown aria-hidden className={cx('size-5 shrink-0 text-muted transition-transform', openCh === n && 'rotate-180')} />
                    </button>
                    {openCh === n && (
                      <ul className="grid gap-2 px-3.5 pb-4 sm:grid-cols-2">
                        {[...syndromes.entries()].filter(([, r]) => r[0].chapter_no === n).map(([k, r]) => <li key={k}><Pick k={k} rows={r} onPick={open} locked={locked(k)} inset /></li>)}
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
          <div className="mt-1 flex items-center gap-3.5">
            <WardIcon id={sel} className="size-12" />
            <div className="min-w-0"><p className="text-[0.875rem] text-muted">{head.chapter}</p>
            <h1 className="font-title text-[1.625rem] font-extrabold leading-[1.08] tracking-[-0.01em] sm:text-[2.25rem]">{head.syndrome}</h1></div>
          </div>
          {!plan.pro && !FREE_WARD_SYNDROMES.includes(sel) ? (
            plan.ready ? <Paywall title="ICMR recommendation" body="Three common syndromes are free in Ward mode (community-acquired pneumonia, pyelonephritis and cystitis). This one, and every other ICMR AMRTG 2025 syndrome, is part of Pro." signedIn={plan.signedIn} next="/ward" /> : <div className="mt-6 h-40 animate-pulse rounded-[14px] bg-paper" />
          ) : (<>

          <div className="mt-4 divide-y divide-rule rounded-[18px] bg-cream-raised px-4 sm:grid sm:grid-cols-2 sm:gap-8 sm:divide-y-0">
            <Ask label="Beta-lactam allergy?" value={allergy} set={setAllergy} />
            <Ask label="Suspected renal failure or raised creatinine?" value={renal} set={setRenal} />
          </div>

          {rows.length > 2 && <p className="mt-6 text-[1.0625rem] font-semibold">Open the type that matches. <span className="font-normal text-muted">{rows.length} types in this guideline.</span></p>}

          <ul className="mt-4 space-y-3">
            {rows.map((r) => <li key={r.id} id={r.id} className="scroll-mt-24"><RowCard r={r} drugs={drugs} allergy={allergy === true} renal={renal === true} email={email} open={rows.length <= 2} /></li>)}
          </ul>
          </>)}
        </div>
      )}

      <p className="mt-10 text-[0.875rem] text-muted">Guideline data last checked: {fmtDate(checkedOn)}. Recommendations are reproduced from ICMR AMRTG 2025; drug cards come from each drug’s cited sources. Allergy and creatinine answers are not saved or sent. Confirm with your local antibiogram, hospital policy and consultant.</p>
    </div>
  );
}

function Pick({ k, rows, onPick, locked, inset }: { k: string; rows: AmrtgEntry[]; onPick: (k: string) => void; locked: boolean; /** Inside a chapter: no icon, a shade lighter. */ inset?: boolean }) {
  return (
    <button type="button" onClick={() => onPick(k)}
      className={cx('press flex min-h-14 w-full items-center gap-3 rounded-[14px] px-3.5 py-2.5 text-left', inset ? 'bg-paper' : 'bg-cream-raised hover:bg-paper')}>
      {!inset && <WardIcon id={k} />}
      <span className="min-w-0 flex-1"><span className="block font-semibold leading-snug">{rows[0].syndrome}</span>
        <span className="block text-[0.8125rem] text-muted">{rows[0].population === 'paediatric' ? 'Neonates, ' : ''}ICMR {k}</span></span>
      {locked ? <Lock className="size-4 shrink-0 text-gold" aria-label="Pro" /> : <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />}
    </button>
  );
}

/** A yes/no question on one line. Neither side is chosen until someone taps. */
function Ask({ label, value, set }: { label: string; value: boolean | undefined; set: (v: boolean) => void }) {
  return (
    <fieldset className="flex items-center justify-between gap-3 py-2.5">
      <legend className="float-left mr-auto flex-1 font-semibold leading-snug">{label}</legend>
      <div className="flex shrink-0 rounded-full bg-paper p-1">
        {([[true, 'Yes'], [false, 'No']] as const).map(([v, t]) => (
          <button key={t} type="button" aria-pressed={value === v} onClick={() => set(v)}
            className={cx('min-h-11 min-w-14 rounded-full px-4 font-semibold transition-colors', value === v ? 'bg-marker text-cream' : 'text-ink')}>{t}</button>
        ))}
      </div>
    </fieldset>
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
          <Link key={id} href={`/ward/drugs/${id}`} className={cx('inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 text-[0.8125rem] font-semibold', warn ? 'border-red bg-red-wash text-red-deep' : 'border-transparent bg-paper hover:border-ink')}>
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
    <details open={open} className="group rounded-[18px] bg-cream-raised">
      <summary className="press flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-[18px] px-4 py-3 [&::-webkit-details-marker]:hidden">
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
          <h4 className="text-[0.9375rem] font-bold">Dose changes in renal impairment</h4>
          <p className="text-[0.875rem] text-muted">From each drug’s own source, not part of the ICMR table.</p>
          <ul className="mt-2 divide-y divide-rule-strong text-[0.9375rem]">
            {r.drugs_mentioned.map((id) => { const d = drugs[id]; if (!d) return null; return (
              <li key={id} className="py-2.5">
                <p className="flex flex-wrap items-center justify-between gap-x-3 font-bold">{d.name}{d.calc && <Link href={`/reference/drugs/${id}#calc`} className="inline-flex min-h-9 items-center font-semibold text-marker underline underline-offset-4">Calculate</Link>}</p>
                <p className="leading-snug">{d.renal ?? 'No renal dose information on its page.'} {d.renal && <span className="text-muted">({d.renalSource ?? 'drug page'})</span>}</p>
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

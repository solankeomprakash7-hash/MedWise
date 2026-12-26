'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import type { CompareDrug } from '@/lib/compare';
import { withBase } from '@/lib/base';
import { useQuota } from '@/lib/quota';
import { FREE_SEARCHES_PER_DAY } from '@/lib/access';
import { Paywall } from '../account/Paywall';

/* Two antibiotics side by side: when to pick which, what only one covers, then dose, kidney, pregnancy, side effects and interactions.
   Every line is read from the two drug pages; the "which to choose" points are rules applied to that data, never free text. */
const PAIRS: [string, string][] = [
  ['azithromycin', 'clarithromycin'], ['ceftriaxone', 'cefotaxime'], ['piperacillin-tazobactam', 'meropenem'],
  ['vancomycin', 'linezolid'], ['amoxicillin-clavulanate', 'cefuroxime'], ['ciprofloxacin', 'levofloxacin'],
  ['doxycycline', 'azithromycin'], ['colistin', 'polymyxin-b'], ['meropenem', 'ertapenem'],
];
const AWARE_RANK: Record<string, number> = { Access: 0, Watch: 1, Reserve: 2 };
const OK = new Set(['preferred', 'active']);
const V = { yes: 'Covers', partly: 'Partly', no: 'No', unknown: '–' } as const;
const VCLS = { yes: 'text-green', partly: 'text-gold-ink', no: 'text-red-deep', unknown: 'text-muted' } as const;

export function DrugCompare() {
  const [all, setAll] = useState<CompareDrug[] | null>(null);
  const [a, setA] = useState('azithromycin');
  const [b, setB] = useState('clarithromycin');
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get('a')) setA(q.get('a')!);
    if (q.get('b')) setB(q.get('b')!);
    fetch(withBase('/compare-data.json')).then((r) => r.json()).then(setAll).catch(() => setAll([]));
  }, []);
  useEffect(() => { history.replaceState(null, '', `?a=${a}&b=${b}`); }, [a, b]);
  const A = all?.find((d) => d.id === a), B = all?.find((d) => d.id === b);
  const isExample = a === PAIRS[0][0] && b === PAIRS[0][1];
  const quota = useQuota('compare', A && B && !isExample ? [a, b].sort().join('+') : null);

  const pick = (set: (v: string) => void, current: string) => (
    <select value={current} onChange={(e) => set(e.target.value)} className="min-h-12 w-full rounded-[10px] border border-rule-strong bg-cream-raised px-3 text-[1rem] font-semibold">
      {all?.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
    </select>
  );

  return (
    <div>
      <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        {all ? pick(setA, a) : <div className="h-12 animate-pulse rounded-[10px] bg-paper" />}
        <button type="button" onClick={() => { setA(b); setB(a); }} aria-label="Swap the two drugs" className="grid size-11 place-items-center rounded-full border border-rule-strong text-marker hover:bg-paper"><ArrowLeftRight className="size-5" /></button>
        {all ? pick(setB, b) : <div className="h-12 animate-pulse rounded-[10px] bg-paper" />}
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {PAIRS.map(([x, y]) => (
          <button key={x + y} type="button" onClick={() => { setA(x); setB(y); }} className={`min-h-10 shrink-0 rounded-full border px-3 text-[0.875rem] ${x === a && y === b ? 'border-marker bg-marker text-cream' : 'border-rule-strong hover:border-ink'}`}>
            {all?.find((d) => d.id === x)?.name ?? x} vs {all?.find((d) => d.id === y)?.name ?? y}
          </button>
        ))}
      </div>
      {A && B && a !== b && (quota.allowed || isExample ? <Result A={A} B={B} /> : (
        <Paywall title="Free comparisons used for today" body={`You have used today's ${FREE_SEARCHES_PER_DAY} free comparisons. Azithromycin vs clarithromycin stays open, the rest come back tomorrow, or get unlimited comparisons with the full plan.`} signedIn={quota.signedIn} />
      ))}
      {a === b && <p className="mt-6 text-ink-soft">Pick two different drugs.</p>}
    </div>
  );
}

function Result({ A, B }: { A: CompareDrug; B: CompareDrug }) {
  const choose = useMemo(() => {
    const out: string[] = [];
    const ra = AWARE_RANK[A.aware], rb = AWARE_RANK[B.aware];
    if (ra !== undefined && rb !== undefined && ra !== rb) {
      const [lo, hi] = ra < rb ? [A, B] : [B, A];
      out.push(`${lo.name} is WHO ${lo.aware}; ${hi.name} is ${hi.aware}. When both cover the infection, start with ${lo.name} and keep ${hi.name} for when it is needed (WHO AWaRe).`);
    }
    for (const [x, y] of [[A, B], [B, A]] as const) {
      const only = x.must.filter((k, i) => k.verdict === 'yes' && y.must[i]?.verdict === 'no').map((k) => k.label);
      if (only.length) out.push(`Pick ${x.name} when you need ${only.join(', ')}: ${y.name} does not cover ${only.length > 1 ? 'them' : 'it'}.`);
      const better = x.must.filter((k, i) => k.verdict === 'yes' && y.must[i]?.verdict === 'partly').map((k) => k.label);
      if (better.length) out.push(`${x.name} is more reliable for ${better.join(', ')}; ${y.name} covers ${better.length > 1 ? 'them' : 'it'} only partly.`);
    }
    for (const [x, y] of [[A, B], [B, A]] as const) {
      if (x.routes.includes('Oral') && !y.routes.includes('Oral')) out.push(`${x.name} can be given by mouth; ${y.name} cannot. That matters for step-down and outpatients.`);
    }
    // Pregnancy: only when one drug page calls it safe or first choice and the other says avoid.
    const preg = (t: string) => /avoid|contraindicat|do not use|not recommended/i.test(t) ? 'avoid' : /safe|of choice|compatible|acceptable/i.test(t) ? 'ok' : '';
    const pa = preg(A.pregnancy), pb = preg(B.pregnancy);
    if (pa && pb && pa !== pb) {
      const [ok, no] = pa === 'ok' ? [A, B] : [B, A];
      out.push(`In pregnancy, prefer ${ok.name}. ${no.name}: ${no.pregnancy.split(/(?<=[.;])\s/)[0].replace(/;$/, '.')}`);
    }
    if (A.freq && B.freq && A.freq !== B.freq && /once/.test(A.freq + B.freq)) out.push(`${A.name} is usually given ${A.freq}; ${B.name} ${B.freq}. Fewer doses help adherence and nursing time.`);
    if (Math.abs(A.interactions.length - B.interactions.length) >= 2) {
      const [few, many] = A.interactions.length < B.interactions.length ? [A, B] : [B, A];
      out.push(`${many.name} has more important interactions (${many.interactions.length} vs ${few.interactions.length}); check the medicine list before you start it.`);
    }
    return out;
  }, [A, B]);

  const diff = useMemo(() => {
    const onlyA: string[] = [], onlyB: string[] = [];
    for (const [id, x] of Object.entries(A.orgs)) {
      const y = B.orgs[id];
      if (!y) continue;
      if (OK.has(x.r) && y.r === 'not_active') onlyA.push(x.short);
      if (OK.has(y.r) && x.r === 'not_active') onlyB.push(y.short);
    }
    return { onlyA, onlyB };
  }, [A, B]);

  const Tag = ({ d, n }: { d: CompareDrug; n: 1 | 2 }) => (
    <Link href={`/reference/drugs/${d.id}`} className={`inline-flex items-center gap-1.5 font-semibold underline underline-offset-4 ${n === 1 ? 'text-marker' : 'text-agar-deep'}`}>
      <span aria-hidden className={`grid size-5 place-items-center rounded-full text-[0.6875rem] text-cream ${n === 1 ? 'bg-marker' : 'bg-agar-deep'}`}>{n === 1 ? 'A' : 'B'}</span>{d.name}
    </Link>
  );
  const Row = ({ label, a, b }: { label: string; a: React.ReactNode; b: React.ReactNode }) => (
    <div className="border-b border-rule py-3">
      <p className="label !text-[0.75rem] text-muted">{label}</p>
      <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
        <div><span className="mr-1.5 font-semibold text-marker sm:hidden">A</span>{a}</div>
        <div><span className="mr-1.5 font-semibold text-agar-deep sm:hidden">B</span>{b}</div>
      </div>
    </div>
  );
  const list = (x: string[], n: number) => <ul className="space-y-1">{x.slice(0, n).map((t) => <li key={t}>{t}</li>)}</ul>;
  const names = (x: string[]) => x.length > 12 ? `${x.slice(0, 12).join(', ')} and ${x.length - 12} more` : x.join(', ');

  return (
    <div className="mt-6">
      <div className="grid gap-3 sm:grid-cols-2">
        {[A, B].map((d, i) => (
          <div key={d.id} className="rounded-[12px] border border-rule-strong bg-cream-raised p-4">
            <Tag d={d} n={(i + 1) as 1 | 2} />
            <p className="mt-1 text-[0.9375rem] text-ink-soft">{d.cls} · WHO {d.aware} · {d.routes.join(', ')}</p>
            <p className="mt-2 text-[0.9375rem] leading-snug">{d.summary}</p>
          </div>
        ))}
      </div>

      <section className="mt-6 rounded-[14px] border-2 border-marker/40 bg-paper/60 p-4 sm:p-5">
        <h2 className="font-display text-[1.25rem] font-bold">Which to choose</h2>
        {choose.length ? (
          <ul className="mt-2 list-disc space-y-2 pl-5 text-[1rem] leading-snug">{choose.map((c) => <li key={c}>{c}</li>)}</ul>
        ) : (
          <p className="mt-2 text-[1rem] leading-snug">Same WHO group, same key coverage and both {A.routes.includes('Oral') ? 'oral' : 'injectable'}: the choice comes down to dose schedule, side effects, interactions and pregnancy, set out below.</p>
        )}
        <p className="mt-3 text-[0.8125rem] text-muted">Your local antibiogram and the patient in front of you come first.</p>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-[1.25rem] font-bold">Coverage side by side</h2>
        <div className="mt-2 overflow-hidden rounded-[12px] border border-rule">
          <table className="w-full text-[0.9375rem]">
            <thead className="bg-paper text-left"><tr><th className="p-2 font-semibold">Group</th><th className="p-2 text-marker">A</th><th className="p-2 text-agar-deep">B</th></tr></thead>
            <tbody>
              {A.must.map((k, i) => {
                const vb = B.must[i]?.verdict ?? 'unknown';
                return (
                  <tr key={k.label} className={`border-t border-rule ${k.verdict !== vb ? 'bg-gold-wash/40' : ''}`}>
                    <td className="p-2">{k.label}</td>
                    <td className={`p-2 font-semibold ${VCLS[k.verdict]}`}>{V[k.verdict]}</td>
                    <td className={`p-2 font-semibold ${VCLS[vb]}`}>{V[vb]}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-1 text-[0.8125rem] text-muted">Highlighted rows are where they differ.</p>
        {(diff.onlyA.length > 0 || diff.onlyB.length > 0) && (
          <div className="mt-3 space-y-2 text-[0.9375rem]">
            {diff.onlyA.length > 0 && <p><b className="text-marker">Only {A.name} works on:</b> {names(diff.onlyA)}.</p>}
            {diff.onlyB.length > 0 && <p><b className="text-agar-deep">Only {B.name} works on:</b> {names(diff.onlyB)}.</p>}
          </div>
        )}
      </section>

      <section className="mt-6">
        <h2 className="font-display text-[1.25rem] font-bold">Dose, safety and practicalities</h2>
        <div className="mt-1 hidden gap-3 sm:grid sm:grid-cols-2"><Tag d={A} n={1} /><Tag d={B} n={2} /></div>
        <Row label="Adult dose" a={<><b>{A.dose}</b>{A.doseHead && <span className="block text-[0.875rem] text-muted">{A.doseHead}</span>}</>} b={<><b>{B.dose}</b>{B.doseHead && <span className="block text-[0.875rem] text-muted">{B.doseHead}</span>}</>} />
        <Row label="Kidney" a={A.renal} b={B.renal} />
        <Row label="Liver" a={A.hepatic} b={B.hepatic} />
        <Row label="Pregnancy and breastfeeding" a={A.pregnancy} b={B.pregnancy} />
        <Row label="Main side effects" a={A.tox.slice(0, 5).join(' · ')} b={B.tox.slice(0, 5).join(' · ')} />
        <Row label="Key interactions" a={list(A.interactions, 4)} b={list(B.interactions, 4)} />
        <Row label="Monitor" a={list(A.monitoring, 3)} b={list(B.monitoring, 3)} />
        {(A.quirks.length > 0 || B.quirks.length > 0) && <Row label="Watch out" a={list(A.quirks, 2)} b={list(B.quirks, 2)} />}
      </section>
      <p className="mt-6 text-[0.8125rem] text-muted">From each drug&apos;s page and the Spectrum Matrix. For education only. Follow your local antibiogram, hospital policy and treating consultant.</p>
    </div>
  );
}

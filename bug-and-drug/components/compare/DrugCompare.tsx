'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Check, ChevronDown, Minus, X } from 'lucide-react';
import { Glow } from '../drugPage';
import { Container } from '../ui';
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
const V = { yes: ['Covers', 'bg-green-wash text-green'], partly: ['Partly', 'bg-gold-wash text-gold-ink'], no: ['No', 'bg-red-wash text-red-deep'], unknown: ['–', 'text-muted'] } as const;
const VI = { yes: Check, partly: Minus, no: X, unknown: null } as const;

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

  const card = (d: CompareDrug | undefined, value: string, set: (v: string) => void, n: 'A' | 'B') => {
    const known = d?.must.filter((k) => k.verdict !== 'unknown') ?? [];
    return (
      <Glow className={`h-full border-t-4 !p-3.5 sm:!p-5 ${n === 'A' ? '!border-t-marker-light' : '!border-t-agar'}`}>
        <div className="relative">
          <span aria-hidden className={`flex items-center gap-1 text-bench-muted ${n === 'B' ? 'flex-row-reverse' : ''}`}><span className={`grid size-6 place-items-center rounded-full text-[0.8125rem] font-bold text-[#16181b] ${n === 'A' ? 'bg-marker-light' : 'bg-agar'}`}>{n}</span><ChevronDown className="size-5" /></span>
          <span className="mt-3 block min-h-[2.75rem] hyphens-auto font-title text-[1.1875rem] font-extrabold leading-[1.1] [overflow-wrap:break-word] sm:text-[1.875rem]">{d?.name ?? '…'}</span>
          {/* The whole name is the control: the phone's own list opens on tap. */}
          <select aria-label={`Drug ${n}`} value={value} onChange={(e) => set(e.target.value)} className="absolute inset-0 size-full cursor-pointer appearance-none rounded-[10px] bg-transparent text-[1rem] opacity-0 focus-visible:opacity-20">
            {all?.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </div>
        {d && (
          <>
            <p className="mt-1.5 text-[0.875rem] leading-snug text-bench-muted">{d.cls}</p>
            <p className="mt-2 flex flex-wrap gap-1.5 text-[0.8125rem] font-semibold"><span className="rounded-full border border-bench-rule px-2 py-0.5">WHO {d.aware}</span><span className="rounded-full border border-bench-rule px-2 py-0.5">{d.routes.join(', ')}</span></p>
            {known.length > 0 && <p className="mt-3 border-t border-bench-rule pt-3 text-[0.875rem] leading-tight text-bench-muted"><span className="font-display text-[1.875rem] font-black leading-none tabular-nums text-bench-ink">{known.filter((k) => k.verdict === 'yes').length}</span> of {known.length} key bug groups reliably covered</p>}
          </>
        )}
      </Glow>
    );
  };

  return (
    <>
      <section className="border-b border-bench-rule bg-bench pb-7 text-bench-ink sm:pb-10">
        <Container>
          <div className="relative grid grid-cols-2 gap-2.5 sm:gap-5">
            {card(A, a, setA, 'A')}
            {card(B, b, setB, 'B')}
            <button type="button" onClick={() => { setA(b); setB(a); }} aria-label="Swap the two drugs" className="absolute left-1/2 top-3 grid size-11 -translate-x-1/2 place-items-center rounded-full border-4 border-bench bg-bench-ink text-[#16181b] transition-transform active:scale-90"><ArrowLeftRight className="size-4" /></button>
          </div>
          <p className="mt-5 text-[0.9375rem] font-semibold text-bench-muted">Often compared</p>
          <div className="-mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
            {PAIRS.map(([x, y]) => (
              <button key={x + y} type="button" aria-pressed={x === a && y === b} onClick={() => { setA(x); setB(y); }} className={`min-h-11 shrink-0 rounded-full px-4 text-[0.9375rem] font-semibold ${x === a && y === b ? 'bg-agar text-[#16181b]' : 'bg-bench-raised text-bench-ink hover:text-agar'}`}>
                {all?.find((d) => d.id === x)?.name ?? x} vs {all?.find((d) => d.id === y)?.name ?? y}
              </button>
            ))}
          </div>
        </Container>
      </section>
      <Container className="pb-16 pt-7">
        {!all && <div aria-busy className="h-48 animate-pulse rounded-[16px] bg-paper" />}
        {all?.length === 0 && <p className="bento p-5">The comparison did not load. Check your internet and reload the page.</p>}
        {A && B && a !== b && (quota.allowed || isExample ? <Result key={a + b} A={A} B={B} /> : (
          <Paywall title="Free comparisons used for today" body={`You have used today's ${FREE_SEARCHES_PER_DAY} free comparisons. Azithromycin vs clarithromycin stays open, the rest come back tomorrow, or get unlimited comparisons with Pro.`} signedIn={quota.signedIn} />
        ))}
        {a === b && <p className="bento p-5">Pick two different drugs.</p>}
      </Container>
    </>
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

  const Side = ({ d, n, children }: { d: CompareDrug; n: 'A' | 'B'; children: React.ReactNode }) => (
    <div className={`border-l-4 pl-3.5 ${n === 'A' ? 'border-marker' : 'border-agar-deep'}`}>
      <p className={`text-[0.875rem] font-bold ${n === 'A' ? 'text-marker' : 'text-agar-deep'}`}>{d.name}</p>
      <div className="mt-0.5 leading-snug">{children || <span className="text-muted">Nothing recorded on its page.</span>}</div>
    </div>
  );
  const Topic = ({ label, a, b }: { label: string; a: React.ReactNode; b: React.ReactNode }) => (
    <li className="bento p-5">
      <h3 className="font-title text-[1.25rem] font-extrabold leading-tight">{label}</h3>
      <div className="mt-3 grid gap-4 sm:grid-cols-2"><Side d={A} n="A">{a}</Side><Side d={B} n="B">{b}</Side></div>
    </li>
  );
  const list = (x: string[], n: number) => x.length ? <ul className="list-disc space-y-1 pl-4">{x.slice(0, n).map((t) => <li key={t}>{t}</li>)}</ul> : null;
  const names = (x: string[]) => x.length > 12 ? `${x.slice(0, 12).join(', ')} and ${x.length - 12} more` : x.join(', ');
  const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="border-b-2 border-ink pb-2 font-title text-[1.75rem] font-extrabold leading-tight tracking-[-0.01em] sm:text-[2.25rem]">{children}</h2>;
  const cell = (v: keyof typeof V) => { const I = VI[v]; return <span className={`inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 text-[0.875rem] font-bold ${V[v][1]}`}>{I && <I className="size-4" aria-hidden />}{V[v][0]}</span>; };
  const dose = (d: CompareDrug) => <><b className="font-display text-[1.125rem]">{d.dose}</b>{d.doseHead && <span className="block text-[0.9375rem] text-muted">{d.doseHead}</span>}</>;

  return (
    <div className="rise">
      <section className="bento bento-dark p-5 sm:p-7">
        <h2 className="font-title text-[1.625rem] font-extrabold leading-tight sm:text-[2rem]">Which to choose</h2>
        {choose.length ? (
          <ul className="mt-3 divide-y divide-bench-rule text-[1.0625rem] leading-snug">{choose.map((c) => <li key={c} className="flex gap-3 py-3 first:pt-0"><span aria-hidden className="bento-dot mt-[0.45em] shrink-0" /><span>{c}</span></li>)}</ul>
        ) : (
          <p className="mt-3 text-[1.0625rem] leading-snug">Same WHO group, same key coverage and both {A.routes.includes('Oral') ? 'oral' : 'injectable'}: the choice comes down to dose schedule, side effects, interactions and pregnancy, set out below.</p>
        )}
        <p className="mt-3 text-[0.875rem] text-bench-muted">Your local antibiogram and the patient in front of you come first.</p>
      </section>

      <section className="mt-9">
        <H2>Coverage</H2>
        <div className="bento mt-4 overflow-hidden">
          <table className="w-full">
            <thead className="text-left align-bottom text-[0.875rem]"><tr><th scope="col" className="p-3 font-semibold text-muted">Bug group</th><th scope="col" className="w-[30%] p-3 pl-0 leading-tight text-marker [overflow-wrap:anywhere]">{A.name}</th><th scope="col" className="w-[30%] p-3 pl-0 leading-tight text-agar-deep [overflow-wrap:anywhere]">{B.name}</th></tr></thead>
            <tbody>
              {A.must.map((k, i) => {
                const vb = B.must[i]?.verdict ?? 'unknown';
                return (
                  <tr key={k.label} className={`border-t border-rule ${k.verdict !== vb ? 'bg-gold-wash/50' : ''}`}>
                    <th scope="row" className="p-3 text-left font-semibold leading-tight">{k.label}</th>
                    <td className="py-2 pr-2">{cell(k.verdict)}</td>
                    <td className="py-2 pr-2">{cell(vb)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[0.875rem] text-muted">Shaded rows are where they differ.</p>
        {(diff.onlyA.length > 0 || diff.onlyB.length > 0) && (
          <div className="bento mt-3 grid gap-4 p-5 sm:grid-cols-2">
            {diff.onlyA.length > 0 && <Side d={A} n="A"><b>Only this one works on:</b> {names(diff.onlyA)}.</Side>}
            {diff.onlyB.length > 0 && <Side d={B} n="B"><b>Only this one works on:</b> {names(diff.onlyB)}.</Side>}
          </div>
        )}
      </section>

      <section className="mt-9">
        <H2>Dose and safety</H2>
        <ul className="mt-4 grid gap-3 lg:grid-cols-2">
          <Topic label="Adult dose" a={dose(A)} b={dose(B)} />
          <Topic label="Renal impairment" a={A.renal} b={B.renal} />
          <Topic label="Liver disease" a={A.hepatic} b={B.hepatic} />
          <Topic label="Pregnancy and breastfeeding" a={A.pregnancy} b={B.pregnancy} />
          <Topic label="Main side effects" a={list(A.tox, 5)} b={list(B.tox, 5)} />
          <Topic label="Key interactions" a={list(A.interactions, 4)} b={list(B.interactions, 4)} />
          <Topic label="Monitor" a={list(A.monitoring, 3)} b={list(B.monitoring, 3)} />
          {(A.quirks.length > 0 || B.quirks.length > 0) && <Topic label="Watch out" a={list(A.quirks, 2)} b={list(B.quirks, 2)} />}
        </ul>
        <p className="mt-5 flex flex-wrap gap-2">
          {[A, B].map((d) => <Link key={d.id} href={`/reference/drugs/${d.id}`} className="inline-flex min-h-12 items-center rounded-full bg-ink px-5 font-semibold text-cream hover:bg-red">{d.name} page</Link>)}
        </p>
      </section>
      <p className="mt-6 text-[0.875rem] text-muted">From each drug&apos;s page and the coverage chart. For education only. Follow your local antibiogram, hospital policy and treating consultant.</p>
    </div>
  );
}

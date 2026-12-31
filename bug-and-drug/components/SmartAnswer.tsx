'use client';
/* The answer card above the search results. It only repeats the matrix and links to pages (lib/smartAnswer.ts). */
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { smartAnswer, type Answer, type AnswerData } from '@/lib/smartAnswer';
import { RATING_META } from '@/lib/ratings';
import { withBase } from '@/lib/base';

let cache: AnswerData | null = null;
export function useSmartAnswer(q: string): Answer[] {
  const [data, setData] = useState<AnswerData | null>(cache);
  const typed = q.trim().length > 1;
  useEffect(() => {
    if (!typed || data) return;
    let on = true;
    fetch(withBase('/answers.json')).then((r) => r.json()).then((d: AnswerData) => { cache = d; if (on) setData(d); }).catch(() => {});
    return () => { on = false; };
  }, [typed, data]);
  return useMemo(() => (data && typed ? smartAnswer(q, data) : []), [q, data, typed]);
}

const TONE: Record<string, string> = {
  preferred: 'bg-r-preferred text-cream', active: 'bg-green-wash text-green', urinary_only: 'bg-gold-wash text-gold-ink', combination_only: 'bg-gold-wash text-gold-ink',
  variable: 'bg-gold-wash text-gold-ink', not_active: 'bg-red-wash text-red-deep',
};
const SAY: Record<string, string> = {
  preferred: 'Covers: a first choice', active: 'Covers', urinary_only: 'Only in urine', combination_only: 'Only with another drug', variable: 'Sometimes: check sensitivity', not_active: 'Does not cover',
};
const link = 'font-semibold text-marker underline underline-offset-4';

export function SmartAnswer({ answers }: { answers: Answer[] }) {
  return (
    <div className="mb-1 space-y-3 rounded-[8px] border border-agar bg-agar/10 p-3" aria-live="polite">
      {answers.map((a, i) => {
        if (a.kind === 'cover') return (
          <div key={i}>
            <p className="font-title text-[1.125rem] font-extrabold leading-tight">{a.drug.name}</p>
            <ul className="mt-2 space-y-2">
              {a.rows.map((r) => (
                <li key={r.id}>
                  <p className="flex flex-wrap items-center gap-2"><Link href={`/reference/organisms/${r.id}`} className={link}>{r.short}</Link>
                    <span className={`rounded-full px-2.5 py-0.5 text-[0.875rem] font-semibold ${r.rating ? TONE[r.rating] : 'bg-paper text-muted'}`}>{r.rating ? <>{RATING_META[r.rating].symbol} {SAY[r.rating]}</> : 'Not rated'}</span></p>
                  {r.reason && <p className="mt-0.5 text-[0.9375rem] leading-snug text-ink-soft">{r.reason}</p>}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[0.9375rem]"><Link data-answer href={`/reference/drugs/${a.drug.id}`} className={link}>Open {a.drug.name}</Link></p>
          </div>
        );
        if (a.kind === 'topic') return <p key={i}><Link data-answer href={a.href} className={`inline-flex min-h-11 items-center ${link}`}>{a.drug.name}: {a.topic} →</Link></p>;
        if (a.kind === 'compare') return <p key={i}><Link data-answer href={`/reference/compare?a=${a.a.id}&b=${a.b.id}`} className={`inline-flex min-h-11 items-center ${link}`}>Compare {a.a.name} and {a.b.name} →</Link></p>;
        if (a.kind === 'choice') return (
          <div key={i}>
            <p className="font-semibold">Drugs of choice for <Link data-answer href={`/reference/organisms/${a.org.id}`} className={link}>{a.org.short}</Link></p>
            <p className="mt-0.5 leading-relaxed">{a.drugs.map((d, k) => <span key={d.name}>{k > 0 && ', '}{d.id ? <Link href={`/reference/drugs/${d.id}`} className="underline decoration-rule-strong underline-offset-4 hover:text-marker">{d.name}</Link> : d.name}</span>)}</p>
          </div>
        );
        return (
          <div key={i}>
            <p className="font-semibold">What ICMR 2025 recommends for</p>
            <ul>{a.list.map((s) => <li key={s.key}><Link data-answer href={`/ward?s=${s.key}`} className={`inline-flex min-h-9 items-center ${link}`}>{s.name} →</Link></li>)}</ul>
          </div>
        );
      })}
      <p className="text-[0.8125rem] leading-snug text-muted">From this app’s own pages, for education only. Confirm with your culture report and local antibiogram.</p>
    </div>
  );
}

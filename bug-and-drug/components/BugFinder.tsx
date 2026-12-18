'use client';
/* "What are you treating?": pick one bug, get the drugs in the order you'd reach for them, plus Indian lab data. */
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { cellIndex, drugsForOrganism, type CompactMatrix } from '@/lib/compact';
import type { AmrsnEntry } from '@/lib/content';
import { RATING_META } from '@/lib/ratings';
import { RatingSwatch } from '@/components/Legend';
import { AmrsnBars } from '@/components/setup/AmrsnBars';
import { cx } from '@/components/ui';

const COMMON = ['escherichia-coli', 'klebsiella-pneumoniae', 'mssa', 'mrsa', 'pseudomonas-aeruginosa', 'acinetobacter-baumannii', 'enterococcus-faecalis', 'streptococcus-pneumoniae', 'salmonella-typhi', 'orientia-tsutsugamushi'];

export function BugFinder({ m, showDrafts, amr, source, choice }: { m: CompactMatrix; showDrafts: boolean; amr: AmrsnEntry[]; source: string; choice: Record<string, string[]> }) {
  const [q, setQ] = useState('');
  const [oi, setOi] = useState(-1);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('bug');
    const i = m.orgs.findIndex((o) => o.id === id);
    if (i >= 0) setOi(i);
  }, [m]);
  const pick = (i: number) => {
    setOi(i);
    setQ('');
    history.replaceState(null, '', `?bug=${m.orgs[i].id}`);
  };
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return m.orgs.map((o, i) => ({ o, i })).filter(({ o }) => `${o.name} ${o.short}`.toLowerCase().includes(t)).slice(0, 8);
  }, [q, m]);
  const o = oi >= 0 ? m.orgs[oi] : null;
  const list = o ? drugsForOrganism(m, oi, showDrafts) : [];
  // First choice = the organism's own drugs of choice (as on its page), else the matrix's preferred drugs.
  const named = o ? (choice[o.id] ?? []).map((n) => list.find((x) => x.drug.name === n)).filter((x) => x !== undefined) : [];
  const first = named.length ? named : list.filter((x) => x.shown === 'preferred');
  const firstIds = new Set(first.map((x) => x.di));
  const also = list.filter((x) => (x.shown === 'preferred' || x.shown === 'active') && !firstIds.has(x.di));
  const cond = list.filter((x) => x.shown !== 'preferred' && x.shown !== 'active' && !firstIds.has(x.di));
  const lab = o ? amr.find((e) => e.orgs.includes(o.id)) : undefined;
  const reason = (di: number) => m.reasons[m.reason[cellIndex(m, di, oi)]] ?? '';

  return (
    <div>
      <label className="relative block max-w-xl">
        <span className="sr-only">Search an organism</span>
        <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a bug, e.g. Klebsiella" className="min-h-14 w-full rounded-[12px] border-2 border-agar/60 bg-cream-raised pl-12 pr-4 text-[1.0625rem] placeholder:text-muted focus:border-agar" />
      </label>
      {hits.length > 0 && (
        <ul className="mt-2 max-w-xl divide-y divide-rule rounded-[12px] border border-rule-strong bg-cream-raised">
          {hits.map(({ o, i }) => (
            <li key={o.id}><button type="button" onClick={() => pick(i)} className="flex min-h-12 w-full items-center px-4 text-left italic hover:bg-paper">{o.name}</button></li>
          ))}
        </ul>
      )}
      <p className="label mt-4 !text-[0.75rem] text-muted">Common on Indian wards</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {COMMON.map((id) => {
          const i = m.orgs.findIndex((x) => x.id === id);
          if (i < 0) return null;
          return <button key={id} type="button" onClick={() => pick(i)} aria-pressed={i === oi} className={cx('min-h-10 rounded-full border px-3.5 text-[0.9375rem] italic', i === oi ? 'border-agar bg-agar text-white' : 'border-rule-strong hover:border-ink')}>{m.orgs[i].short}</button>;
        })}
      </div>

      {o && (
        <div className="mt-6 rounded-[16px] border border-rule-strong bg-cream-raised p-5 sm:p-7">
          <p className="label !text-[0.75rem] text-muted">{m.groups.find((g) => g.id === o.group)?.name}</p>
          <h2 className="mt-1 text-[1.8rem] italic leading-tight sm:text-[2.2rem]">{o.name}</h2>
          {o.india && <p className="mt-2 max-w-3xl border-l-2 border-gold pl-3 font-serif text-[1.0625rem] leading-snug text-ink-soft"><span className="label mr-1 !text-[0.75rem] text-gold-ink">India</span>{o.india}</p>}

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h3 className="label !text-[0.8125rem] text-agar-deep">1 · First choice</h3>
              {first.length === 0 && <p className="mt-2 text-ink-soft">No single first choice: it depends on the site of infection and local resistance. Use the list below with the Indian lab data.</p>}
              <ul className="mt-2 grid gap-2">
                {first.map((x) => (
                  <li key={x.di}>
                    <Link href={`/reference/drugs/${x.drug.id}`} className="group flex gap-3 rounded-[10px] bg-ink p-4 text-cream">
                      <RatingSwatch rating={x.shown} className="mt-0.5 shrink-0" />
                      <span><span className="block text-[1.125rem] font-semibold group-hover:text-gold">{x.drug.name}</span><span className="mt-0.5 block font-serif text-[1rem] leading-snug text-cream/75">{reason(x.di)}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
              {also.length > 0 && <>
                <h3 className="label mt-5 !text-[0.8125rem] text-ink">2 · Also works <span className="text-muted">· Access drugs first, then the narrowest</span></h3>
                <div className="mt-2 flex flex-wrap gap-2">{also.map((x) => <Link key={x.di} href={`/reference/drugs/${x.drug.id}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rule-strong px-3 text-[0.9375rem] hover:border-ink"><RatingSwatch rating={x.shown} className="!size-4 !text-[0.625rem]" />{x.drug.name}</Link>)}</div>
              </>}
              {cond.length > 0 && <>
                <details className="mt-5">
                <summary className="label cursor-pointer !text-[0.8125rem] text-ink">3 · Only with conditions ({cond.length}) <span className="text-muted">· urine only, combination, or variable</span></summary>
                <ul className="mt-2 grid gap-1">{cond.map((x) => <li key={x.di} className="flex items-center gap-2 text-[0.9375rem]"><RatingSwatch rating={x.shown} className="!size-4 !text-[0.625rem]" /><Link href={`/reference/drugs/${x.drug.id}`} className="hover:text-red">{x.drug.name}</Link><span className="text-muted">· {RATING_META[x.shown].label.toLowerCase()}</span></li>)}</ul>
                </details>
              </>}
              <Link href={`/reference/organisms/${o.id}`} className="label mt-6 inline-flex min-h-11 items-center bg-ink px-4 !text-[0.75rem] text-cream hover:bg-red">Full {o.short} page: stain, disease, doses →</Link>
            </div>
            <div>
              <h3 className="label !text-[0.8125rem] text-gold-ink">How it does in Indian labs</h3>
              {lab ? <div className="mt-2"><AmrsnBars e={lab} source={source} /></div> : <p className="mt-2 font-serif text-[1.0625rem] text-ink-soft">ICMR AMRSN 2025 has no drug-by-drug table for this bug. Use the matrix rating and your hospital antibiogram.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

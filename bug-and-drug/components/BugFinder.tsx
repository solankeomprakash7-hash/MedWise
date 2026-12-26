'use client';
/* "What are you treating?": pick one bug, get the drugs in the order you'd reach for them. */
import Link from 'next/link';
import { X } from 'lucide-react';
import { cellIndex, drugsForOrganism, type CompactMatrix } from '@/lib/compact';
import { RATING_META } from '@/lib/ratings';
import { RatingSwatch } from '@/components/Legend';

export function BugAnswer({ m, oi, showDrafts, choice, onClose }: { m: CompactMatrix; oi: number; showDrafts: boolean; choice: Record<string, string[]>; onClose: () => void }) {
  const o = oi >= 0 ? m.orgs[oi] : null;
  const list = o ? drugsForOrganism(m, oi, showDrafts) : [];
  // First choice = the organism's own drugs of choice (as on its page), else the matrix's preferred drugs.
  const named = o ? (choice[o.id] ?? []).map((n) => list.find((x) => x.drug.name === n)).filter((x) => x !== undefined) : [];
  const first = named.length ? named : list.filter((x) => x.shown === 'preferred');
  const firstIds = new Set(first.map((x) => x.di));
  const also = list.filter((x) => (x.shown === 'preferred' || x.shown === 'active') && !firstIds.has(x.di));
  const cond = list.filter((x) => x.shown !== 'preferred' && x.shown !== 'active' && !firstIds.has(x.di));
  const reason = (di: number) => m.reasons[m.reason[cellIndex(m, di, oi)]] ?? '';

  return (
    <>
      {o && (
        <div className="relative mt-4 rounded-[16px] border border-rule-strong bg-cream-raised p-5 sm:p-7">
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-2 top-2 grid size-11 place-items-center text-muted hover:text-ink"><X className="size-5" /></button>
          <p className="label !text-[0.75rem] text-muted">{m.groups.find((g) => g.id === o.group)?.name}</p>
          <h2 className="mt-1 text-[1.8rem] italic leading-tight sm:text-[2.2rem]">{o.name}</h2>
          {o.india && <p className="mt-2 max-w-3xl border-l-2 border-gold pl-3 font-serif text-[1.0625rem] leading-snug text-ink-soft"><span className="label mr-1 !text-[0.75rem] text-gold-ink">India</span>{o.india}</p>}

          <div className="mt-6 max-w-3xl">
            <div>
              <h3 className="label !text-[0.8125rem] text-agar-deep">1 · First choice</h3>
              {first.length === 0 && <p className="mt-2 text-ink-soft">No single first choice: it depends on the site of infection and local resistance. Use the list below with your hospital antibiogram.</p>}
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
          </div>
        </div>
      )}
    </>
  );
}

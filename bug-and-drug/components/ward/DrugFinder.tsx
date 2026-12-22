'use client';
/* Ward mode: find a drug by generic name, short form or Indian brand, and open its bedside card. */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Lock, Pill, Search } from 'lucide-react';
import { usePlan } from '@/lib/plan';
import { FREE_BEDSIDE } from '@/lib/access';

export type FinderDrug = { id: string; name: string; aka?: string; brands: string[]; cls: string };
// Ward short forms, mapped to the drug id they mean.
const SHORT: Record<string, string> = {
  'pip-taz': 'piperacillin-tazobactam', piptaz: 'piperacillin-tazobactam', tazo: 'piperacillin-tazobactam', mero: 'meropenem',
  vanco: 'vancomycin', 'amox-clav': 'amoxicillin-clavulanate', coamox: 'amoxicillin-clavulanate', augmentin: 'amoxicillin-clavulanate',
  metro: 'metronidazole', genta: 'gentamicin',
  cipro: 'ciprofloxacin', levo: 'levofloxacin', moxi: 'moxifloxacin', azithro: 'azithromycin', doxy: 'doxycycline',
  clinda: 'clindamycin', linez: 'linezolid', teico: 'teicoplanin', cefoperazone: 'cefoperazone-sulbactam', ceftaz: 'ceftazidime',
};

export function DrugFinder({ drugs }: { drugs: FinderDrug[] }) {
  const { pro } = usePlan();
  const [q, setQ] = useState('');
  const hits = useMemo(() => {
    const w = q.trim().toLowerCase();
    if (w.length < 2) return [];
    const short = Object.entries(SHORT).filter(([k]) => k.startsWith(w)).map(([, id]) => id);
    const score = (d: FinderDrug) => {
      const n = d.name.toLowerCase();
      if (short.includes(d.id) || n.startsWith(w)) return 3;
      if (n.includes(w) || (d.aka ?? '').toLowerCase().includes(w)) return 2;
      return d.brands.some((b) => b.toLowerCase().includes(w)) ? 1 : 0;
    };
    return drugs.map((d) => [d, score(d)] as const).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name)).slice(0, 8).map(([d]) => d);
  }, [q, drugs]);

  return (
    <section className="rounded-[14px] border border-rule-strong bg-paper p-4 sm:p-5">
      <h2 className="flex items-center gap-2 text-[1.25rem] font-bold"><Pill className="size-5 text-marker" aria-hidden />Doubt about a drug?</h2>
      <p className="mt-1 text-[0.9375rem] text-ink-soft">One screen: covers and doesn’t cover, dose, kidney, liver, how to give, side effects, interactions.</p>
      <label className="relative mt-3 block">
        <span className="sr-only">Search a drug or brand</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Drug or brand: mero, pip-taz, Monocef…" autoComplete="off"
          className="min-h-12 w-full rounded-[10px] border border-rule-strong bg-cream-raised pl-12 pr-4 text-[1rem] outline-none focus:border-marker" />
      </label>
      {q.trim().length >= 2 && (
        hits.length ? (
          <ul className="mt-2 divide-y divide-rule overflow-hidden rounded-[10px] border border-rule">
            {hits.map((d) => (
              <li key={d.id}>
                <Link href={`/ward/drugs/${d.id}`} className="flex min-h-12 items-center justify-between gap-3 bg-cream-raised px-4 py-2 hover:bg-paper">
                  <span><span className="font-semibold">{d.name}</span><span className="block text-[0.8125rem] text-muted">{d.cls}{d.brands.length > 0 && ` · ${d.brands.slice(0, 2).join(', ')}`}</span></span>
                  {!pro && !FREE_BEDSIDE.includes(d.id) ? <Lock className="size-4 shrink-0 text-gold-ink" aria-label="Full plan" /> : <span aria-hidden className="text-marker">→</span>}
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="mt-2 text-[0.9375rem] text-muted">No drug found. Try the generic name.</p>
      )}
      <p className="mt-3 text-[0.9375rem] text-ink-soft">Bug first? <Link href="/reference/organisms" className="font-semibold text-marker underline underline-offset-4">See what covers each organism</Link></p>
    </section>
  );
}

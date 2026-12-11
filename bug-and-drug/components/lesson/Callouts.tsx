import type { ReactNode } from 'react';
import { Stethoscope } from 'lucide-react';

export function WardNote({ children }: { children: ReactNode }) {
  return (
    <aside className="my-8 border-l-[3px] border-red bg-cream-raised px-5 py-4">
      <p className="label flex items-center gap-2 !text-[0.65rem] text-red"><Stethoscope className="size-4" aria-hidden />Author’s note from the ward</p>
      <div className="mt-2 font-display text-[1.15rem] italic leading-relaxed [&_p]:mb-0">{children}</div>
      <p className="label mt-3 !text-[0.6rem] text-muted">Dr. Omprakash Solanke, MedWise</p>
    </aside>
  );
}

export function IndiaNote({ children }: { children: ReactNode }) {
  return (
    <aside className="my-8 border border-gold bg-gold-wash/50 px-5 py-4">
      <p className="label !text-[0.65rem] text-gold-ink">India note</p>
      <div className="mt-2 leading-relaxed [&_p]:mb-0">{children}</div>
    </aside>
  );
}

export function TakeawaysCard({ items }: { items: string[] }) {
  return (
    <section aria-labelledby="takeaways" className="my-10 bg-ink p-6 text-cream sm:p-8">
      <p className="label !text-[0.65rem] text-gold">MedWise · Key takeaways</p>
      <h2 id="takeaways" className="sr-only">Key takeaways</h2>
      <ol className="mt-4 space-y-3">
        {items.map((t, i) => (
          <li key={t} className="flex gap-3 text-[1.1rem] leading-snug">
            <span className="font-mono text-sm text-gold tabular-nums">{i + 1}</span>
            <span>{t}</span>
          </li>
        ))}
      </ol>
      <p className="label mt-6 !text-[0.6rem] text-cream/60">Export for Instagram arrives in Phase 5</p>
    </section>
  );
}

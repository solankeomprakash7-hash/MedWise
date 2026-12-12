import type { ReactNode } from 'react';
import { Stethoscope } from 'lucide-react';
import { ExportButton } from '../learn/ExportButton';

export function WardNote({ children }: { children: ReactNode }) {
  return (
    <aside className="my-8 border-l-[3px] border-red bg-cream-raised px-5 py-4">
      <p className="label flex items-center gap-2 !text-[0.75rem] text-red"><Stethoscope className="size-4" aria-hidden />Author’s note from the ward</p>
      <div className="mt-2 font-display text-[1.125rem] italic leading-relaxed [&_p]:mb-0">{children}</div>
      <p className="label mt-3 !text-[0.75rem] text-muted">Dr. Omprakash Solanke, MedWise</p>
    </aside>
  );
}

export function IndiaNote({ children }: { children: ReactNode }) {
  return (
    <aside className="my-8 border border-gold bg-gold-wash/50 px-5 py-4">
      <p className="label !text-[0.75rem] text-gold-ink">India note</p>
      <div className="mt-2 leading-relaxed [&_p]:mb-0">{children}</div>
    </aside>
  );
}

export function TakeawaysCard({ items, title, kicker, slug }: { items: string[]; title?: string; kicker?: string; slug?: string }) {
  return (
    <section aria-labelledby="takeaways" className="my-10 bg-ink p-6 text-cream sm:p-8">
      <p className="label !text-[0.75rem] text-gold">MedWise · Key takeaways</p>
      <h2 id="takeaways" className="sr-only">Key takeaways</h2>
      <ol className="list-none p-0 mt-4 space-y-3">
        {items.map((t, i) => (
          <li key={t} className="flex gap-3 text-[1.125rem] leading-snug">
            <span className="font-mono text-sm text-gold tabular-nums">{i + 1}</span>
            <span>{t}</span>
          </li>
        ))}
      </ol>
      {title && <ExportButton content={{ kicker: kicker ?? 'Key takeaways', title, items }} filename={`medwise-${slug ?? 'takeaways'}`} />}
    </section>
  );
}

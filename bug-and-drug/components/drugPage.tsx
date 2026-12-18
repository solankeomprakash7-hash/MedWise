/* Building blocks shared by drug pages and TB pages: numbered sections, bold-lead lines, and the dark
   "at a glance" card (a React Bits SpotlightCard, whose light follows the finger or mouse). */
import type { ReactNode } from 'react';
import { Glow } from './GlanceCard';

/* ---------- Drug-page typography ----------
   Order of the eye: drug name (widest, heaviest) → numbered section titles → the doses and drug names
   inside them (bold sans) → explanations (serif, softer) → small mono tags. */

export function DSec({ n, title, sub, id, children }: { n: string; title: string; sub?: string; id: string; children: ReactNode }) {
  return (
    <section id={id} data-gs-section className="reveal mt-14 sm:mt-16">
      <h2 className="flex items-baseline gap-3 border-t-2 border-ink pt-3">
        <span className="font-mono text-[0.8125rem] font-medium tabular-nums text-red">{n}</span>
        <span className="font-display text-[1.875rem] font-extrabold leading-[1.02] tracking-[-0.025em] [font-stretch:85%] sm:text-[2.5rem]">{title}</span>
      </h2>
      {sub && <p className="mt-2 pl-[calc(0.8125rem*2+0.75rem)] font-serif text-[1.0625rem] italic leading-snug text-muted">{sub}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** Splits a line into a bold lead (the thing to spot) and a softer explanation. */
export function splitLead(t: string): [string, string] {
  const at = (sep: string, max: number) => { const i = t.indexOf(sep); return i > 2 && i <= max ? i : -1; };
  let i = at(': ', 80); if (i > -1) return [t.slice(0, i), t.slice(i)];
  i = at('; ', 70); if (i > -1) return [t.slice(0, i), t.slice(i)];
  i = at(' (', 60); if (i > -1) return [t.slice(0, i), t.slice(i)];
  i = at(', ', 50); if (i > -1) return [t.slice(0, i), t.slice(i)];
  // A full stop ends the lead only after a real word, not an abbreviation such as 'C. difficile' or 'E. coli'
  const m = /[a-z]{3,}\. /.exec(t); i = m ? m.index + m[0].length - 2 : -1;
  if (i > 2 && i <= 70) return [t.slice(0, i + 1), t.slice(i + 1)];
  return t.length <= 60 ? [t, ''] : ['', t];
}

export function Lines({ items, empty = 'None of note.' }: { items: string[]; empty?: string }) {
  if (!items.length) return <p className="font-serif text-[1.0625rem] italic text-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {items.map((t) => {
        const [lead, rest] = splitLead(t);
        return (
          <li key={t} className="flex gap-3.5 py-3.5">
            <span aria-hidden className="mt-[0.6em] size-2 shrink-0 rotate-45 bg-red" />
            <p className="leading-snug">
              {lead && <span className="font-display text-[1.1875rem] font-bold tracking-[-0.005em] text-ink">{lead}</span>}
              {rest && <span className="font-serif text-[1.0625rem] text-ink-soft">{rest}</span>}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

/** One row of the at-a-glance card. */
export function GlanceRow({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="border-t border-bench-rule py-3 first:border-t-0 first:pt-0 last:pb-0">
      <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-bench-muted">{k}</p>
      <div className="mt-1 text-[1.0625rem] font-semibold leading-snug text-bench-ink">{children}</div>
    </div>
  );
}
export { Glow };

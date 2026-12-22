/* Building blocks shared by drug pages and TB pages: numbered sections, bold-lead lines, and the dark
   "at a glance" card (a React Bits SpotlightCard, whose light follows the finger or mouse). */
import type { ReactNode } from 'react';
import { Glow } from './GlanceCard';
import { ChevronDown } from 'lucide-react';
import { FOLD_BOOT, FoldSync } from './FoldSync';

/* ---------- Drug-page typography ----------
   Order of the eye: drug name (widest, heaviest) → numbered section titles → the doses and drug names
   inside them (bold sans) → explanations (serif, softer) → small mono tags. */

/** One section of a drug or TB page, drawn as a bento tile. Tiles sit in one grid (see BentoGrid), so a whole drug
    fits on one or two screens on a laptop, and stacks into a single column on phones.
    - span: how many grid columns the tile takes (e.g. 'md:col-span-2 xl:col-span-2').
    - dark: the tile for the key facts (doses, TB use).
    - tone: tints the glow and the dot (gold for India notes, red for resistance). */
export function DSec({ n, title, sub, id, children, span = '', dark, tone, fold }: { n: string; title: string; sub?: string; id: string; children: ReactNode; span?: string; dark?: boolean; tone?: 'gold' | 'red' | 'green' | 'marker'; fold?: boolean }) {
  const head = (
    <h2 className={`flex items-baseline gap-2.5 border-b pb-3 ${dark ? 'border-bench-rule' : 'border-rule'}`}>
      <span className={`font-mono text-[0.75rem] font-medium tabular-nums ${dark ? 'text-agar' : 'text-red'}`}>{n}</span>
      <span className="font-title text-[1.375rem] font-extrabold leading-[1.1] sm:text-[1.5rem]">{title}</span>
      {fold && <ChevronDown aria-hidden className={`ml-auto size-5 shrink-0 self-center transition-transform group-open:rotate-180 md:hidden ${dark ? 'text-agar' : 'text-muted'}`} />}
    </h2>
  );
  const body = (
    <>
      {sub && <p className={`mt-2 font-serif text-[0.9375rem] italic leading-snug ${dark ? 'text-bench-muted' : 'text-muted'}`}>{sub}</p>}
      <div className="mt-4 flex-1">{children}</div>
    </>
  );
  return (
    <section id={id} data-gs-section data-tone={tone} className={`bento flex min-w-0 flex-col p-5 sm:p-6 ${dark ? 'bento-dark' : ''} ${span}`}>
      {fold ? (
        // Folded on phones (tap the title); FoldSync opens it on wider screens.
        <details data-fold suppressHydrationWarning className="group flex flex-1 flex-col">
          <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">{head}</summary>
          {body}
        </details>
      ) : <>{head}{body}</>}
    </section>
  );
}

/** The grid that holds the tiles: 1 column on phones, 2 on tablets, 4 on laptops. Spans come from tileSpans. */
export function BentoGrid({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-4 ${className}`}>{children}<script dangerouslySetInnerHTML={{ __html: FOLD_BOOT }} /><FoldSync /></div>;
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
    <ul className="divide-y divide-rule">
      {items.map((t) => {
        const [lead, rest] = splitLead(t);
        return (
          <li key={t} className="flex gap-3 py-2.5 first:pt-0 last:pb-0">
            <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 rotate-45 bg-red" />
            <p className="leading-snug">
              {lead && <span className="font-display text-[1.0625rem] font-bold tracking-[-0.005em] text-ink">{lead}</span>}
              {rest && <span className="font-serif text-[1rem] text-ink-soft">{rest}</span>}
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

/* ---------- Tile packing ----------
   Tiles are placed in reading order, rows of 4 on laptops and 2 on tablets. When the next tile will not fit in what is
   left of a row, the last tile in that row is stretched to fill it, so the grid never shows holes.
   The first tile (doses) takes 2 columns and 2 rows on laptops, leaving 2 columns free in those rows. */
const XL = ['', 'xl:col-span-1', 'xl:col-span-2', 'xl:col-span-3', 'xl:col-span-4'];
const MD = ['', 'md:col-span-1', 'md:col-span-2'];

function pack(items: { id: string; w: number }[], cap: (row: number) => number) {
  const span: Record<string, number> = {};
  let row = 0, used = 0, last: string | null = null;
  const close = () => { if (last) span[last] += cap(row) - used; row++; used = 0; last = null; };
  for (const it of items) {
    let w = it.w;
    if (used + w > cap(row)) { if (used === 0) w = cap(row); else close(); }
    w = Math.min(w, cap(row));
    span[it.id] = w; used += w; last = it.id;
    if (used >= cap(row)) { row++; used = 0; last = null; }
  }
  if (last) span[last] += cap(row) - used;
  return span;
}

/** Returns, for each tile id, the column-span classes for tablets and laptops. The first item is the big 2×2 tile. */
export function tileSpans(items: { id: string; w: 1 | 2 | 4 }[]) {
  const [first, ...rest] = items;
  const xl = pack(rest, (r) => (r < 2 ? 2 : 4));
  const md = pack(items.map((i) => ({ id: i.id, w: Math.min(i.w, 2) })), () => 2);
  const out: Record<string, string> = {};
  for (const it of items) out[it.id] = it === first ? 'md:col-span-2 xl:col-span-2 xl:row-span-2' : `${MD[md[it.id]]} ${XL[xl[it.id]]}`;
  return out;
}

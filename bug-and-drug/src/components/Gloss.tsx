import { Fragment, type ReactNode } from 'react';
import glossary from '../data/glossary.json';
import { useGloss } from '../store/gloss';
import { Sheet } from './Sheet';
import { tapFeedback } from '../systems/feedback';

export interface Term { id: string; term: string; match: string[]; def: string; source: string; reviewed: boolean }
export const terms = glossary.terms as Term[];
export const termById = Object.fromEntries(terms.map((t) => [t.id, t])) as Record<string, Term>;

const byWord = new Map<string, string>();
for (const t of terms) for (const m of t.match) if (!byWord.has(m)) byWord.set(m, t.id);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = [...byWord.keys()].sort((a, b) => b.length - a.length).map(esc);
const RX = new RegExp(`(?<![\\p{L}\\p{N}-])(${words.join('|')})(?![\\p{L}\\p{N}])`, 'gu');

/** A tappable term: dotted underline, opens the glossary sheet. */
export function TermButton({ id, children }: { id: string; children: ReactNode }) {
  const open = useGloss((s) => s.open);
  return (
    <button
      type="button"
      onPointerDown={tapFeedback}
      onClick={(e) => { e.stopPropagation(); open(id); }}
      className="inline cursor-help border-0 bg-transparent p-0 text-inherit underline decoration-teal/70 decoration-dotted decoration-[1.5px] underline-offset-[3px]"
      style={{ font: 'inherit' }}
      aria-label={`${children}: what does this mean?`}
    >
      {children}
    </button>
  );
}

/** Plain text in, text out with the first mention of every glossary term made tappable. */
export function GlossText({ text, skip = [] }: { text: string; skip?: string[] }) {
  const seen = new Set(skip);
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(RX)) {
    const id = byWord.get(m[1])!;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(text.slice(last, m.index));
    out.push(<TermButton key={m.index} id={id}>{m[1]}</TermButton>);
    last = m.index! + m[1].length;
  }
  out.push(text.slice(last));
  return <>{out.map((n, i) => <Fragment key={i}>{n}</Fragment>)}</>;
}

/** The one glossary sheet, mounted in App. */
export function GlossSheet() {
  const id = useGloss((s) => s.id);
  const close = useGloss((s) => s.close);
  const t = id ? termById[id] : null;
  return (
    <Sheet open={!!t} onClose={close} label={t?.term ?? 'Glossary'} title={t && <h2 className="text-[22px] text-ink">{t.term}</h2>} z={95}>
      {t && (
        <div className="px-5 pb-6">
          <p className="text-[16px] leading-snug text-ink">{t.def}</p>
          <p className="mt-2 font-mono text-[11px] text-ink-soft">{t.source}</p>
        </div>
      )}
    </Sheet>
  );
}

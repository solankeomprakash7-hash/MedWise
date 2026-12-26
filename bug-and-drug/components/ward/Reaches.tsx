import Link from 'next/link';
import type { Penetration } from '@/lib/content';

/* "Does it reach the site?" chips: ✓ good, ~ limited, ✕ poor; each with its note and source. */
export const LEVEL = {
  good: { mark: '✓', word: 'Reaches well', cls: 'border-green/40 bg-green-wash text-green' },
  limited: { mark: '~', word: 'Limited', cls: 'border-gold/40 bg-gold-wash text-gold-ink' },
  poor: { mark: '✕', word: 'Poor', cls: 'border-red/40 bg-red-wash text-red-deep' },
} as const;

export function Reaches({ cells, pen }: { cells: Penetration['drugs'][string]; pen: Penetration }) {
  const order = Object.keys(pen.sites).filter((k) => cells[k]);
  return (
    <span className="block">
      {order.map((k) => {
        const c = cells[k];
        const L = LEVEL[c.level];
        const src = pen.sources[c.src];
        return (
          <span key={k} className="mb-2 block last:mb-0">
            <span className={`mr-2 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-sans text-[0.8125rem] font-semibold ${L.cls}`}>
              <span aria-hidden>{L.mark}</span>{pen.sites[k]}<span className="sr-only">: {L.word}</span>
            </span>
            {c.note} <a href={src.url} target="_blank" rel="noopener noreferrer" className="font-sans text-[0.75rem] text-bench-muted underline underline-offset-2">source</a>
          </span>
        );
      })}
      <Link href="/ward/reaches" className="mt-1 inline-block font-sans text-[0.875rem] font-semibold text-agar underline underline-offset-4">What reaches each site →</Link>
    </span>
  );
}

'use client';
/* The coverage sweep: pick a drug and watch it light up the bugs it covers, one by one.
   First visit: the bugs drift onto the bench, then the first drug sweeps across them. After that it stays still
   until someone picks a drug or taps Replay. Ratings come straight from the reviewed Spectrum Matrix. */
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { BugGlyph, type GlyphKind, type GramTone } from './BugGlyph';
import { cx } from '../ui';
import { EASE, STAGGER } from '@/lib/motion';

export type SweepDrug = { id: string; name: string };
export type SweepOrg = { id: string; short: string; kind: GlyphKind; tone: GramTone; href: string };
/** Per drug: one code per organism, in order. P first choice · A covers · U urine only · C with another drug · V sometimes · N doesn't · X not reviewed */
export type SweepCells = Record<string, string>;

type Mark = 'covers' | 'sometimes' | 'none' | 'unknown';
const markOf = (c: string): Mark => (c === 'P' || c === 'A' ? 'covers' : c === 'U' || c === 'C' || c === 'V' ? 'sometimes' : c === 'N' ? 'none' : 'unknown');
const badge = (c: string) => ({ P: '★', A: '✓', U: 'U', C: 'C', V: '~', N: '–', X: '?' } as Record<string, string>)[c] ?? '?';
const SEEN = 'bd-hero-played';

export function CoverageSweep({ drugs, orgs, cells, cols = 4 }: { drugs: SweepDrug[]; orgs: SweepOrg[]; cells: SweepCells; cols?: number }) {
  const [drug, setDrug] = useState<string | null>(null);
  const [run, setRun] = useState(0); // bumps to replay the sweep
  const [intro, setIntro] = useState(false);

  // First visit plays the drift-in and the first sweep; later visits open already lit.
  useEffect(() => {
    let seen = true;
    try { seen = localStorage.getItem(SEEN) === '1'; localStorage.setItem(SEEN, '1'); } catch { /* ignore */ }
    if (seen) { setDrug(drugs[0].id); return; }
    setIntro(true);
    const t = setTimeout(() => { setDrug(drugs[0].id); setRun((r) => r + 1); }, 1100);
    return () => clearTimeout(t);
  }, [drugs]);

  const codes = drug ? cells[drug] : '';
  const name = drugs.find((d) => d.id === drug)?.name ?? '';
  const summary = useMemo(() => {
    if (!drug) return null;
    const covered = orgs.filter((_, i) => markOf(codes[i]) === 'covers');
    const missed = orgs.filter((_, i) => markOf(codes[i]) === 'none');
    return { covered, missed };
  }, [drug, codes, orgs]);

  const pick = (id: string) => { setDrug(id); setRun((r) => r + 1); };

  return (
    <div className="text-bench-ink">
      <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Pick a drug">
        <span className="label mr-1 text-bench-muted">Pick a drug</span>
        {drugs.map((d) => (
          <button key={d.id} type="button" role="radio" aria-checked={drug === d.id} onClick={() => pick(d.id)}
            className={cx('inline-flex min-h-11 items-center rounded-full border px-4 text-[1rem] font-semibold transition-colors active:scale-[0.97]', drug === d.id ? 'border-agar bg-agar text-ink' : 'border-bench-rule bg-bench-raised text-bench-ink hover:border-agar')}>
            {d.name}
          </button>
        ))}
        <Link href="/search" className="inline-flex min-h-11 items-center px-2 text-[0.9375rem] text-bench-muted underline-offset-4 hover:text-bench-ink hover:underline">Another drug</Link>
      </div>

      <div className="relative mt-4 overflow-hidden rounded-[16px] border border-bench-rule bg-[#17191c] p-3 sm:p-4">
        {/* the sweep: a band of light crossing the bench each time a drug is picked */}
        {run > 0 && (
          <motion.div key={`band-${run}`} aria-hidden className="pointer-events-none absolute inset-y-0 z-10 w-24 bg-gradient-to-r from-transparent via-[rgb(226_162_58/0.28)] to-transparent"
            initial={{ left: '-15%', opacity: 1 }} animate={{ left: '110%', opacity: [1, 1, 0] }} transition={{ duration: 1.1, ease: 'easeInOut' }} />
        )}
        <ul className="grid gap-2 sm:gap-2.5" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {orgs.map((o, i) => {
            const code = codes[i] ?? '';
            const mark: Mark | 'idle' = drug ? markOf(code) : 'idle';
            const col = i % cols;
            const row = Math.floor(i / cols);
            const delay = run > 0 ? 0.12 + col * 0.16 + row * STAGGER : 0;
            return (
              <motion.li key={o.id}
                initial={intro ? { opacity: 0, y: 14 + (i % 3) * 4, x: ((i * 37) % 17) - 8, rotate: ((i * 23) % 13) - 6 } : false}
                animate={{ opacity: 1, y: 0, x: 0, rotate: 0 }}
                transition={{ duration: 0.7, ease: EASE, delay: intro ? i * 0.045 : 0 }}>
                <Link href={o.href} title={o.short}
                  className={cx('relative flex aspect-[1/1.05] flex-col items-center justify-center gap-1 rounded-[12px] border px-1 text-center transition-[border-color,background] duration-300',
                    mark === 'covers' ? 'border-agar' : mark === 'sometimes' ? 'border-dashed border-agar/70' : 'border-bench-rule')}
                  style={{ transitionDelay: `${delay}s`, background: mark === 'covers' ? 'rgb(226 162 58 / 0.16)' : mark === 'sometimes' ? 'linear-gradient(135deg, rgb(226 162 58 / 0.16) 50%, transparent 50%)' : 'transparent' }}>
                  <motion.span key={`g-${run}`} className="block"
                    initial={run > 0 ? { opacity: 0.32, scale: 0.92 } : false}
                    animate={mark === 'covers' ? { scale: [1, 1.14, 1], opacity: 1 } : mark === 'none' ? { scale: 1, opacity: 0.32 } : { scale: 1, opacity: mark === 'unknown' ? 0.5 : 1 }}
                    transition={{ duration: 0.5, delay, ease: EASE }}>
                    <BugGlyph kind={o.kind} tone={o.tone} size={38} />
                  </motion.span>
                  <span className={cx('line-clamp-2 text-[0.75rem] font-medium leading-tight transition-opacity duration-300 sm:text-[0.8125rem]', mark === 'none' && 'opacity-50')} style={{ transitionDelay: `${delay}s` }}>{o.short}</span>
                  {drug && (
                    <motion.span key={`b-${run}`} aria-label={mark} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25, delay: delay + 0.1 }}
                      className={cx('absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full font-mono text-[0.75rem] font-bold', mark === 'covers' ? 'bg-agar text-ink' : mark === 'sometimes' ? 'border border-agar text-agar' : 'text-bench-muted')}>
                      {badge(code)}
                    </motion.span>
                  )}
                </Link>
              </motion.li>
            );
          })}
        </ul>
      </div>

      <div className="mt-3 min-h-[3.5rem]" aria-live="polite">
        {summary && (
          <motion.p key={`s-${drug}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: run > 0 ? 0.9 : 0 }} className="text-[1.0625rem] leading-snug">
            <strong className="text-agar">{name}</strong> covers {summary.covered.length} of these {orgs.length}.
            {summary.missed.length > 0 && <span className="text-bench-muted"> It misses {summary.missed.map((o) => o.short).join(', ')}.</span>}
          </motion.p>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[0.875rem] text-bench-muted">
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <span><b className="mr-1 text-agar">✓</b>Covers</span>
          <span><b className="mr-1 text-agar">~</b>Sometimes</span>
          <span><b className="mr-1">–</b>Doesn’t cover</span>
          <span><b className="mr-1 text-agar">★</b>First choice</span>
        </p>
        <button type="button" onClick={() => setRun((r) => r + 1)} disabled={!drug} className="inline-flex min-h-11 items-center gap-1.5 px-1 hover:text-bench-ink"><RotateCcw aria-hidden className="size-4" /> Replay</button>
      </div>
    </div>
  );
}

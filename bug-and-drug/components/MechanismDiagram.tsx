'use client';
/* A calm animated sketch of a bacterium with the drug's target lit up.
   Drug particles (gold) drift in and settle on the target; the target then falters.
   Static under "reduce motion". The full Mechanism Theatre (with resistance) comes in Phase 7. */
import { motion, useReducedMotion } from 'framer-motion';
import type { Drug } from '@/lib/schema';

type Mech = Drug['mechanism'];

export const MECHANISM_TEXT: Record<Mech, { title: string; body: string }> = {
  cell_wall: {
    title: 'Cell wall',
    body: 'It stops the bacterium building its peptidoglycan wall. The cell keeps growing, the wall weakens, and the cell bursts.',
  },
  cell_membrane: {
    title: 'Cell membrane',
    body: 'It disrupts the membrane itself, so the cell leaks and loses the electrical charge it needs to live.',
  },
  ribosome_30s: {
    title: 'Ribosome, small (30S) subunit',
    body: 'It binds the small subunit of the ribosome, so the bacterium makes faulty proteins or none at all.',
  },
  ribosome_50s: {
    title: 'Ribosome, large (50S) subunit',
    body: 'It binds the large subunit of the ribosome and stalls the growing protein chain.',
  },
  dna: {
    title: 'DNA',
    body: 'It stops the bacterium copying its DNA, either by jamming the enzymes that untwist it (quinolones) or by breaking the DNA directly (nitroimidazoles).',
  },
  rna: {
    title: 'RNA polymerase',
    body: 'It blocks the enzyme that reads DNA into RNA, so the bacterium cannot use its genes.',
  },
  folate: {
    title: 'Folate pathway',
    body: 'It blocks steps in making folate, which bacteria need to build DNA. Bacteria must make their own; we take ours from food.',
  },
  other: {
    title: 'Other target',
    body: 'It works by a mechanism of its own; see the notes on this page.',
  },
};

// Where each target sits in the 320 × 200 sketch.
const TARGET: Record<Mech, { x: number; y: number }> = {
  cell_wall: { x: 60, y: 100 },
  cell_membrane: { x: 260, y: 62 },
  ribosome_30s: { x: 112, y: 138 },
  ribosome_50s: { x: 112, y: 122 },
  dna: { x: 190, y: 100 },
  rna: { x: 228, y: 120 },
  folate: { x: 150, y: 70 },
  other: { x: 160, y: 100 },
};

export function MechanismDiagram({ mechanism }: { mechanism: Mech }) {
  const reduce = useReducedMotion();
  const t = TARGET[mechanism];
  const on = (m: Mech | Mech[]) => ([] as Mech[]).concat(m).includes(mechanism);
  const hi = 'var(--color-red)';
  const lo = 'var(--color-rule-strong)';
  const loop = reduce ? undefined : { duration: 4.2, repeat: Infinity, ease: [0.22, 1, 0.36, 1] as const };
  const starts = [{ x: -10, y: 30 }, { x: 330, y: 20 }, { x: 330, y: 190 }, { x: -10, y: 180 }];

  return (
    <figure className="rounded-[12px] border border-rule bg-cream-raised p-4">
      <svg viewBox="0 0 320 200" role="img" aria-label={`Diagram of a bacterium with the ${MECHANISM_TEXT[mechanism].title.toLowerCase()} highlighted`} className="h-auto w-full">
        {/* wall (outer) and membrane (inner) */}
        <motion.rect
          x="30" y="30" width="260" height="140" rx="70" fill="none"
          stroke={on('cell_wall') ? hi : lo} strokeWidth={on('cell_wall') ? 7 : 5}
          strokeDasharray={on('cell_wall') ? '14 4' : undefined}
          animate={reduce || !on('cell_wall') ? undefined : { strokeDashoffset: [0, 0, 18, 18], opacity: [1, 1, 0.45, 1] }}
          transition={loop}
        />
        <motion.rect
          x="42" y="42" width="236" height="116" rx="58" fill="var(--color-cream)"
          stroke={on('cell_membrane') ? hi : lo} strokeWidth={on('cell_membrane') ? 3 : 1.5}
          animate={reduce || !on('cell_membrane') ? undefined : { opacity: [1, 1, 0.4, 1] }}
          transition={loop}
        />
        {/* DNA */}
        <motion.path
          d="M160 92 C 172 78, 184 122, 196 100 S 220 78, 228 98 S 206 124, 190 110 S 166 104, 160 92 Z"
          fill="none" stroke={on('dna') ? hi : 'var(--color-ink-soft)'} strokeWidth={on('dna') ? 3 : 1.8}
          animate={reduce || !on('dna') ? undefined : { pathLength: [1, 1, 0.55, 1] }}
          transition={loop}
        />
        {/* RNA polymerase */}
        <circle cx="228" cy="120" r="7" fill={on('rna') ? hi : 'var(--color-paper)'} stroke={on('rna') ? hi : lo} />
        {/* ribosome: 50S (large) on top of 30S (small) */}
        <ellipse cx="112" cy="120" rx="16" ry="10" fill={on('ribosome_50s') ? hi : 'var(--color-paper)'} stroke={on('ribosome_50s') ? hi : lo} />
        <ellipse cx="112" cy="136" rx="12" ry="7" fill={on('ribosome_30s') ? hi : 'var(--color-paper)'} stroke={on('ribosome_30s') ? hi : lo} />
        {/* the protein chain coming off the ribosome */}
        <motion.path
          d="M126 114 q 10 -10 20 -4 t 20 -6"
          fill="none" stroke="var(--color-ink-soft)" strokeWidth="1.5" strokeLinecap="round"
          animate={reduce || !on(['ribosome_30s', 'ribosome_50s']) ? undefined : { pathLength: [1, 1, 0.15, 1] }}
          transition={loop}
        />
        {/* folate pathway: three steps */}
        {[0, 1, 2].map((k) => (
          <circle key={k} cx={132 + k * 18} cy="70" r="4.5" fill={on('folate') && k > 0 ? hi : 'var(--color-paper)'} stroke={on('folate') ? hi : lo} />
        ))}
        <path d="M137 70 h8 M155 70 h8" stroke={on('folate') ? hi : lo} strokeWidth="1.5" />

        {/* labels */}
        <g fontFamily="var(--font-mono)" fontSize="7.5" letterSpacing="0.06em" fill="var(--color-muted)">
          <text x="34" y="22">WALL</text>
          <text x="240" y="40">MEMBRANE</text>
          <text x="92" y="160">RIBOSOME</text>
          <text x="198" y="84">DNA</text>
          <text x="124" y="58">FOLATE</text>
        </g>

        {/* drug particles drifting in to the target */}
        {starts.map((s, k) => (
          <motion.circle
            key={k}
            r="4.5"
            fill="var(--color-gold)"
            stroke="var(--color-gold-ink)"
            strokeWidth="1"
            initial={false}
            animate={reduce ? { cx: t.x + (k - 1.5) * 7, cy: t.y - 14 } : { cx: [s.x, t.x + (k - 1.5) * 7, t.x + (k - 1.5) * 7], cy: [s.y, t.y - 14, t.y - 14], opacity: [0, 1, 0] }}
            transition={reduce ? undefined : { duration: 4.2, repeat: Infinity, delay: k * 0.15, times: [0, 0.45, 1], ease: 'easeOut' }}
          />
        ))}
      </svg>
      <figcaption className="mt-3">
        <span className="label !text-[0.75rem] text-red">Target: {MECHANISM_TEXT[mechanism].title}</span>
        <p className="mt-1 text-[1.0625rem] leading-snug text-ink-soft">{MECHANISM_TEXT[mechanism].body}</p>
      </figcaption>
    </figure>
  );
}

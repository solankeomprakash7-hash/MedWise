'use client';
/* Step through the Gram stain and watch a Gram-positive and a Gram-negative cell change colour. */
import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cx } from '../ui';

const STEPS = [
  { name: 'Fixed smear', pos: '#ebe3d3', neg: '#ebe3d3', note: 'Heat-fixed bacteria on a slide: colourless.' },
  { name: 'Crystal violet', pos: '#4b2a86', neg: '#4b2a86', note: 'The primary stain: every cell turns purple.' },
  { name: 'Iodine', pos: '#3a1f6e', neg: '#3a1f6e', note: 'Iodine locks the dye into a large crystal violet–iodine complex in every cell.' },
  { name: 'Decolouriser', pos: '#3a1f6e', neg: '#f1ece2', note: 'Alcohol or acetone. The thick peptidoglycan wall holds the complex; the thin wall and outer membrane of Gram-negatives let it wash out. This is the step that decides the result, and the one most often overdone.' },
  { name: 'Safranin', pos: '#3a1f6e', neg: '#d4587e', note: 'The counterstain. Gram-negatives, now colourless, take up the pink. Gram-positives stay purple.' },
];

export function GramSteps() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  const s = STEPS[i];
  const t = { duration: reduce ? 0 : 0.6 };
  return (
    <div className="not-prose my-8 border border-ink bg-cream-raised p-4 sm:p-5">
      <p className="label !text-[0.75rem] text-red">Try it · stain the slide</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {[{ label: 'Gram-positive (thick wall)', fill: s.pos, shape: 'cocci' }, { label: 'Gram-negative (thin wall + outer membrane)', fill: s.neg, shape: 'rods' }].map((c) => (
          <figure key={c.label} className="border border-rule bg-cream p-3 text-center">
            <svg viewBox="0 0 120 70" className="mx-auto h-20 w-full" aria-hidden>
              {c.shape === 'cocci'
                ? [[30, 30], [44, 26], [40, 42], [56, 36], [70, 30], [84, 40], [78, 22]].map(([x, y], k) => <motion.circle key={k} cx={x} cy={y} r="7" animate={{ fill: c.fill }} transition={t} stroke="#00000022" />)
                : [[20, 24, 10], [52, 40, -15], [76, 22, 20], [90, 46, 0]].map(([x, y, r], k) => <motion.rect key={k} x={x} y={y} width="24" height="9" rx="4.5" transform={`rotate(${r} ${x + 12} ${y + 4})`} animate={{ fill: c.fill }} transition={t} stroke="#00000022" />)}
            </svg>
            <figcaption className="label mt-1 !text-[0.75rem] leading-tight text-muted">{c.label}</figcaption>
          </figure>
        ))}
      </div>
      <ol className="list-none p-0 mt-4 grid grid-cols-5 gap-1">
        {STEPS.map((st, k) => (
          <li key={st.name}>
            <button type="button" onClick={() => setI(k)} aria-current={k === i ? 'step' : undefined} className={cx('label flex min-h-12 w-full flex-col items-center justify-center border px-1 text-center !text-[0.75rem] leading-tight sm:!text-[0.75rem]', k === i ? 'border-ink bg-ink text-cream' : k < i ? 'border-ink text-ink' : 'border-rule text-muted')}>
              <span className="font-mono">{k + 1}</span>{st.name}
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-3 min-h-16 text-[1.0625rem] leading-snug" aria-live="polite"><strong>{s.name}.</strong> {s.note}</p>
      <div className="mt-2 flex justify-between">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="label min-h-10 px-2 !text-[0.75rem] text-muted disabled:opacity-30">← Back</button>
        <button type="button" disabled={i === STEPS.length - 1} onClick={() => setI(i + 1)} className="label min-h-10 bg-red px-4 !text-[0.75rem] text-cream disabled:opacity-30">Next step →</button>
      </div>
    </div>
  );
}

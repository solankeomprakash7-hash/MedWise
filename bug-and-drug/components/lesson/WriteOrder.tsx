'use client';
/* "Write the order": pick each part of the prescription, then check it against the model order. */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ClipboardPen, RotateCcw, X } from 'lucide-react';
import type { OrderSpec } from '@/lib/order';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

export function WriteOrderClient({ spec }: { spec: OrderSpec }) {
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  const done = spec.fields.every((f) => picks[f.key] !== undefined);
  const score = spec.fields.filter((f) => f.options[picks[f.key]]?.ok).length;
  const reset = () => { setPicks({}); setChecked(false); };

  return (
    <div className="not-prose my-8 overflow-hidden rounded-[12px] border border-ink bg-paper">
      <div className="flex items-center gap-2 bg-ink px-4 py-3 text-cream sm:px-5">
        <ClipboardPen className="size-5 text-gold" aria-hidden />
        <p className="label !text-[0.75rem] text-gold">Write the order</p>
      </div>
      <div className="p-4 sm:p-5">
        <p className="text-[1.0625rem] leading-relaxed">{spec.scenario}</p>
        <ol className="mt-5 grid list-none gap-5 p-0">
          {spec.fields.map((f, n) => {
            const pick = picks[f.key];
            return (
              <li key={f.key}>
                <p className="label !text-[0.75rem] text-muted">{n + 1}. {f.label}</p>
                <div className="mt-2 grid gap-2">
                  {f.options.map((o, i) => {
                    const chosen = pick === i;
                    return (
                      <button key={i} type="button" disabled={checked}
                        onClick={() => setPicks((p) => ({ ...p, [f.key]: i }))}
                        aria-pressed={chosen}
                        className={cx('flex min-h-12 w-full items-center gap-3 rounded-[8px] border px-4 py-2.5 text-left text-[1rem] leading-snug transition-colors',
                          !checked && (chosen ? 'border-ink bg-cream-raised font-semibold' : 'border-rule-strong bg-cream hover:border-ink'),
                          checked && (o.ok ? 'border-green bg-green/10' : chosen ? 'border-red bg-red-wash/60' : 'border-rule opacity-55'))}>
                        <span className={cx('grid size-5 shrink-0 place-items-center rounded-full border', chosen ? 'border-ink bg-ink text-cream' : 'border-rule-strong')}>
                          {chosen && <span className="size-2 rounded-full bg-cream" />}
                        </span>
                        <span className="flex-1">{o.text}</span>
                        {checked && o.ok && <Check className="size-5 shrink-0 text-green" aria-label="Correct" />}
                        {checked && chosen && !o.ok && <X className="size-5 shrink-0 text-red" aria-label="Not correct" />}
                      </button>
                    );
                  })}
                </div>
                {checked && pick !== undefined && (
                  <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: n * 0.06 }}
                    className={cx('mt-2 text-[0.9375rem] leading-relaxed', f.options[pick].ok ? 'text-green' : 'text-ink-soft')}>
                    {f.options[pick].note}
                    {!f.options[pick].ok && <> <strong>Better:</strong> {f.options.find((o) => o.ok)?.text}. {f.options.find((o) => o.ok)?.note.replace(/^Right:\s*/, '')}</>}
                  </motion.p>
                )}
              </li>
            );
          })}
        </ol>

        {!checked ? (
          <button type="button" disabled={!done} onClick={() => setChecked(true)}
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-[8px] bg-red px-5 font-semibold text-cream transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40">
            {done ? 'Check my order' : `Choose all ${spec.fields.length} parts to check`}
          </button>
        ) : (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
            <p className={cx('font-display text-[1.25rem] font-semibold', score === spec.fields.length ? 'text-green' : 'text-ink')}>
              {score} of {spec.fields.length} parts right{score === spec.fields.length ? ': this order is safe to sign.' : '.'}
            </p>
            <div className="mt-3 rounded-[8px] border border-dashed border-ink bg-cream p-4">
              <p className="label !text-[0.75rem] text-muted">Model order</p>
              <pre className="mt-2 whitespace-pre-wrap font-mono text-[0.875rem] leading-relaxed text-ink">{spec.model_order}</pre>
            </div>
            <button type="button" onClick={reset} className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-marker underline underline-offset-4">
              <RotateCcw className="size-4" aria-hidden /> Try again
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

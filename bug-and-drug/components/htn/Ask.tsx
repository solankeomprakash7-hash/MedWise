import { Check, X } from 'lucide-react';
import { cx } from '../ui';

export const good = 'border-[#7fd6a3] bg-[#7fd6a3]/10';
export const bad = 'border-[#ff8f97] bg-[#ff8f97]/10';

/** One question: the first tap is final, then the chosen and the right option explain themselves. */
export function Ask({ options, picked, onPick }: { options: { t: string; ok?: boolean; why?: string }[]; picked?: string; onPick: (t: string) => void }) {
  return (
    <div className="mt-5 space-y-2.5" aria-live="polite">
      {options.map((o) => {
        const mine = picked === o.t;
        const show = picked !== undefined && (mine || o.ok);
        return (
          <button key={o.t} type="button" aria-disabled={picked !== undefined} onClick={() => { if (picked === undefined) onPick(o.t); }} className={cx('block min-h-14 w-full rounded-xl border px-4 py-3 text-left text-lg leading-snug', show ? (o.ok ? good : bad) : 'border-bench-rule bg-bench-raised', picked === undefined && 'hover:border-agar', picked !== undefined && !show && 'opacity-50')}>
            <span className="flex items-center justify-between gap-3"><span className={show ? 'font-semibold' : ''}>{o.t}</span>{show && (o.ok ? <Check className="size-5 shrink-0 text-[#7fd6a3]" aria-label="Right" /> : <X className="size-5 shrink-0 text-[#ff8f97]" aria-label="Wrong" />)}</span>
            {show && o.why && <span className="mt-1.5 block text-[1.0625rem]">{o.why}</span>}
          </button>
        );
      })}
    </div>
  );
}

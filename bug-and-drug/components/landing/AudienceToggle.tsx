'use client';
import { useRef } from 'react';
import { AUDIENCES, TOGGLE_HELP, type Audience } from '@/content/landing-audiences';
import { setAudience, useAudience } from '@/lib/audience';
import { trackAudience } from '@/lib/track';

const OPTIONS: Audience[] = ['student', 'clinician'];

/** Student | Clinician switch above the hero title. */
export function AudienceToggle() {
  const current = useAudience();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const pick = (a: Audience) => { if (a !== current) { setAudience(a); trackAudience(a); } };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const next = OPTIONS[(i + 1) % 2];
    pick(next);
    refs.current[(i + 1) % 2]?.focus();
  };
  return (
    <div className="mb-4">
      <div role="radiogroup" aria-label="Show the page for" className="inline-grid grid-cols-2 gap-1 rounded-full border border-bench-rule bg-bench-raised p-1">
        {OPTIONS.map((a, i) => {
          const on = current === a;
          return (
            <button key={a} ref={(el) => { refs.current[i] = el; }} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1}
              onClick={() => pick(a)} onKeyDown={(e) => onKey(e, i)}
              className={`min-h-11 rounded-full px-5 text-[0.9375rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-agar ${on ? 'bg-agar text-ink' : 'text-bench-muted hover:text-bench-ink'}`}>
              {AUDIENCES[a].toggleLabel}
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-[0.8125rem] text-bench-muted">{TOGGLE_HELP}</p>
    </div>
  );
}

/** Shows its children only in one view. Both views are in the HTML; CSS hides the other. */
export function Aud({ v, children }: { v: Audience; children: React.ReactNode }) {
  return <div data-aud={v}>{children}</div>;
}

import type { ReactNode } from 'react';

// Back and the screen's path come from the BackBar at the top of every page.
export function PracticeHead({ title, intro }: { kicker: string; title: string; intro: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div>
      <h1 className="mt-2 text-4xl sm:text-5xl">{title}</h1>
      <div className="mt-3 max-w-2xl text-[1.0625rem] text-ink-soft">{intro}</div>
    </div>
  );
}

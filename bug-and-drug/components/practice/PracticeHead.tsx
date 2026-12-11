import Link from 'next/link';
import type { ReactNode } from 'react';
import { Kicker } from '../ui';

export function PracticeHead({ kicker, title, intro, back = { href: '/practice', label: 'Practice' } }: { kicker: string; title: string; intro: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div>
      <Link href={back.href} className="label !text-[0.62rem] text-muted hover:text-red">← {back.label}</Link>
      <Kicker className="mt-6">{kicker}</Kicker>
      <h1 className="mt-3 text-4xl sm:text-5xl">{title}</h1>
      <div className="mt-3 max-w-2xl text-[1.08rem] text-ink-soft">{intro}</div>
    </div>
  );
}

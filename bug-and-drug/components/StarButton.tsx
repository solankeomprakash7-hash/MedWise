'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import StarBorder from './reactbits/StarBorder';
import { cx } from './ui';

/** The site's main call-to-action: a button with a light that runs round its border. */
const TONES = {
  // gold button on the dark bench
  agar: { backgroundColor: '#e2a23a', textColor: '#16181b', borderColor: 'rgba(22,24,27,0.25)', color: '#fff6df', theme: 'dark' as const },
  // dark button on the bench, gold light
  bench: { backgroundColor: '#1c1e21', textColor: '#ece8de', borderColor: '#2e3136', color: '#e2a23a', theme: 'dark' as const },
  // red button on report paper
  red: { backgroundColor: '#b0202e', textColor: '#fbfaf7', borderColor: 'rgba(22,24,27,0.2)', color: '#ffd9a0', theme: 'dark' as const },
  // ink button on report paper
  ink: { backgroundColor: '#16181b', textColor: '#f3f1ec', borderColor: '#16181b', color: '#e2a23a', theme: 'dark' as const },
};

export function StarButton({ href, tone = 'agar', children, className, onClick, type, disabled }: {
  href?: string; tone?: keyof typeof TONES; children: ReactNode; className?: string; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean;
}) {
  const t = TONES[tone];
  const cls = cx('!inline-flex min-h-12 items-center justify-center gap-2 !px-6 !py-3 text-[1.0625rem] font-semibold', className);
  const common = { ...t, radius: 10, thickness: 1.5, duration: 3.6, glow: 0.8, stars: 2, sparkle: true, hover: 'lap' as const, className: cls };
  return href
    ? <StarBorder as={Link} href={href} {...common}>{children}</StarBorder>
    : <StarBorder as="button" type={type ?? 'button'} onClick={onClick} disabled={disabled} {...common}>{children}</StarBorder>;
}

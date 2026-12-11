'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, FlaskConical, Grid3x3, Home, MonitorPlay } from 'lucide-react';
import { cx } from './ui';

export const NAV = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/practice', label: 'Practice', icon: FlaskConical },
  { href: '/reference', label: 'Reference', icon: Grid3x3 },
] as const;

const isActive = (path: string, href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`));

export function Wordmark() {
  return (
    <Link href="/" className="group flex items-baseline gap-2" aria-label="MedWise Bug & Drug, home">
      <span className="font-display text-[1.35rem] font-semibold tracking-tight">MedWise</span>
      <span className="label !text-[0.62rem] text-red">Bug&nbsp;&amp;&nbsp;Drug</span>
    </Link>
  );
}

export function OfferBanner({ text, short }: { text: string; short: string }) {
  return (
    <div className="bg-ink text-cream">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-5 py-2 text-center">
        <span className="font-mono text-[0.7rem] tracking-[0.06em] sm:text-[0.75rem]"><span className="sm:hidden">{short}</span><span className="hidden sm:inline">{text}</span></span>
        <Link href="/#offer" className="label shrink-0 !text-[0.65rem] text-gold underline underline-offset-4">View offer</Link>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-cream/92 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Wordmark />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(path, n.href) ? 'page' : undefined}
              className={cx(
                'label relative px-3 py-2 transition-colors',
                isActive(path, n.href) ? 'text-ink after:absolute after:inset-x-3 after:-bottom-[9px] after:h-[2px] after:bg-red' : 'text-muted hover:text-ink',
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          disabled
          title="Reel Mode arrives in Phase 4"
          aria-label="Reel Mode (coming in Phase 4)"
          className="inline-flex size-11 items-center justify-center rounded-[3px] text-muted opacity-60"
        >
          <MonitorPlay className="size-5" strokeWidth={1.6} />
        </button>
      </div>
    </header>
  );
}

/** Phones: a thumb-reachable tab bar at the bottom of the screen. */
export function MobileTabBar() {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-cream-raised/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
    >
      <ul className="grid grid-cols-4">
        {NAV.map((n) => {
          const active = isActive(path, n.href);
          const Icon = n.icon;
          return (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={active ? 'page' : undefined}
                className={cx('flex min-h-14 flex-col items-center justify-center gap-1', active ? 'text-red' : 'text-muted')}
              >
                <Icon className="size-5" strokeWidth={active ? 2 : 1.6} />
                <span className="label !text-[0.6rem] !tracking-[0.08em]">{n.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

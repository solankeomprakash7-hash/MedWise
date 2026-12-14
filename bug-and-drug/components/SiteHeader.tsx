'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, CircleHelp, FlaskConical, Home, LibraryBig, UserRound } from 'lucide-react';
import { SearchTrigger } from './search/SearchTrigger';
import { InstallButton } from './help/InstallButton';
import { cx } from './ui';

export const NAV = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/reference', label: 'Look up', icon: LibraryBig },
  { href: '/practice', label: 'Practice', icon: FlaskConical },
] as const;

const isActive = (path: string, href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`));

export function Wordmark() {
  return (
    <Link href="/" className="group flex min-h-11 items-center gap-2.5" aria-label="MedWise Bug & Drug, home">
      {/* the mark: an antibiotic disc with its clear zone */}
      <span aria-hidden className="relative grid size-7 place-items-center rounded-full bg-agar">
        <span className="absolute inset-[3px] rounded-full bg-bench" />
        <span className="relative size-2.5 rounded-full bg-lawn" />
      </span>
      <span className="text-[1.125rem] font-bold tracking-[-0.01em] [font-stretch:85%]">MedWise</span>
      <span className="font-mono text-[0.75rem] uppercase tracking-[0.06em] text-agar [font-stretch:85%]">Bug&nbsp;&amp;&nbsp;Drug</span>
    </Link>
  );
}

export function OfferBanner({ text, short }: { text: string; short: string }) {
  return (
    <aside aria-label="Launch offer" className="bg-agar text-ink">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-5 py-2 text-center">
        <span className="text-[0.8125rem] font-medium sm:text-[0.875rem]"><span className="sm:hidden">{short}</span><span className="hidden sm:inline">{text}</span></span>
        <Link href="/pricing" className="shrink-0 text-[0.8125rem] font-semibold underline underline-offset-4 sm:text-[0.875rem]">View offer</Link>
      </div>
    </aside>
  );
}

/* Header and tab bar are 99.5% opaque on purpose: a fully opaque bar makes Chrome skip the pixels it
   thinks are hidden behind it, and the live plate canvas then draws with a gap. */
export function SiteHeader() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-bench-rule bg-bench/[0.995] text-bench-ink">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Wordmark />
        <SearchTrigger className="hidden max-w-sm flex-1 md:flex lg:max-w-md" />
        <nav aria-label="Main" data-tour="tabs" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(path, n.href) ? 'page' : undefined}
              className={cx(
                'relative px-3 py-2 text-[0.9375rem] font-medium transition-colors duration-200',
                isActive(path, n.href) ? 'text-bench-ink after:absolute after:inset-x-3 after:-bottom-[9px] after:h-[2px] after:bg-agar' : 'text-bench-muted hover:text-bench-ink',
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center">
        <span data-tour="install" className="inline-flex"><InstallButton /></span>
        <Link href="/guide" data-tour="help" aria-label="How to use Bug & Drug" title="How to use" className={cx('inline-flex size-11 items-center justify-center rounded-[8px] transition-colors hover:text-bench-ink', isActive(path, '/guide') ? 'text-agar' : 'text-bench-muted')}>
          <CircleHelp className="size-5" strokeWidth={1.6} />
        </Link>
        <Link href="/account" aria-label="Your account" className={cx('inline-flex size-11 items-center justify-center rounded-[8px] transition-colors hover:text-bench-ink', isActive(path, '/account') ? 'text-agar' : 'text-bench-muted')}>
          <UserRound className="size-5" strokeWidth={1.6} />
        </Link>
        </div>
      </div>
      {/* Phones: the search field gets its own row so it is always in reach */}
      <div className="px-4 pb-3 md:hidden"><SearchTrigger /></div>
    </header>
  );
}

/** Phones: a thumb-reachable tab bar at the bottom of the screen. */
export function MobileTabBar() {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      data-tour="tabs"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-bench-rule bg-bench/[0.995] pb-[env(safe-area-inset-bottom)] text-bench-ink md:hidden"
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
                className={cx('flex min-h-14 flex-col items-center justify-center gap-1 transition-colors', active ? 'text-agar' : 'text-bench-muted')}
              >
                <Icon className="size-5" strokeWidth={active ? 2 : 1.6} />
                <span className="text-[0.75rem] font-medium">{n.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

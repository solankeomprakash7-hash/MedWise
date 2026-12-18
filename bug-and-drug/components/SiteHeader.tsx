'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, CircleHelp, FlaskConical, Grid3x3, Home, IdCard, Stethoscope, UserRound } from 'lucide-react';
import { InstallButton } from './help/InstallButton';
import { cx } from './ui';

export const NAV = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/practice', label: 'Practice', icon: FlaskConical },
  { href: '/reference', label: 'Reference', icon: Grid3x3 },
  { href: '/ward', label: 'Ward', icon: Stethoscope },
  { href: '/about', label: 'Founder', icon: IdCard },
] as const;

export const isActive = (path: string, href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`));

export function Wordmark() {
  return (
    <Link href="/" className="group flex min-h-11 items-center gap-2.5" aria-label="MedWise Bug & Drug, home">
      <WordmarkInner />
    </Link>
  );
}

function WordmarkInner() {
  return (
    <span className="flex items-center gap-2.5">
      {/* the mark: an antibiotic disc with its clear zone */}
      <span aria-hidden className="relative grid size-7 place-items-center rounded-full bg-agar">
        <span className="absolute inset-[3px] rounded-full bg-bench" />
        <span className="relative size-2.5 rounded-full bg-lawn" />
      </span>
      <span className="text-[1.125rem] font-bold tracking-[-0.01em] [font-stretch:85%]">MedWise</span>
      <span className="font-mono text-[0.75rem] uppercase tracking-[0.06em] text-agar [font-stretch:85%]">Bug&nbsp;&amp;&nbsp;Drug</span>
    </span>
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

/* The header is 99.5% opaque on purpose: a fully opaque bar makes Chrome skip the pixels it
   thinks are hidden behind it, and the live plate canvas then draws with a gap. */

export function SiteHeader({ showPricing = false }: { showPricing?: boolean }) {
  const path = usePathname();
  const cta = showPricing ? { label: 'Get full access', short: 'Unlock', href: '/pricing' } : { label: 'Join the waitlist', short: 'Waitlist', href: '/waitlist' };
  const icon = (href: string) => cx('inline-flex size-11 items-center justify-center rounded-[8px] transition-colors hover:text-bench-ink', isActive(path, href) ? 'text-agar' : 'text-bench-muted');
  return (
    <header className="sticky top-0 z-40 h-[var(--header-h)] border-b border-bench-rule bg-bench/[0.995] text-bench-ink">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
        <Wordmark />
        {/* Every tab in plain sight on laptops; on phones the same tabs sit in the dock at the bottom. */}
        <nav aria-label="Main" data-tour="tabs" className="hidden items-center gap-0.5 lg:flex">
          {NAV.map((n) => {
            const on = isActive(path, n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={on ? 'page' : undefined}
                className={cx(
                  'relative rounded-[8px] px-3 py-2 text-[0.9375rem] font-medium transition-colors duration-200',
                  on ? 'text-bench-ink after:absolute after:inset-x-3 after:-bottom-[13px] after:h-[2px] after:bg-agar' : 'text-bench-muted hover:bg-white/5 hover:text-bench-ink',
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-0.5">
          <span data-tour="install" className="hidden sm:inline-flex"><InstallButton /></span>
          <Link href="/guide" aria-label="How to use Bug & Drug" title="How to use" className={cx(icon('/guide'), 'max-sm:hidden')}>
            <CircleHelp className="size-5" strokeWidth={1.6} />
          </Link>
          <Link href="/account" aria-label="Your account" title="Your account" className={icon('/account')}>
            <UserRound className="size-5" strokeWidth={1.6} />
          </Link>
          <Link
            href={cta.href}
            className="ml-1.5 inline-flex min-h-10 items-center rounded-[10px] bg-gradient-to-b from-[#f0b452] to-agar px-3.5 text-[0.875rem] font-semibold text-ink shadow-[0_6px_18px_-8px_rgb(226_162_58/0.7)] transition-transform active:scale-[0.97] sm:px-4"
          >
            <span className="sm:hidden">{cta.short}</span><span className="hidden sm:inline">{cta.label}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

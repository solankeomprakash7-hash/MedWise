'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Baby, Pill, Scissors, BookOpen, CircleHelp, Download, FlaskConical, Grid3x3, Home, IdCard, Search, Stethoscope, UserRound } from 'lucide-react';
import PillNav, { type PillNavItem } from './reactbits/PillNav';
import { InstallButton } from './help/InstallButton';
import { cx } from './ui';
import { withBase } from '@/lib/base';

export const NAV = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/practice', label: 'Practice', icon: FlaskConical },
  { href: '/reference', label: 'Reference', icon: Grid3x3 },
  { href: '/ward', label: 'Ward', icon: Stethoscope },
  { href: '/surgery', label: 'Surgery', icon: Scissors },
  { href: '/about', label: 'About me', icon: IdCard },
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
    <span className="flex items-center gap-2">
      {/* The MedWise logo as on the main MedWise site: the M mark (a faint light outline keeps its navy half
          visible on the dark bar), the word in white, and "Bug & Drug" tucked underneath. */}
      <span className="grid size-[38px] shrink-0 place-items-center rounded-[10px] bg-white shadow-[0_0_14px_rgba(167,150,255,0.45)]"><img src={withBase('/brand/logo-mark.png')} alt="" width={252} height={272} className="h-[28px] w-auto" /></span>
      <span className="flex flex-col items-start gap-[4px]">
        <img src={withBase('/brand/logo-word.png')} alt="MedWise" width={593} height={150} className="h-[20px] w-auto [filter:brightness(0)_invert(1)]" />
        <span className="font-mono text-[0.625rem] uppercase leading-none tracking-[0.14em] text-agar [font-stretch:85%]">Bug&nbsp;&amp;&nbsp;Drug</span>
      </span>
    </span>
  );
}


/* The header is 99.5% opaque on purpose: a fully opaque bar makes Chrome skip the pixels it
   thinks are hidden behind it, and the live plate canvas then draws with a gap. */

const NAV_STYLE = {
  theme: 'dark' as const,
  size: 'md' as const,
  surface: 'glass' as const,
  hoverEffect: 'fill' as const,
  indicator: 'pill' as const,
  highlightColor: 'var(--color-agar)',
  highlightTextColor: '#16181b',
  bounce: 0.4,
  intro: false,
  linkComponent: Link,
  ariaLabel: 'Main',
};

export function SiteHeader({ showPricing = false }: { showPricing?: boolean }) {
  const path = usePathname();
  // mw_si=1 is set by the server at sign-in, so the header knows without loading Firebase.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { setSignedIn(document.cookie.split('; ').includes('mw_si=1')); }, []);
  const cta = showPricing ? { label: 'Get full access', short: 'Unlock', href: '/pricing' } : { label: 'Join the waitlist', short: 'Waitlist', href: '/waitlist' };
  const icon = (href: string) => cx('inline-flex size-11 items-center justify-center rounded-[8px] transition-colors hover:text-bench-ink', isActive(path, href) ? 'text-agar' : 'text-bench-muted');
  const tabs: PillNavItem[] = NAV.map((n) => ({ label: n.label, href: n.href }));
  const active = NAV.find((n) => isActive(path, n.href))?.href ?? '';
  // On the home page, "Search" puts the cursor straight into the search box.
  const onItem = (item: PillNavItem, _i: number, e: React.MouseEvent<HTMLElement>) => {
    if (item.href === '/#find' && path === '/') { e.preventDefault(); history.replaceState(null, '', '#find'); window.dispatchEvent(new Event('bd:find')); }
    // Install opens the phone's own install prompt (or the how-to card); the guide page is only the fallback link.
    if (item.href === '/guide#install') { e.preventDefault(); window.dispatchEvent(new Event('bd:install')); }
  };
  const phoneTabs: PillNavItem[] = [
    ...NAV.map((n) => ({ label: n.label, href: n.href, icon: <n.icon className="size-4" strokeWidth={1.8} aria-hidden /> })),
    { label: 'Search a drug or bug', href: '/#find', icon: <Search className="size-4" strokeWidth={1.8} aria-hidden /> },
    { label: 'How to use', href: '/guide', icon: <CircleHelp className="size-4" strokeWidth={1.8} aria-hidden /> },
    { label: 'Install the app', href: '/guide#install', icon: <Download className="size-4" strokeWidth={1.8} aria-hidden /> },
    { label: 'Paediatric doses', href: '/reference/paediatrics', icon: <Baby className="size-4" strokeWidth={1.8} aria-hidden /> },
    { label: 'Interaction checker', href: '/reference/interactions', icon: <Pill className="size-4" strokeWidth={1.8} aria-hidden /> },
    { label: 'Your account', href: '/account', icon: <UserRound className="size-4" strokeWidth={1.8} aria-hidden /> },
  ];
  return (
    <header className="sticky top-0 z-40 h-[var(--header-h)] border-b border-bench-rule bg-bench/[0.995] text-bench-ink">
      <div className="relative mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
        <Wordmark />
        {/* Laptops: every tab in plain sight as a pill. */}
        <div data-tour="tabs" className="hidden overflow-x-clip lg:block">
          <PillNav {...NAV_STYLE} items={tabs} activeHref={active} collapse="never" onItemClick={onItem} />
        </div>
        <div className="flex items-center gap-0.5 whitespace-nowrap">
          <Link href="/#find" onClick={(e) => onItem({ label: 'Search', href: '/#find' }, 0, e)} aria-label="Search a drug or bug" title="Search" className={cx(icon('/#find'), 'max-sm:hidden')}>
            <Search className="size-5" strokeWidth={1.6} />
          </Link>
          <span data-tour="install" className="hidden sm:inline-flex lg:max-xl:hidden"><InstallButton /></span>
          <InstallButton variant="silent" />
          <Link href="/guide" data-tour="help" aria-label="How to use Bug & Drug" title="How to use" className={cx(icon('/guide'), 'max-sm:hidden lg:max-xl:hidden')}>
            <CircleHelp className="size-5" strokeWidth={1.6} />
          </Link>
          {signedIn ? (
            <Link href="/account" aria-label="Your account" title="Your account" className={icon('/account')}>
              <UserRound className="size-5" strokeWidth={1.6} />
            </Link>
          ) : (
            <Link href="/login" className="inline-flex min-h-10 items-center rounded-full border border-bench-muted/50 px-2.5 sm:ml-1 text-[0.8125rem] font-semibold text-bench-ink transition-transform active:scale-[0.97] sm:px-4 sm:text-[0.875rem]">
              Sign in
            </Link>
          )}
          <Link
            href={cta.href}
            className="ml-1 inline-flex min-h-10 items-center rounded-full bg-agar px-3 sm:ml-1.5 sm:px-4 text-[0.875rem] font-semibold text-ink shadow-[0_6px_18px_-8px_var(--color-agar)] transition-transform active:scale-[0.97]"
          >
            <span className="sm:hidden lg:max-xl:inline">{cta.short}</span><span className="hidden sm:inline lg:max-xl:hidden">{cta.label}</span>
          </Link>
          {/* room for the menu button that sits on top of this row on phones and tablets */}
          <span aria-hidden className="w-12 lg:hidden" />
        </div>
        {/* Phones and tablets: one menu button that opens every tab, search, help and account. */}
        <div data-tour="tabs-phone" className="pointer-events-none absolute inset-x-3 z-10 top-1/2 -translate-y-1/2 sm:inset-x-6 bd-phone-nav lg:hidden">
          <PillNav {...NAV_STYLE} items={phoneTabs} activeHref={active} collapse="always" onItemClick={onItem} className="!justify-end" />
        </div>
      </div>
    </header>
  );
}

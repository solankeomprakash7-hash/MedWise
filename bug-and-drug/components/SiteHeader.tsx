'use client';
import Link from 'next/link';
import { BookOpen, FlaskConical, Grid3x3, Home, IdCard, Stethoscope } from 'lucide-react';
import CardNav, { type CardNavItem } from './reactbits/CardNav';

export const NAV = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/practice', label: 'Practice', icon: FlaskConical },
  { href: '/reference', label: 'Reference', icon: Grid3x3 },
  { href: '/ward', label: 'Ward', icon: Stethoscope },
  { href: '/about', label: 'Founder', icon: IdCard },
] as const;

const isActive = (path: string, href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`));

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

/** Menu cards: one per part of the app, each with its most-used pages. */
const CARDS: CardNavItem[] = [
  {
    label: 'Learn',
    description: '84 short lessons in 11 modules, each ending in a quiz',
    bgColor: '#1c1e21',
    textColor: '#ece8de',
    links: [
      { label: 'All modules', href: '/learn' },
      { label: 'Learning paths', href: '/learn/paths' },
      { label: 'How to use Bug & Drug', href: '/guide' },
    ],
  },
  {
    label: 'Practice',
    description: 'Treat patients and test yourself',
    bgColor: '#e2a23a',
    textColor: '#16181b',
    links: [
      { label: 'Case Simulator', href: '/practice/case-simulator' },
      { label: 'Quiz Bank', href: '/practice/quiz-bank' },
      { label: 'Daily Bug Challenge', href: '/practice/daily-challenge' },
      { label: 'All practice tools', href: '/practice' },
    ],
  },
  {
    label: 'Reference',
    description: 'Every antibiotic against every organism',
    bgColor: '#f3f1ec',
    textColor: '#16181b',
    links: [
      { label: 'Spectrum Matrix', href: '/reference' },
      { label: 'Drug guide', href: '/reference/drugs' },
      { label: 'Organisms', href: '/reference/organisms' },
    ],
  },
  {
    label: 'Ward',
    description: 'At the bedside: plan and dose in seconds',
    bgColor: '#b0202e',
    textColor: '#fbfaf7',
    links: [
      { label: 'Ward mode', href: '/ward' },
      { label: 'About the founder', href: '/about' },
      { label: 'Join the waitlist', href: '/waitlist' },
    ],
  },
];

export function SiteHeader({ showPricing = false }: { showPricing?: boolean }) {
  const cta = showPricing ? { label: 'Get full access', href: '/pricing' } : { label: 'Join the waitlist', href: '/waitlist' };
  return (
    <header data-tour="tabs" className="sticky top-0 z-40 h-[var(--header-h)] bg-bench/[0.995] px-2 pt-1.5 text-bench-ink sm:px-4">
      <CardNav
        logo={<WordmarkInner />}
        logoAlt="MedWise Bug & Drug, home"
        logoHref="/"
        items={CARDS}
        cta={cta}
        theme="dark"
        surface="solid"
        cardEffect="rise"
        cardHeight={210}
        maxWidth={1152}
        accentColor="#e2a23a"
        linkComponent={Link}
        intro={false}
        style={{ '--cn-solid': '#1c1e21', '--cn-bar': '60px', '--cn-cta': 'linear-gradient(180deg, #f0b452 0%, #e2a23a 100%)', '--cn-cta-ink': '#16181b' } as React.CSSProperties}
      />
    </header>
  );
}

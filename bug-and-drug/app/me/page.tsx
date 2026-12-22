import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CircleHelp, IdCard, Mail, Sparkles, UserRound } from 'lucide-react';
import { Container } from '@/components/ui';
import { InstallButton } from '@/components/help/InstallButton';
import { SavedList } from '@/components/ShelfBits';
import { loadSettings } from '@/lib/content';

export const metadata: Metadata = { title: 'Me: account, saved, help', robots: { index: false } };

/** The fifth tab: everything personal or occasional, out of the way of the three main jobs. */
export default function MePage() {
  const { showPricing } = loadSettings();
  const links = [
    ['/account', UserRound, 'Your account', 'Sign in, your plan, progress across phones'],
    ...(showPricing ? [['/pricing', Sparkles, 'Get full access', 'Every lesson, case and the full Spectrum Matrix'] as const] : []),
    ['/guide', CircleHelp, 'How to use Bug & Drug', 'A two-minute guide'],
    ['/about', IdCard, 'About me', 'Who writes this app, and why'],
    ['/contact', Mail, 'Contact and report an error', 'Write to us'],
  ] as const;
  return (
    <Container narrow className="py-8 sm:py-12">
      <h1 className="text-[2.2rem] leading-none sm:text-5xl">Me</h1>
      <section aria-labelledby="saved-h" className="mt-8">
        <h2 id="saved-h" className="text-[1.375rem]">Saved</h2>
        <div className="mt-3"><SavedList /></div>
      </section>
      <section aria-labelledby="more-h" className="mt-10">
        <h2 id="more-h" className="sr-only">More</h2>
        <ul className="divide-y divide-rule overflow-hidden rounded-[12px] border border-rule-strong bg-cream-raised">
          {links.map(([href, Icon, t, d]) => (
            <li key={href}>
              <Link href={href} className="group flex min-h-16 items-center gap-4 px-4 py-3 hover:bg-paper">
                <Icon className="size-5 shrink-0 text-marker" aria-hidden />
                <span className="flex-1"><span className="block font-semibold">{t}</span><span className="block text-[0.9375rem] text-ink-soft">{d}</span></span>
                <ArrowRight className="size-5 text-muted transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4"><InstallButton variant="block" className="w-full" /></div>
        <p className="mt-6 text-[0.9375rem] text-muted">
          <Link href="/terms" className="underline">Terms</Link> · <Link href="/privacy" className="underline">Privacy</Link> · <Link href="/refunds" className="underline">Refunds</Link>
        </p>
      </section>
    </Container>
  );
}

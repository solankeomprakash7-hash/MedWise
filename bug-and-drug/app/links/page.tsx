import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BellRing, BookOpen, Flame, Grid3x3, Sparkles } from 'lucide-react';
import { Ruler } from '@/components/ui';
import { business } from '@/lib/business';
import { loadDrugs, loadModules, loadOrganisms, loadSettings } from '@/lib/content';
import { currentPrice } from '@/lib/server/payments';

export const metadata: Metadata = {
  robots: { index: false, follow: true },
  title: 'Links',
  description: 'Try the Spectrum Matrix, play today’s Bug Challenge, start the free lessons, or see the Founding Member offer.',
};
export const revalidate = 3600;

export default async function LinksPage() {
  const s = loadSettings();
  const price = await currentPrice();
  const b = business();
  const links = [
    { href: '/waitlist', icon: BellRing, title: 'Join the waitlist', note: 'One email the day Bug & Drug opens', gold: true },
    { href: '/reference', icon: Grid3x3, title: 'Pick a bug, get the drug', note: `First-choice drugs and Indian lab data for ${loadOrganisms().length} organisms · free, no sign-in` },
    { href: '/practice/daily-challenge', icon: Flame, title: 'Today’s Bug Challenge', note: 'One question a day · keep your streak' },
    s.previewAllLessons
      ? { href: '/learn', icon: BookOpen, title: 'Start the lessons', note: `${loadModules().length} modules, every lesson open` }
      : { href: '/learn', icon: BookOpen, title: 'Start the free lessons', note: `Module 0 free, and the first lesson of each of ${loadModules().length} modules` },
    { href: '/pricing', icon: Sparkles, title: `${s.offer.name} offer`, note: `Everything for ₹${price.rupees} ${price.billing}` },
  ].filter((l) => s.showPricing || l.href !== '/pricing');
  return (
    <div className="mx-auto flex max-w-md flex-col px-5 py-10">
      <h1 className="text-center font-display text-4xl font-bold">MedWise</h1>
      <p className="label mt-1 text-center !text-[0.75rem] text-red">Bug &amp; Drug</p>
      <Ruler className="mx-auto mt-4 w-40" />
      <p className="mt-5 text-center text-[1.125rem] text-ink-soft">{s.brand.tagline}</p>
      <ul className="mt-8 space-y-3">
        {links.map(({ href, icon: Icon, title, note, gold }) => (
          <li key={href}>
            <Link
              href={href}
              className={`group flex min-h-16 items-center gap-4 border-2 px-4 py-3 transition-colors ${gold ? 'border-gold bg-gold-wash hover:bg-gold-wash/70' : 'border-ink bg-cream-raised hover:bg-paper'}`}
            >
              <Icon className={`size-6 shrink-0 ${gold ? 'text-gold-ink' : 'text-red'}`} aria-hidden />
              <span className="flex-1">
                <span className="block font-display text-xl font-bold leading-tight">{title}</span>
                <span className="label mt-1 block !text-[0.75rem] text-muted">{note}</span>
              </span>
              <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {(b.instagram || b.whatsapp) && (
        <p className="label mt-8 flex justify-center gap-6 !text-[0.75rem]">
          {b.instagram && <a className="underline underline-offset-4" href={b.instagram} rel="noopener">Instagram</a>}
          {b.whatsapp && <a className="underline underline-offset-4" href={b.whatsapp} rel="noopener">WhatsApp community</a>}
        </p>
      )}
    </div>
  );
}

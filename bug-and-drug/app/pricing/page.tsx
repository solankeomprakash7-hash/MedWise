import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, Minus } from 'lucide-react';
import { PayButton } from '@/components/account/PayButton';
import { Badge, ButtonLink, Container, Kicker, Ruler } from '@/components/ui';
import { loadCases, loadModules, loadSettings } from '@/lib/content';
import { currentPrice } from '@/lib/server/payments';
import { getViewer } from '@/lib/server/viewer';

export const metadata: Metadata = { title: 'Founding Member offer', description: 'Unlock every lesson, case, quiz and flashcard in MedWise Bug & Drug.' };

const fmt = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

export default async function PricingPage() {
  const s = loadSettings();
  if (!s.showPricing) notFound();
  const [v, price] = await Promise.all([getViewer(), currentPrice()]);
  const modules = loadModules();
  const lessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  const cases = loadCases().length;
  const rows: [string, string | boolean, string | boolean][] = [
    ['Spectrum Matrix, drug and organism pages', true, true],
    ['Lessons', `First ${s.freeLessonsPerModule} in every module`, `All ${lessons}`],
    ['Case Simulator', '1 case', `All ${cases} cases`],
    ['Quiz Bank', 'Questions from the free lessons', 'Every question'],
    ['Flashcards', 'Spectrum deck', 'All five decks'],
    ['Build-a-Regimen', '3 syndromes', 'Every syndrome'],
    ['Daily Bug Challenge, Gram Stain Lab, Mechanism Theatre', true, true],
    ['Progress saved to your account', true, true],
  ];
  return (
    <Container className="py-10 sm:py-14">
      <Kicker>Founding Member offer</Kicker>
      <h1 className="mt-3 max-w-3xl text-4xl sm:text-5xl">Unlock all of Bug & Drug</h1>
      <p className="mt-3 max-w-2xl text-[1.125rem] text-ink-soft">Every lesson, case, question and flashcard, written by a practising physician and reviewed against ICMR and WHO guidance.</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_24rem]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead><tr className="border-b-2 border-ink"><th className="label py-3 pr-3 !text-[0.75rem] font-medium"><span className="sr-only">Feature</span></th><th className="label px-3 py-3 !text-[0.75rem] font-medium">Free</th><th className="label px-3 py-3 !text-[0.75rem] font-medium text-gold-ink">Full plan</th></tr></thead>
            <tbody>
              {rows.map(([what, free, pro]) => (
                <tr key={what} className="border-b border-rule">
                  <td className="py-3 pr-3 text-[1.0625rem]">{what}</td>
                  {[free, pro].map((x, i) => <td key={i} className="px-3 py-3 text-[1rem]">{x === true ? <Check className="size-5 text-green" aria-label="Included" /> : x === false ? <Minus className="size-5 text-muted" aria-label="Not included" /> : x}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside id="offer" className="self-start rounded-[12px] border-2 border-ink bg-cream-raised p-6">
          {price.founding && <Badge tone="gold">{price.left} of {s.offer.introLimit} founding places left</Badge>}
          <p className="mt-4 font-display text-6xl tabular-nums">₹{price.rupees}</p>
          <p className="mt-1 text-ink-soft">{price.founding ? `${s.offer.introBilling}, then ₹${s.offer.regularPrice} ${s.offer.regularBilling}` : s.offer.regularBilling}</p>
          <Ruler className="my-5" />
          {v?.pro ? (
            <>
              <p className="text-[1.0625rem]">You are a {v.plan === 'founding' ? 'Founding Member' : 'member'} until {fmt(v.until)}.</p>
              <p className="mt-2 text-[1rem] text-muted">Paying again adds a year to your current end date.</p>
              <div className="mt-4"><PayButton signedIn label={`Add a year · ₹${price.rupees}`} /></div>
            </>
          ) : (
            <PayButton signedIn={!!v} label={`Pay ₹${price.rupees} and unlock`} />
          )}
          <ul className="mt-5 space-y-1.5 text-[1rem] text-ink-soft">
            <li>UPI, cards and netbanking through Razorpay</li>
            <li>Unlocks at once; one payment, no auto-renewal</li>
            <li>One MedWise account for Bug & Drug and the ECG course</li>
            <li>Full refund within 7 days if it is not for you</li>
          </ul>
          <p className="mt-4 text-[0.875rem] text-muted">
            By paying you agree to the <Link href="/terms" className="underline underline-offset-2">terms</Link> and <Link href="/refunds" className="underline underline-offset-2">refund policy</Link>.
          </p>
        </aside>
      </div>
      <p className="mt-10 text-muted">Try before you pay: the full matrix, two lessons in every module and today’s challenge are free. <ButtonLink href="/learn" variant="ghost">Start learning</ButtonLink></p>
    </Container>
  );
}

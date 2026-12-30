import type { Metadata } from 'next';
import Link from 'next/link';
import { Check, CreditCard, KeyRound, Minus, Repeat, ShieldCheck } from 'lucide-react';
import PixelCard from '@/components/reactbits/PixelCard';
import { Gradient } from '@/components/Gradient';
import { PayButton } from '@/components/account/PayButton';
import { AccessCode } from '@/components/account/AccessCode';
import { ButtonLink, Container } from '@/components/ui';
import { loadCases, loadModules, loadSettings } from '@/lib/content';
import { currentPrice } from '@/lib/server/payments';
import { getViewer } from '@/lib/server/viewer';

export const metadata: Metadata = { title: 'Plans and price', description: 'Unlock every lesson, case, quiz and flashcard in MedWise Bug & Drug.', ...(loadSettings().showPricing ? {} : { robots: { index: false, follow: false } }) };

const fmt = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

export default async function PricingPage() {
  const s = loadSettings();
  const [v, price] = await Promise.all([getViewer(), currentPrice()]);
  const modules = loadModules();
  const lessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  const cases = loadCases().length;
  const rows: [string, string | boolean, string | boolean][] = [
    ['Pick a bug, grid preview (10 drugs × 8 bugs)', true, true],
    ['Drug and organism pages', 'Summary, stain and drugs of choice', 'The full page'],
    ['Ward bedside cards', '10 common drugs', 'Every drug'],
    ['Ward mode ICMR syndromes', '3 common ones', 'Every syndrome'],
    ["Children's doses and interaction checker", '3 searches a day', 'Unlimited'],
    ['Full Spectrum Matrix grid and compare mode', false, true],
    ['Lessons', 'Module 0 + 1 in every module', `All ${lessons}`],
    ['Case Simulator', '1 case', `All ${cases} cases`],
    ['Quiz Bank', 'Questions from the free lessons', 'Every question'],
    ['Flashcards', 'Spectrum deck', 'All five decks'],
    ['Build-a-Regimen', '3 syndromes', 'Every syndrome'],
    ['Daily Bug Challenge, Gram Stain Lab, Mechanism Theatre', true, true],
    ['Progress saved to your account', true, true],
  ];
  const perDay = (price.rupees / 365).toFixed(2);
  const freeList = ['Ward mode: 3 common infections and 10 common drugs', 'Pick a bug, a grid preview, and the summary of every drug and organism page', 'All of Module 0, and the first lesson of every other module', '1 patient case and the Daily Bug Challenge', 'Gram Stain Lab and Mechanism Theatre'];
  const fullList = ['Ward mode: every infection and every drug card', 'Unlimited surgery, children’s dose and interaction searches', `All ${lessons} lessons in ${modules.length} modules`, `All ${cases} patient cases, admission to stop date`, 'Every quiz question and all five flashcard decks', 'Build-a-Regimen for every syndrome', 'Progress saved to your account on every device', 'Every new lesson and case added this year'];
  return (
    <div className="bench-page bg-bench text-bench-ink">
      <Container className="py-10 sm:py-16">
        <p className="label !text-[0.8125rem] text-agar">Free and Pro</p>
        <h1 className="mt-3 max-w-3xl text-[2.6rem] leading-[1.02] sm:text-6xl">Unlock <Gradient on="bench">all of Bug &amp; Drug</Gradient></h1>
        <p className="mt-4 max-w-2xl text-[1.125rem] text-bench-muted">Every lesson, case, question and flashcard, written by a practising physician. One payment, no auto-renewal.</p>

        <div className="mt-10 grid items-stretch gap-6 md:grid-cols-2">
          <PixelCard theme="dark" colors={['#2e3136', '#3d424a', '#5b5f66']} gap={6} speed={30} trigger="hover" opacity={0.6} radius={18} className="!h-auto !w-full !place-items-stretch">
            <div className="relative z-[3] m-2 flex h-[calc(100%-1rem)] flex-col rounded-[13px] bg-[#16171a]/90 p-6">
              <p className="label !text-[0.8125rem] text-bench-muted">Free</p>
              <p className="mt-3 font-display text-6xl font-black tabular-nums">₹0</p>
              <p className="mt-1 text-bench-muted">No sign-in needed</p>
              <ul className="mt-6 flex-1 space-y-3 text-[1.0625rem]">
                {freeList.map((x) => <li key={x} className="flex gap-3"><Check className="mt-1 size-5 shrink-0 text-bench-muted" aria-hidden />{x}</li>)}
              </ul>
              <ButtonLink href="/learn" variant="bench" className="mt-7 w-full">Start free</ButtonLink>
            </div>
          </PixelCard>

          <PixelCard theme="dark" colors={['#5b47d6', '#a796ff', '#d9d0ff']} gap={6} speed={24} trigger="hover" intro radius={18} className="!h-auto !w-full !place-items-stretch ring-2 ring-agar">
            <div id="offer" className="relative z-[3] m-2 flex h-[calc(100%-1rem)] flex-col rounded-[13px] bg-[#16171a]/90 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="label !text-[0.8125rem] text-agar">Pro</p>
                {price.founding && <span className="rounded-full bg-agar px-3 py-1 font-mono text-[0.75rem] font-semibold text-ink">{price.left} of {s.offer.introLimit} places left at this price</span>}
              </div>
              <p className="mt-3 flex items-baseline gap-3">
                <span className="font-display text-6xl font-black tabular-nums text-agar">₹{price.rupees}</span>
                {price.founding && <s className="text-2xl text-bench-muted tabular-nums">₹{s.offer.regularPrice}</s>}
              </p>
              <p className="mt-1 text-bench-muted">{price.founding ? `${s.offer.introBilling}, then ₹${s.offer.regularPrice} ${s.offer.regularBilling}` : s.offer.regularBilling} · about ₹{perDay} a day</p>
              <ul className="mt-6 flex-1 space-y-3 text-[1.0625rem]">
                {fullList.map((x) => <li key={x} className="flex gap-3"><Check className="mt-1 size-5 shrink-0 text-agar" aria-hidden />{x}</li>)}
              </ul>
              <div className="mt-7">
                {v?.pro ? (
                  <>
                    <p className="text-[1.0625rem]">You have Pro until {fmt(v.until)}.</p>
                    <p className="mt-2 text-[1rem] text-bench-muted">Paying again adds a year to your current end date.</p>
                    <div className="mt-4"><PayButton signedIn label={`Add a year · ₹${price.rupees}`} /></div>
                  </>
                ) : (
                  <PayButton signedIn={!!v} label={`Unlock Pro · ₹${price.rupees}`} />
                )}
              </div>
            </div>
          </PixelCard>
        </div>

        {!v?.pro && <div className="mt-6"><AccessCode signedIn={!!v} /></div>}

        <ul className="mt-8 grid gap-3 text-[1rem] text-bench-muted sm:grid-cols-2 lg:grid-cols-4">
          <li className="flex gap-2"><ShieldCheck className="size-5 shrink-0 text-agar" aria-hidden />Full refund within 7 days if it is not for you</li>
          <li className="flex gap-2"><Repeat className="size-5 shrink-0 text-agar" aria-hidden />One payment. It never renews by itself</li>
          <li className="flex gap-2"><CreditCard className="size-5 shrink-0 text-agar" aria-hidden />UPI, cards and netbanking through Razorpay</li>
          <li className="flex gap-2"><KeyRound className="size-5 shrink-0 text-agar" aria-hidden />One MedWise account for Bug &amp; Drug and the ECG course</li>
        </ul>

        <h2 className="mt-16 text-3xl sm:text-4xl">Free and Pro, side by side</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead><tr className="border-b-2 border-bench-ink"><th className="label py-3 pr-3 !text-[0.75rem] font-medium"><span className="sr-only">Feature</span></th><th className="label px-3 py-3 !text-[0.75rem] font-medium">Free</th><th className="label px-3 py-3 !text-[0.75rem] font-medium text-agar">Pro</th></tr></thead>
            <tbody>
              {rows.map(([what, free, pro]) => (
                <tr key={what} className="border-b border-bench-rule">
                  <td className="py-3 pr-3 text-[1.0625rem]">{what}</td>
                  {[free, pro].map((x, i) => <td key={i} className="px-3 py-3 text-[1rem]">{x === true ? <Check className="size-5 text-agar" aria-label="Included" /> : x === false ? <Minus className="size-5 text-bench-muted" aria-label="Not included" /> : x}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-[0.875rem] text-bench-muted">
          By paying you agree to the <Link href="/terms" className="underline underline-offset-2">terms</Link> and <Link href="/refunds" className="underline underline-offset-2">refund policy</Link>.
        </p>
      </Container>
    </div>
  );
}

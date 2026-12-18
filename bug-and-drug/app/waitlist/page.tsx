import { Gradient } from '@/components/Gradient';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui';
import { WaitlistForm } from '@/components/WaitlistForm';
import { loadDrugs, loadModules, loadOrganisms, loadSettings, loadWardPathways } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Join the waitlist',
  description: 'MedWise Bug & Drug opens soon: bugs, drugs, doses, stewardship and cases in one app. Join the waitlist.',
};

const QUESTIONS = ['Is it really an infection?', 'Where is it?', 'Which bugs are likely?', 'How sick is the patient?', 'What does resistance say?', 'Narrowest drug that works?', 'What dose, which route?', 'When do I review and stop?'];

export default function WaitlistPage() {
  const s = loadSettings();
  const modules = loadModules();
  const lessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  const ward = loadWardPathways();
  const situations = ward.reduce((n, p) => n + Object.keys(p.plans).length, 0);
  const parts = [
    { name: 'Bugs', what: `${loadOrganisms().length} organisms: where they live, what they cause, how they resist.`, href: '/reference' },
    { name: 'Drugs', what: `${loadDrugs().length} antibiotics on one Spectrum Matrix, with India notes and sources.`, href: '/reference' },
    { name: 'Doses', what: 'Loading doses, renal adjustment and the bedside doses for common syndromes.', href: '/ward' },
    { name: 'Stewardship', what: `${modules.length} modules and ${lessons} lessons, from the first dose to the stop date.`, href: '/learn' },
    { name: 'Cases', what: `Ward mode: ${situations} situations from ${ward.length} syndromes, plus patient cases day 0 to day 7.`, href: '/practice' },
  ];
  return (
    <Container narrow className="py-10 sm:py-14">
      <p className="font-mono text-[0.8125rem] uppercase tracking-[0.05em] text-red">Opening soon</p>
      <h1 className="mt-2 text-[2.6rem] leading-[1.02] sm:text-6xl">Skip the <Gradient>hard way.</Gradient></h1>
      <p className="mt-5 max-w-2xl text-[1.1875rem] leading-relaxed text-ink-soft">
        Most of us learnt antibiotics through wrong prescriptions, angry consultants and night duties. {s.brand.product} puts it all in one place, so you can learn it properly, before the patient in bed 12.
      </p>

      <div className="mt-8 max-w-2xl"><WaitlistForm formUrl={s.waitlistFormUrl} /></div>

      <h2 className="mt-14 text-3xl sm:text-4xl">One app, five things</h2>
      <ul className="mt-5 divide-y divide-rule border-y border-rule">
        {parts.map((p) => (
          <li key={p.name}>
            <Link href={p.href} className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-4 sm:grid-cols-[11rem_1fr_auto]">
              <span className="font-display text-2xl font-bold">{p.name}</span>
              <span className="col-start-1 text-[1.0625rem] text-ink-soft sm:col-start-2 sm:row-start-1">{p.what}</span>
              <ArrowRight className="col-start-2 row-span-2 row-start-1 size-5 text-muted transition-transform group-hover:translate-x-1 sm:col-start-3 sm:row-span-1" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-14 text-3xl sm:text-4xl">Start with the 8 questions</h2>
      <p className="mt-3 text-[1.0625rem] text-ink-soft">Ask them before every antibiotic. The app teaches the answers, one patient at a time.</p>
      <ol className="mt-5 grid gap-x-8 gap-y-2 sm:grid-cols-2">
        {QUESTIONS.map((q, i) => (
          <li key={q} className="flex gap-3 text-[1.125rem]"><span className="w-6 font-mono text-marker">{i + 1}.</span>{q}</li>
        ))}
      </ol>

      <div className="mt-14 rounded-[10px] border border-rule-strong bg-cream-raised p-6">
        <p className="text-[1.125rem]">Can’t wait? Pick a bug on the Spectrum Matrix now, free, no sign-in.</p>
        <Link href="/reference" className="mt-3 inline-flex items-center gap-2 font-semibold text-marker underline underline-offset-4">Try the Spectrum Matrix <ArrowRight className="size-4" aria-hidden /></Link>
      </div>
      <p className="mt-6 text-[0.9375rem] text-muted">Built by a resident, for residents. <Link href="/about" className="underline underline-offset-4">About the founder</Link> · <Link href="/privacy" className="underline underline-offset-4">Privacy</Link></p>
    </Container>
  );
}

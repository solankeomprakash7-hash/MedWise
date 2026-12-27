import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui';
import { business } from '@/lib/business';
import { AboutLanyard, AboutName } from '@/components/AboutHero';

export const metadata: Metadata = {
  title: 'About Dr Omprakash Solanke',
  description: 'Dr Omprakash Solanke, MBBS, DNB Medicine resident and founder of MedWise: why I built MedWise Bug & Drug.',
};

export default function AboutPage() {
  const b = business();
  return (
    <Container className="py-10 sm:py-14">
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10">
        <div className="md:order-2">
          <AboutLanyard />
        </div>
        <div className="md:order-1">
          <p className="label text-red">About me</p>
          <h1 className="sr-only">Dr Omprakash Solanke</h1>
          <div className="mt-3"><AboutName /></div>
          <p className="mt-3 text-[1.125rem] text-ink-soft">MBBS, DNB Medicine resident · Founder of MedWise</p>
          <p className="mt-5 max-w-md text-[1.1875rem] leading-snug"><strong className="font-semibold">Stethoscope in one hand, AI in the other.</strong> I believe <strong className="bg-agar/25 px-1 font-semibold [box-decoration-break:clone]">doctors using AI will bring the next revolutionary change</strong> in healthcare and patient outcomes.</p>
          <p className="mt-6 max-w-md border-l-4 border-agar-deep pl-4 font-serif text-[1.375rem] italic leading-snug">“I build the learning tools I wish I’d had.”</p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl">
      <div className="mt-12 grid gap-8 text-[1.125rem] leading-relaxed">
        <section>
          <h2 className="font-title text-[1.625rem] font-extrabold">Why antibiotics</h2>
          <p className="mt-3"><strong className="bg-agar/25 px-1 font-semibold text-ink [box-decoration-break:clone]">Antibiotics are the drugs we prescribe most and are taught least.</strong> On the ward, the question is never “name the mechanism of ceftriaxone”. It is: this patient, this culture report, this hospital. <strong className="bg-agar/25 px-1 font-semibold text-ink [box-decoration-break:clone]">Which drug, what dose, and when do I stop?</strong></p>
        </section>
        <section>
          <h2 className="font-title text-[1.625rem] font-extrabold">Why India needs its own</h2>
          <p className="mt-3">In India that question is harder. <strong className="bg-agar/25 px-1 font-semibold text-ink [box-decoration-break:clone]">ESBL and carbapenem resistance are common in our wards,</strong> scrub typhus and enteric fever walk into casualty every week, and most charts we learn from were made for somewhere else.</p>
        </section>
        <section>
          <h2 className="font-title text-[1.625rem] font-extrabold">What Bug &amp; Drug is</h2>
          <p className="mt-3">My attempt to put the whole picture in one place: <strong className="bg-agar/25 px-1 font-semibold text-ink [box-decoration-break:clone]">every antibiotic against every organism, each rating with its reason and its source,</strong> and lessons and cases that turn that chart into prescribing decisions.</p>
        </section>
        <section>
          <h2 className="font-title text-[1.625rem] font-extrabold">How it grows</h2>
          <p className="mt-3">I build MedWise alongside my duties, so it grows a little every week, and much of it comes from what learners ask me. If something is unclear, wrong or missing, please tell me. <strong className="bg-agar/25 px-1 font-semibold text-ink [box-decoration-break:clone]">I read every message.</strong></p>
        </section>
        <p className="hand text-[1.6rem] text-marker">Dr Omprakash</p>
      </div>

      <div className="mt-12 rounded-[12px] border border-rule-strong bg-cream-raised p-5 sm:p-7">
        <h2 className="text-2xl">Say hello</h2>
        <p className="mt-2 text-ink-soft">Doubts, suggestions, a correction, or just to tell me how it’s going.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {b.whatsapp && <a href={b.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-[8px] bg-marker px-5 font-semibold text-white max-sm:w-full max-sm:justify-center">Join the WhatsApp community</a>}
          {b.instagram && <a href={b.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center rounded-[8px] border border-ink px-5 font-semibold max-sm:w-full max-sm:justify-center">MedWise on Instagram</a>}
          <Link href="/contact" className="inline-flex min-h-12 items-center rounded-[8px] border border-ink px-5 font-semibold max-sm:w-full max-sm:justify-center">Contact</Link>
        </div>
      </div>

      <p className="mt-10 text-ink-soft">New here? <Link href="/guide" className="font-semibold text-marker underline underline-offset-4">Read the two-minute guide</Link>.</p>
      </div>
    </Container>
  );
}

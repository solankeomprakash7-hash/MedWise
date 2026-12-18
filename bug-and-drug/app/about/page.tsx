import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui';
import { business } from '@/lib/business';
import { FounderCard } from '@/components/FounderCard';

export const metadata: Metadata = {
  title: 'About the founder',
  description: 'Dr Omprakash Solanke, DNB Medicine and founder of MedWise, on why he built MedWise Bug & Drug.',
};

export default function AboutPage() {
  const b = business();
  return (
    <Container className="py-10 sm:py-14">
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10">
        <div className="md:order-2">
          <FounderCard />
        </div>
        <div className="md:order-1">
          <p className="label text-red">The founder</p>
          <h1 className="mt-3 text-[2.4rem] leading-[1.02] sm:text-6xl">Dr Omprakash Solanke</h1>
          <p className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-ink px-3 py-1 font-mono text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-cream">Founder</span>
            <span className="rounded-full border border-ink px-3 py-1 font-mono text-[0.75rem] font-semibold uppercase tracking-[0.08em]">DNB Medicine</span>
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl">
      <div className="mt-10 grid gap-5 text-[1.125rem] leading-relaxed">
        <p>Hi, I’m Omprakash. I’m a DNB General Medicine resident, and I build the learning tools I wish I’d had.</p>
        <p>Antibiotics are the drugs we prescribe most and are taught least. On the ward, the question is never “name the mechanism of ceftriaxone”. It is: this patient, this culture report, this hospital. Which drug, what dose, and when do I stop?</p>
        <p>In India that question is harder. ESBL and carbapenem resistance are common in our wards, scrub typhus and enteric fever walk into casualty every week, and most charts we learn from were made for somewhere else.</p>
        <p>Bug &amp; Drug is my attempt to put the whole picture in one place: every antibiotic against every organism, each rating with its reason and its source, and lessons and cases that turn that chart into prescribing decisions.</p>
        <p>I build MedWise alongside my duties, so it grows a little every week, and much of it comes from what learners ask me. If something is unclear, wrong or missing, please tell me. I read every message.</p>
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

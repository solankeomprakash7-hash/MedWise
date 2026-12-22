import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui';
import { Gradient } from '@/components/Gradient';
import { SpecialtyFinder } from '@/components/finder/SpecialtyFinder';
import { specialtyItems } from '@/lib/specialties';

export const metadata: Metadata = {
  title: 'Specialties: paediatric antibiotics (IAP, ICMR, WHO)',
  description: 'Search antibiotics by a child’s condition or a drug: dose and duration from IAP, ICMR and WHO guidelines. Surgical prophylaxis has its own page.',
};

export default function SpecialtiesPage() {
  return (
    <>
      <section className="border-b border-bench-rule bg-bench text-bench-ink">
        <Container className="py-7 sm:py-10">
          <p className="label !text-[0.8125rem]"><Gradient on="bench">Paediatrics · IAP, ICMR and WHO</Gradient></p>
          <h1 className="mt-2 font-title text-[2.25rem] font-extrabold leading-[1] tracking-[-0.015em] sm:text-[3.5rem]">Specialties</h1>
          <p className="mt-3 max-w-2xl font-serif text-[1.125rem] leading-[1.45] text-bench-ink/85">
            Type a child’s condition or a drug. Each card gives the drug, dose and duration with its source; Indian guidelines first.
          </p>
        </Container>
      </section>
      <Container className="pb-16 pt-5">
        <SpecialtyFinder items={specialtyItems().filter((it) => it.section === 'Paediatrics')} />
        <section aria-labelledby="soon" className="mt-10 rounded-[14px] border border-dashed border-rule-strong bg-cream-raised p-5">
          <h2 id="soon" className="font-title text-[1.25rem] font-extrabold">More specialties</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            <li><Link href="/surgery" className="inline-flex min-h-11 items-center rounded-full bg-marker px-4 font-semibold text-cream">Surgical prophylaxis →</Link></li>
            <li className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rule-strong px-3.5 font-semibold text-ink-soft">Obs & Gynae <span className="label rounded-full bg-gold-wash px-2 !text-[0.6875rem] text-gold-ink">Under review</span></li>
          </ul>
        </section>
      </Container>
    </>
  );
}

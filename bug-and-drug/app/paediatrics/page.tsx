import type { Metadata } from 'next';
import { WardScreen } from '@/components/ward/WardScreen';
import { SpecialtyFinder } from '@/components/finder/SpecialtyFinder';
import { specialtyItems } from '@/lib/specialties';

export const metadata: Metadata = {
  title: 'Paediatrics: children’s antibiotic doses (IAP, ICMR, WHO)',
  description: 'Search antibiotics by a child’s condition or a drug: dose and duration from IAP, ICMR and WHO guidelines, worked out for the child’s weight.',
};

export default function PaediatricsPage() {
  return (
    <WardScreen active="/paediatrics" title="Children’s doses">
        <SpecialtyFinder items={specialtyItems().filter((it) => it.section === 'Paediatrics')} />
        <section aria-labelledby="soon" className="mt-10 rounded-[14px] border border-dashed border-rule-strong bg-cream-raised p-5">
          <h2 id="soon" className="font-title text-[1.25rem] font-extrabold">More specialties</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            <li className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rule-strong px-3.5 font-semibold text-ink-soft">Obs & Gynae <span className="label rounded-full bg-gold-wash px-2 !text-[0.6875rem] text-gold-ink">Under review</span></li>
          </ul>
        </section>
    </WardScreen>
  );
}

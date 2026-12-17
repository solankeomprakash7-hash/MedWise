import type { Metadata } from 'next';
import { OptionCarousel } from '@/components/OptionCarousel';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { CaseScore } from '@/components/practice/CaseScore';
import { Container } from '@/components/ui';
import { loadCases, loadSettings } from '@/lib/content';

export const metadata: Metadata = { title: 'Case Simulator', description: 'Treat a patient from day 0 to the stop date. Five meters score every antibiotic decision.' };

export default function CasesPage() {
  const cases = loadCases().sort((a, b) => Number(b.free) - Number(a.free));
  return (
    <Container className="py-10 sm:py-14">
      <PracticeHead kicker="Practice · Case Simulator" title="Treat the patient" intro="Choose the empirical therapy, read the culture, narrow or switch, and set the stop date. Five meters score Outcome, Spectrum used, Collateral damage, Cost and Toxicity, and the Redundancy Detector stops any overlapping regimen." />
      <OptionCarousel
        label="Choose a patient"
        options={cases.map((c) => ({
          id: c.id,
          href: `/practice/case-simulator/${c.id}`,
          kicker: loadSettings().previewAllLessons ? c.syndrome : `${c.syndrome} · ${c.free ? 'Free' : 'Full plan'}`,
          title: c.title,
          summary: c.patient,
          meta: <>{c.steps.length} decisions · day {c.steps[0].day}–{c.steps[c.steps.length - 1].day} <CaseScore id={c.id} /></>,
          cta: 'Treat this patient',
        }))}
      />
    </Container>
  );
}

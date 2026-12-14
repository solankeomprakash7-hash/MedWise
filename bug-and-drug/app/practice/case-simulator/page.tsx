import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { CaseScore } from '@/components/practice/CaseScore';
import { Badge, Container } from '@/components/ui';
import { loadCases, loadSettings } from '@/lib/content';

export const metadata: Metadata = { title: 'Case Simulator', description: 'Treat a patient from day 0 to the stop date. Five meters score every antibiotic decision.' };

export default function CasesPage() {
  const cases = loadCases().sort((a, b) => Number(b.free) - Number(a.free));
  return (
    <Container className="py-10 sm:py-14">
      <PracticeHead kicker="Practice · Case Simulator" title="Treat the patient" intro="Choose the empirical therapy, read the culture, narrow or switch, and set the stop date. Five meters score Outcome, Spectrum used, Collateral damage, Cost and Toxicity, and the Redundancy Detector stops any overlapping regimen." />
      <ul className="mt-10 grid gap-4 sm:grid-cols-2">
        {cases.map((c) => (
          <li key={c.id} className="reveal">
            <Link href={`/practice/case-simulator/${c.id}`} className="lift group flex h-full flex-col rounded-[12px] border border-rule bg-cream-raised p-6 hover:border-ink">
              <div className="flex items-center gap-2"><Badge tone="muted">{c.syndrome}</Badge>{loadSettings().previewAllLessons ? null : c.free ? <Badge tone="green">Free</Badge> : <Badge tone="gold">Premium</Badge>}</div>
              <h2 className="mt-3 text-2xl group-hover:text-red">{c.title}</h2>
              <p className="mt-2 line-clamp-3 flex-1 text-ink-soft">{c.patient}</p>
              <p className="label mt-4 flex items-center justify-between !text-[0.75rem] text-muted"><span>{c.steps.length} decisions · day {c.steps[0].day}–{c.steps[c.steps.length - 1].day} <CaseScore id={c.id} /></span><ArrowRight className="size-4 text-red" aria-hidden /></p>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/LegalPage';
import { SourceList } from '@/components/reference';
import { loadSources } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Sources, editorial and correction policy',
  description: 'Who writes MedWise Bug & Drug, which guidelines it uses (ICMR, NCDC, WHO AWaRe, IDSA, IAP), what it is for, and how to report an error.',
};

const isLabel = (id: string) => id.startsWith('fda-') || ['emc-smpc', 'medsafe-datasheet', 'product-label'].includes(id);

export default function EditorialPage() {
  const sources = loadSources().filter((s) => s.id !== 'nmc-cbme').map((s) => ({ id: s.id, full: s.full, url: s.url ?? undefined }));
  return (
    <LegalPage title="Sources and corrections" updated="27 December 2026">
      <h2>Who writes it</h2>
      <p>Bug &amp; Drug is written by Dr Omprakash Solanke, MBBS, DNB Medicine resident and founder of MedWise. <Link href="/about">More about the author</Link>.</p>

      <h2>Where the content comes from</h2>
      <ul>
        <li>Each coverage rating in the <Link href="/reference">Spectrum Matrix</Link> has a one-line reason and its source.</li>
        <li><Link href="/ward">Ward mode</Link> shows the ICMR AMRTG 2025 recommendations as ICMR gives them, with a link to the ICMR page.</li>
        <li><Link href="/paediatrics">Children’s doses</Link> name the guideline they come from, such as IAP, ICMR or WHO.</li>
        <li>Access, Watch and Reserve labels follow the WHO AWaRe classification.</li>
        <li>Where a source gives no exact figure, the page says so. We do not fill the gap with a guess.</li>
      </ul>

      <h2>Education, not a prescription</h2>
      <p>Everything here is educational. Ward mode shows what published guidelines recommend, and the dose calculator only does the arithmetic on a published dose. Neither knows your patient. Follow your local antibiogram, hospital policy and treating consultant; the treating clinician’s judgement is final. It is not for self-treatment.</p>

      <h2>Corrections</h2>
      <p>If a rating, dose or statement looks wrong, <Link href="/contact">tell us</Link> the page and what your source says. We check it against the source and correct the page if it is wrong.</p>

      <h2>Guidelines and references</h2>
      <SourceList sources={sources.filter((s) => !isLabel(s.id))} />
      <h2>Prescribing information</h2>
      <SourceList sources={sources.filter((s) => isLabel(s.id))} />
    </LegalPage>
  );
}

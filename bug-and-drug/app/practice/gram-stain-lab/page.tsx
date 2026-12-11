import type { Metadata } from 'next';
import { GramLab } from '@/components/practice/GramLab';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { Container } from '@/components/ui';
import { loadOrganisms } from '@/lib/content';

export const metadata: Metadata = { title: 'Gram Stain Lab', description: 'Stain a virtual slide step by step and read the result.' };

export default function GramLabPage() {
  const orgs = loadOrganisms().filter((o) => !o.phenotype_of && !o.id.startsWith('cre-') && (o.gram === 'positive' || o.gram === 'negative'))
    .map((o) => ({ id: o.id, short: o.short, name: o.name, gram: o.gram as 'positive' | 'negative', shape: o.shape }));
  return (
    <Container className="py-10 sm:py-14">
      <PracticeHead kicker="Practice · Gram Stain Lab" title="Stain the slide" intro="Apply the four reagents in order, choose how long to decolourise, then read the slide. Get the timing wrong and you will see the classic artefacts." />
      <GramLab organisms={orgs} />
    </Container>
  );
}

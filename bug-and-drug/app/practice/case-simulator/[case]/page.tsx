import { RelatedLinks } from '@/components/RelatedLinks';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CaseRunner } from '@/components/practice/CaseRunner';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { Badge, Container } from '@/components/ui';
import { loadCases, loadPearls, loadSources } from '@/lib/content';
import { getLiteMatrix } from '@/lib/matrixData';
import { caseOpen } from '@/lib/access';
import { loadSettings } from '@/lib/content';
import { getViewer } from '@/lib/server/viewer';
import { Paywall } from '@/components/account/Paywall';

export function generateStaticParams() {
  return loadCases().map((c) => ({ case: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ case: string }> }): Promise<Metadata> {
  const id = (await params).case;
  const c = loadCases().find((x) => x.id === id);
  return c ? { title: `${c.title} · Case Simulator`, description: `${c.syndrome}: treat the patient from day 0 to the stop date.`, ...(c.free ? {} : { robots: { index: false, follow: true } }) } : {};
}

export default async function CasePage({ params }: { params: Promise<{ case: string }> }) {
  const id = (await params).case;
  const c = loadCases().find((x) => x.id === id);
  if (!c) notFound();
  const viewer = await getViewer();
  const sources = Object.fromEntries(loadSources().map((s) => [s.id, { short: s.short, url: s.url ?? undefined }]));
  const pearls = loadPearls().map(({ drugs, title, note, verdict }) => ({ drugs, title, note, verdict }));
  return (
    <Container narrow className="py-10 sm:py-14">
      <PracticeHead kicker={`Case Simulator · ${c.syndrome}`} title={c.title} intro={loadSettings().previewAllLessons ? undefined : <span className="inline-flex gap-2">{c.free ? <Badge tone="green">Free case</Badge> : <Badge tone="gold">Premium case</Badge>}</span>} back={{ href: '/practice/case-simulator', label: 'All cases' }} />
      {caseOpen(c, loadSettings(), viewer)
        ? <CaseRunner data={c} matrix={getLiteMatrix()} pearls={pearls} sources={sources} />
        : <><p className="mt-8 text-[1.125rem] leading-relaxed">{c.patient}</p><Paywall title="Premium case" body="One case is free. This patient, and every other case, unlocks with the Founding Member plan." signedIn={!!viewer} /></>}
      <RelatedLinks title="Read around this case" links={[
        { href: '/ward', label: 'Guideline recommendations by infection' },
        { href: '/learn/syndrome-playbooks', label: 'Syndrome playbooks: lessons by infection' },
        { href: '/reference', label: 'Antibiotic coverage chart' },
      ]} />
    </Container>
  );
}

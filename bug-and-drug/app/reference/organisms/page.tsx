import type { Metadata } from 'next';
import { HomeSearch } from '@/components/HomeSearch';
import { searchItems } from '@/lib/searchItems';
import { FoldList, LookupScreen } from '@/components/reference';
import { getReferenceIndex } from '@/lib/reference';

export const metadata: Metadata = { title: 'Gram-positive and Gram-negative bacteria guide', description: 'Every organism in the antibiotic chart: Gram stain, habitat, infections, intrinsic resistance and the drugs of choice.' };

export default function OrganismsIndex() {
  const { groups } = getReferenceIndex();
  const total = groups.reduce((n, g) => n + g.orgs.length, 0);
  return (
    <LookupScreen active="/reference/organisms" title="Bugs by group" intro={`${total} organisms. Resistant forms (MRSA, ESBL, CRE, CRAB) have their own pages.`}>
      <HomeSearch items={searchItems()} placeholder="Bug, e.g. MRSA, ESBL" />
      <h2 className="mb-2.5 mt-7 text-[1.125rem] font-bold">All groups</h2>
      <FoldList groups={groups.map((g) => ({ id: g.id, name: g.name, items: g.orgs.map((o) => ({ href: `/reference/organisms/${o.id}`, name: o.short, sub: o.short !== o.name ? o.name : undefined, italic: true })) }))} />
    </LookupScreen>
  );
}

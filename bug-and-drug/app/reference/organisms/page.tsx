import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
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
      <FoldList groups={groups.map((g) => ({ id: g.id, name: g.name, names: g.orgs.map((o) => o.short), plain: true,
        rows: g.orgs.map((o) => (
          <li key={o.id}>
            <Link href={`/reference/organisms/${o.id}`} className="lift flex h-full min-h-14 items-center gap-3 rounded-[12px] border border-rule bg-cream px-3.5 py-2.5 hover:border-ink">
              <span className="min-w-0 flex-1"><span className="block text-[1.0625rem] font-semibold italic leading-snug">{o.short}</span>{o.short !== o.name && <span className="block text-[0.875rem] leading-snug text-muted">{o.name}</span>}</span>
              <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        )) }))} />
    </LookupScreen>
  );
}

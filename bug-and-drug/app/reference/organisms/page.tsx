import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeSearch } from '@/components/HomeSearch';
import { searchItems } from '@/lib/searchItems';

import { ReferenceTabs } from '@/components/reference';
import { Container } from '@/components/ui';
import { getReferenceIndex } from '@/lib/reference';

export const metadata: Metadata = { title: 'Gram-positive and Gram-negative bacteria guide', description: 'Every organism in the antibiotic chart: Gram stain, habitat, infections, intrinsic resistance and the drugs of choice.' };

export default function OrganismsIndex() {
  const { groups } = getReferenceIndex();
  const total = groups.reduce((n, g) => n + g.orgs.length, 0);
  return (
    <Container className="py-8 sm:py-12">
      <h1 className="mt-3 text-4xl sm:text-5xl">Organisms</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">{total} organisms in {groups.length} groups, including the resistant forms (MRSA, ESBL, CRE, CRAB) as their own entries. Each page lists the drugs that cover it, narrowest first.</p>
      <div className="mt-6"><ReferenceTabs active="/reference/organisms" /></div>
      <div className="mt-5"><HomeSearch items={searchItems()} placeholder="Search an organism, e.g. MRSA, ESBL" /></div>
      <nav aria-label="Jump to group" className="mt-5 flex flex-wrap gap-2">
        {groups.map((g) => <a key={g.id} href={`#${g.id}`} className="label min-h-9 rounded-full border border-rule-strong px-3 py-2 !text-[0.75rem] text-ink-soft hover:border-red hover:text-red">{g.name}</a>)}
      </nav>
      <div className="mt-8 space-y-10">
        {groups.map((g) => (
          <section key={g.id} id={g.id} className="scroll-mt-24">
            <h2 className="border-b border-ink pb-2 text-2xl">{g.name} <span className="label align-middle !text-[0.75rem] text-muted">{g.orgs.length}</span></h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3">
              {g.orgs.map((o) => (
                <li key={o.id} className="border-b border-rule">
                  <Link href={`/reference/organisms/${o.id}`} className="flex min-h-12 flex-col justify-center py-2 pr-3 hover:text-red">
                    <span className="text-[1.0625rem] italic">{o.short}</span>
                    {o.short !== o.name && <span className="text-[0.9375rem] leading-tight text-muted">{o.name}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Container>
  );
}

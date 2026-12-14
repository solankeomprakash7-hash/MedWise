import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui';
import { SearchPanel } from '@/components/search/SearchPanel';

export const metadata: Metadata = { title: 'Search', description: 'Find any antibiotic, organism or lesson.' };

export default function SearchPage() {
  return (
    <Container narrow className="py-8 sm:py-12">
      <h1 className="text-[2rem] leading-tight sm:text-[2.6rem]">Look up a drug or bug</h1>
      <p className="mt-2 text-[1.0625rem] text-ink-soft">Type a name, or the shorthand you use on the ward.</p>
      <div className="mt-6"><SearchPanel /></div>
      <p className="mt-10 text-[1rem] text-muted">
        Want everything at once? <Link href="/reference" className="font-semibold text-marker underline underline-offset-4">Open the Spectrum Matrix</Link>
      </p>
    </Container>
  );
}

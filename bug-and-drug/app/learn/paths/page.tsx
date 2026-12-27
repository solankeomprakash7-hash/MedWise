import type { Metadata } from 'next';
import { Container, Kicker } from '@/components/ui';
import { PathCarousel } from '@/components/learn/Paths';

export const metadata: Metadata = { title: 'Antibiotic learning paths for students and residents', description: 'Modules in the right order for MBBS students, interns, residents, ICU teams, consultants and exam candidates.' };

export default function PathsPage() {
  return (
    <Container className="py-10 sm:py-14">
      <Kicker className="mt-6">Learning paths</Kicker>
      <h1 className="mt-3 text-4xl sm:text-5xl">Start where you are</h1>
      <p className="mt-3 max-w-2xl text-[1.0625rem] text-ink-soft">Each path puts the modules in the order that suits your stage. Your progress carries across paths.</p>
      <PathCarousel />
    </Container>
  );
}

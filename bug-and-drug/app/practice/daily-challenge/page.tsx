import type { Metadata } from 'next';
import { DailyChallenge } from '@/components/practice/DailyChallenge';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { Container } from '@/components/ui';
import { sourceShortNames } from '@/lib/matrixData';
import { challengePool } from '@/lib/practiceData';

export const metadata: Metadata = { title: 'Daily Bug Challenge', description: 'One antibiotic question a day. Keep your streak and share your result.' };

export default function DailyPage() {
  return (
    <Container narrow className="py-10 sm:py-14">
      <PracticeHead kicker="Practice · Daily Bug Challenge" title="Today’s question" intro="One question a day, new at midnight (India time). Answer once, keep your streak, and share your result to your story." />
      <DailyChallenge pool={challengePool()} sources={sourceShortNames()} />
    </Container>
  );
}

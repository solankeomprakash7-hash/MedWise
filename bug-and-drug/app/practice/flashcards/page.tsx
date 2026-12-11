import type { Metadata } from 'next';
import { Flashcards } from '@/components/practice/Flashcards';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { Container } from '@/components/ui';
import { buildFlashcards, DECKS } from '@/lib/flashcards';
import { sourceShortNames } from '@/lib/matrixData';

export const metadata: Metadata = { title: 'Flashcards', description: 'Spaced-repetition flashcards for antibiotic spectra, toxicities, doses and mechanisms.' };

export default function FlashcardsPage() {
  const cards = buildFlashcards().map(({ id, deck, front, back, hint, source }) => ({ id, deck, front, back, hint, source }));
  return (
    <Container narrow className="py-10 sm:py-14">
      <PracticeHead kicker="Practice · Flashcards" title="Spaced repetition" intro="Tap a card to flip it. “Got it” brings it back in 1, then 3, 7 and 14 days; “Again” shows it again before you finish. Twenty new cards a session." />
      <Flashcards cards={cards} decks={DECKS} sources={sourceShortNames()} />
    </Container>
  );
}

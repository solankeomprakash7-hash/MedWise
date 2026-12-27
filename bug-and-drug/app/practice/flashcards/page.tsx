import type { Metadata } from 'next';
import { Flashcards } from '@/components/practice/Flashcards';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { Container } from '@/components/ui';
import { buildFlashcards, DECKS } from '@/lib/flashcards';
import { sourceShortNames } from '@/lib/matrixData';
import { FREE_FLASHCARD_DECKS, hasFullAccess } from '@/lib/access';
import { loadSettings } from '@/lib/content';
import { getViewer } from '@/lib/server/viewer';
import { Paywall } from '@/components/account/Paywall';

export const metadata: Metadata = { title: 'Antibiotic flashcards', description: 'Spaced-repetition flashcards for antibiotic spectra, toxicities, doses and mechanisms.' };

export default async function FlashcardsPage() {
  const viewer = await getViewer();
  const full = hasFullAccess(loadSettings(), viewer);
  const cards = buildFlashcards().filter((c) => full || FREE_FLASHCARD_DECKS.includes(c.deck)).map(({ id, deck, front, back, hint, source }) => ({ id, deck, front, back, hint, source }));
  return (
    <Container narrow className="py-10 sm:py-14">
      <PracticeHead kicker="Practice · Flashcards" title="Spaced repetition" intro="Tap a card to flip it. “Got it” brings it back in 1, then 3, 7 and 14 days; “Again” shows it again before you finish. Twenty new cards a session." />
      <Flashcards cards={cards} decks={full ? DECKS : DECKS.filter((d) => FREE_FLASHCARD_DECKS.includes(d.id))} sources={sourceShortNames()} />
      {!full && <Paywall title="Four more decks" body="The Spectrum deck is free. Toxicity, Doses, Mechanism and Resistance decks unlock with the Founding Member plan." signedIn={!!viewer} />}
    </Container>
  );
}

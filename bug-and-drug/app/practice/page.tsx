import type { Metadata } from 'next';
import { Container, Kicker } from '@/components/ui';
import { loadCases, loadChallenges, loadFlashcards, loadQuizzes, loadTools } from '@/lib/content';

export const metadata: Metadata = { title: 'Practice' };

export default function PracticePage() {
  const tools = loadTools().filter((t) => t.section === 'Practice');
  const counts: Record<string, string> = {
    'case-simulator': `${loadCases().length} case ready`,
    'quiz-bank': `${loadQuizzes().reduce((n, q) => n + q.questions.length, 0)} questions so far`,
    flashcards: `${loadFlashcards().length} cards so far`,
    'daily-challenge': `${loadChallenges().length} challenges queued`,
  };
  return (
    <Container className="py-10 sm:py-14">
      <Kicker>Practice</Kicker>
      <h1 className="mt-3 text-4xl sm:text-5xl">Learn by doing</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">Treat patients, test yourself and drill what you have learned. These open in Phase 7; the sample content is already in place.</p>
      <ul className="mt-10 grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((t) => (
          <li key={t.id} className="flex flex-col bg-cream p-6">
            <h2 className="text-2xl">{t.name}</h2>
            <p className="mt-2 flex-1 text-ink-soft">{t.summary}</p>
            <p className="label mt-4 !text-[0.62rem] text-muted">{counts[t.id] ? `${counts[t.id]} · ` : ''}Opens in Phase {t.phase}</p>
          </li>
        ))}
      </ul>
    </Container>
  );
}

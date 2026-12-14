import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/ui';
import { buildFlashcards } from '@/lib/flashcards';
import { loadCases, loadMechanismActs, loadSyndromes, loadTools } from '@/lib/content';
import { bankQuestions, challengePool } from '@/lib/practiceData';

export const metadata: Metadata = { title: 'Practice', description: 'Treat virtual patients, drill antibiotic questions and flashcards, and play the Daily Bug Challenge.' };

export default function PracticePage() {
  const tools = loadTools().filter((t) => t.section === 'Practice');
  const counts: Record<string, string> = {
    'case-simulator': `${loadCases().length} patients`,
    'quiz-bank': `${bankQuestions().length} questions`,
    flashcards: `${buildFlashcards().length} cards`,
    'daily-challenge': `${challengePool().length} days of questions`,
    'gram-stain-lab': 'Every Gram-stainable organism',
    'mechanism-theatre': `${loadMechanismActs().length} drug classes`,
    'build-a-regimen': `${loadSyndromes().length} syndromes`,
    'agar-plate': '12 discs, 10 organisms',
  };
  return (
    <Container className="py-10 sm:py-14">
      <h1 className="mt-3 text-4xl sm:text-5xl">Learn by doing</h1>
      <p className="mt-3 max-w-2xl text-ink-soft">Treat patients, test yourself and drill what you have learned. Your scores, streak and flashcard boxes are saved on this device.</p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((t) => (
          <li key={t.id} className="reveal">
            <Link href={`/practice/${t.id}`} className="lift group flex h-full flex-col rounded-[12px] border border-rule bg-cream-raised p-6 hover:border-ink">
              <h2 className="text-2xl group-hover:text-red">{t.name}</h2>
              <p className="mt-2 flex-1 text-ink-soft">{t.summary}</p>
              <p className="label mt-4 flex items-center justify-between !text-[0.75rem] text-muted">{counts[t.id]}<ArrowRight className="size-4 text-red transition-transform group-hover:translate-x-1" aria-hidden /></p>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
  );
}

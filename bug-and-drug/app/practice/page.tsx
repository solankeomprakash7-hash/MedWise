import { LearnTabs } from '@/components/learn/LearnTabs';
import type { Metadata } from 'next';
import { ToolBento, type BentoTile } from '@/components/ToolBento';
import { Container } from '@/components/ui';
import { buildFlashcards } from '@/lib/flashcards';
import { loadCases, loadMechanismActs, loadSyndromes, loadTools } from '@/lib/content';
import { bankQuestions, challengePool } from '@/lib/practiceData';

export const metadata: Metadata = { title: 'Practise antibiotics: cases, quizzes and flashcards', description: 'Treat virtual patients, drill antibiotic questions and flashcards, and play the Daily Bug Challenge.' };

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
  };
  const byId = new Map(tools.map((t) => [t.id, t]));
  const t = (id: string) => byId.get(id)!;
  const tiles: BentoTile[] = [
    { href: '/practice/case-simulator', title: t('case-simulator').name, summary: t('case-simulator').summary, icon: 'case', meta: 'Start here', big: { figure: String(loadCases().length), caption: 'patients to treat, admission to stop date' }, cols: 2, rows: 2 },
    { href: '/practice/daily-challenge', title: t('daily-challenge').name, summary: t('daily-challenge').summary, icon: 'daily', meta: counts['daily-challenge'] },
    { href: '/practice/quiz-bank', title: t('quiz-bank').name, summary: t('quiz-bank').summary, icon: 'quiz', meta: counts['quiz-bank'] },
    { href: '/practice/flashcards', title: t('flashcards').name, summary: t('flashcards').summary, icon: 'cards', meta: counts.flashcards },
    { href: '/practice/gram-stain-lab', title: t('gram-stain-lab').name, summary: t('gram-stain-lab').summary, icon: 'gram', meta: 'Virtual slide' },
    { href: '/practice/mechanism-theatre', title: t('mechanism-theatre').name, summary: t('mechanism-theatre').summary, icon: 'theatre', meta: counts['mechanism-theatre'] },
    { href: '/practice/build-a-regimen', title: t('build-a-regimen').name, summary: t('build-a-regimen').summary, icon: 'regimen', meta: counts['build-a-regimen'], cols: 3 },
  ].filter((x) => byId.has(x.href.split('/').pop()!)) as BentoTile[];
  return (
    <div className="bench-page border-b border-bench-rule bg-bench pb-16 text-bench-ink">
      <Container className="py-8 sm:py-14">
        <LearnTabs on="practice" />
        <h1 className="mt-6 text-4xl sm:text-5xl">Learn by doing</h1>
        <p className="mt-3 max-w-2xl text-bench-muted">Treat patients, test yourself and drill what you have learned. Your scores, streak and flashcard boxes are saved on this device.</p>
        <div className="mt-10">
          <ToolBento tiles={tiles} skin="bench" rowHeight={200} />
        </div>
      </Container>
    </div>
  );
}

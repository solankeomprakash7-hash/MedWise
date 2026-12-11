import type { Metadata } from 'next';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { QuizBank } from '@/components/practice/QuizBank';
import { Container } from '@/components/ui';
import { bankFilters, bankQuestions } from '@/lib/practiceData';

export const metadata: Metadata = { title: 'Quiz Bank', description: 'Single-best-answer antibiotic questions by module, drug, organism and level, timed or untimed.' };

export default function QuizBankPage() {
  const qs = bankQuestions();
  const f = bankFilters();
  return (
    <Container narrow className="py-10 sm:py-14">
      <PracticeHead kicker="Practice · Quiz Bank" title={`${qs.length} questions`} intro="Every question from every lesson. Filter by module, drug, organism or level, go timed for exam practice, and come back to the ones you missed." />
      <QuizBank questions={qs} modules={f.modules} drugs={f.drugs} organisms={f.organisms} sources={f.sources} />
    </Container>
  );
}

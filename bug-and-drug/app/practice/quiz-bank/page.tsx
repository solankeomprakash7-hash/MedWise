import type { Metadata } from 'next';
import { PracticeHead } from '@/components/practice/PracticeHead';
import { QuizBank } from '@/components/practice/QuizBank';
import { Container } from '@/components/ui';
import { bankFilters, bankQuestions, freeQuestions } from '@/lib/practiceData';
import { hasFullAccess } from '@/lib/access';
import { loadSettings } from '@/lib/content';
import { getViewer } from '@/lib/server/viewer';
import { Paywall } from '@/components/account/Paywall';

export const metadata: Metadata = { title: 'Antibiotic quiz bank (MCQs)', description: 'Single-best-answer antibiotic questions by module, drug, organism and level, timed or untimed.' };

export default async function QuizBankPage() {
  const settings = loadSettings();
  const viewer = await getViewer();
  const full = hasFullAccess(settings, viewer);
  const all = bankQuestions();
  const qs = full ? all : freeQuestions(all, settings.freeLessonsPerModule);
  const f = bankFilters();
  return (
    <Container narrow className="py-10 sm:py-14">
      <PracticeHead kicker="Practice · Quiz Bank" title={`${all.length} questions`} intro="Every question from every lesson. Filter by module, drug, organism or level, go timed for exam practice, and come back to the ones you missed." />
      {!full && <Paywall title={`${qs.length} free questions`} body={`Free members practise the questions from the free lessons. All ${all.length} questions unlock with the Founding Member plan.`} signedIn={!!viewer} />}
      <QuizBank questions={qs} modules={f.modules} drugs={f.drugs} organisms={f.organisms} sources={f.sources} />
    </Container>
  );
}

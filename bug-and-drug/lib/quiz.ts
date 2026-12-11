/* Quiz scoring: pure, shared by lessons, the quiz bank and tests. */
export type QuizQuestion = { id: string; answer: string; options: { id: string }[] };

export function scoreQuiz(questions: QuizQuestion[], answers: Record<string, string | undefined>) {
  const answered = questions.filter((q) => answers[q.id] !== undefined);
  const correct = answered.filter((q) => answers[q.id] === q.answer);
  return {
    total: questions.length,
    answered: answered.length,
    score: correct.length,
    done: answered.length === questions.length,
    wrong: answered.filter((q) => answers[q.id] !== q.answer).map((q) => q.id),
    percent: questions.length ? Math.round((correct.length / questions.length) * 100) : 0,
  };
}

/** A short verdict for the result card. */
export function quizVerdict(percent: number) {
  if (percent === 100) return 'Perfect. You could teach this.';
  if (percent >= 80) return 'Strong. Review the one or two you missed.';
  if (percent >= 60) return 'Good start. Re-read the sections behind your misses.';
  return 'Worth another pass: read the explanations, then try again.';
}

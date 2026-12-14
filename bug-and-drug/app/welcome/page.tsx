import type { Metadata } from 'next';
import { WelcomeFlow, type CheckPick, type PathStart } from '@/components/welcome/WelcomeFlow';
import { loadModules, loadPaths } from '@/lib/content';
import { bankQuestions } from '@/lib/practiceData';
import { sourceShortNames } from '@/lib/matrixData';

export const metadata: Metadata = { title: 'Welcome', description: 'Tell us who you are and start in the right place.' };

/* The 5-question "Test what I know" check: one question from each step of the ladder, basics to advanced. */
const CHECK: [string, number][] = [
  ['bacteria-you-must-know', 0],
  ['how-antibiotics-kill', 1],
  ['drug-class-deep-dives', 1],
  ['how-bugs-fight-back', 2],
  ['stewardship-in-practice', 0],
];
/* Where the check sends people, by score. */
const START: { min: number; module: string; label: string }[] = [
  { min: 5, module: 'syndrome-playbooks', label: 'You know the drugs and the bugs. Start with the infection playbooks.' },
  { min: 3, module: 'drug-class-deep-dives', label: 'Your basics are solid. Start with the drug classes, one by one.' },
  { min: 0, module: 'bacteria-you-must-know', label: 'Start with the basics: the bacteria you must know.' },
];

export default function WelcomePage() {
  const modules = loadModules();
  const first = (moduleId: string) => {
    const m = modules.find((x) => x.id === moduleId)!;
    return { href: `/learn/${m.id}/${m.lessons[0].slug}`, lesson: m.lessons[0].title, module: m.title };
  };
  const paths: Record<string, PathStart> = Object.fromEntries(loadPaths().map((p) => [p.id, { title: p.title, ...first(p.modules[0]) }]));
  const qs = bankQuestions();
  const check: CheckPick[] = CHECK.map(([mod, idx]) => {
    const m = modules.find((x) => x.id === mod)!;
    const lessonQs = qs.filter((q) => q.module === mod && q.lesson === m.lessons[idx].slug);
    return lessonQs[0];
  });
  const starts = START.map((s) => ({ min: s.min, label: s.label, ...first(s.module) }));
  return <WelcomeFlow paths={paths} check={check} starts={starts} sources={sourceShortNames()} />;
}

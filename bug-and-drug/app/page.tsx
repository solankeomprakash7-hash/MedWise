import Link from 'next/link';
import { ArrowRight, BookOpen, FlaskConical, LibraryBig } from 'lucide-react';
import { ButtonLink, Container } from '@/components/ui';
import { CoverageSweep, type SweepCells, type SweepOrg } from '@/components/look/CoverageSweep';
import { glyphKind, gramTone } from '@/components/look/BugGlyph';
import { HomeBack, HomeShortcuts, PathMini, type HomeModule, type HomePath } from '@/components/home/HomeBack';
import { DailyChallenge } from '@/components/practice/DailyChallenge';
import { CollegeSignup } from '@/components/CollegeSignup';
import { withBase } from '@/lib/base';
import { loadCoverage, loadDrugs, loadModules, loadOrganisms, loadPaths, loadSettings } from '@/lib/content';
import { RATING_CODE } from '@/lib/compact';
import { challengePool } from '@/lib/practiceData';
import { sourceShortNames } from '@/lib/matrixData';
import { business } from '@/lib/business';

/* The hero demo: three drugs a ward reaches for, twelve bugs from across the matrix. */
const SWEEP_DRUGS = ['ceftriaxone', 'piperacillin-tazobactam', 'doxycycline'];
const SWEEP_ORGS = [
  'streptococcus-pyogenes', 'streptococcus-pneumoniae', 'mssa', 'mrsa',
  'enterococcus-faecalis', 'escherichia-coli', 'esbl-k-pneumoniae', 'pseudomonas-aeruginosa',
  'salmonella-typhi', 'bacteroides-fragilis', 'mycoplasma-pneumoniae', 'orientia-tsutsugamushi',
];
const SHORT: Record<string, string> = { 'piperacillin-tazobactam': 'Pip-taz' };

export default function Home() {
  const settings = loadSettings();
  const drugs = loadDrugs();
  const orgsAll = loadOrganisms();
  const coverage = loadCoverage();
  const modules = loadModules();

  // Coverage codes for the sweep, straight from the matrix (unreviewed cells show as "?" unless drafts are on).
  const byKey = new Map(coverage.map((c) => [`${c.drug}|${c.organism}`, c]));
  const cells: SweepCells = Object.fromEntries(SWEEP_DRUGS.map((d) => [d, SWEEP_ORGS.map((o) => {
    const c = byKey.get(`${d}|${o}`);
    if (!c || (!c.reviewed && !settings.showDraftRatings)) return 'X';
    return RATING_CODE[c.rating];
  }).join('')]));
  const sweepOrgs: SweepOrg[] = SWEEP_ORGS.map((id) => {
    const o = orgsAll.find((x) => x.id === id)!;
    return { id, short: o.short, kind: glyphKind(o.shape), tone: gramTone(o.gram), href: `/reference/organisms/${id}` };
  });
  const sweepDrugs = SWEEP_DRUGS.map((id) => ({ id, name: SHORT[id] ?? drugs.find((d) => d.id === id)!.name }));

  const homeModules: HomeModule[] = modules.map((m) => ({ id: m.id, number: m.number, title: m.title, lessons: m.lessons.map((l) => ({ slug: l.slug, title: l.title })) }));
  const homePaths: Record<string, HomePath> = Object.fromEntries(loadPaths().map((p) => [p.id, { id: p.id, title: p.title, modules: p.modules }]));
  const lessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  const { offer } = settings;

  return (
    <>
      {/* ---------- First visit: one headline, one live demo, one button ---------- */}
      <div className="home-new">
        <section className="bg-bench text-bench-ink">
          <Container className="grid items-center gap-8 pb-12 pt-8 sm:pb-16 sm:pt-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14 lg:pb-20 lg:pt-16">
            <div>
              <h1 className="text-[2.4rem] leading-[1.02] tracking-[-0.02em] sm:text-6xl">Which antibiotic covers which bug?</h1>
              <p className="mt-4 max-w-lg text-[1.125rem] leading-relaxed text-bench-muted sm:text-xl">
                Learn antibiotics step by step, from Gram stain to resistant organisms, with Indian practice built in. Free to start, no sign-in.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <ButtonLink href="/welcome?go=learn" size="lg" data-primary className="max-sm:w-full">Start learning free</ButtonLink>
                <Link href="/search" className="inline-flex min-h-11 items-center text-[1.0625rem] text-bench-muted underline-offset-4 hover:text-bench-ink hover:underline">or look up a drug</Link>
              </div>
            </div>
            <CoverageSweep drugs={sweepDrugs} orgs={sweepOrgs} cells={cells} />
          </Container>
        </section>

        <section className="py-14 sm:py-20">
          <Container>
            <h2 className="text-[1.9rem] leading-tight sm:text-[2.6rem]">What’s inside</h2>
            <ul className="mt-7 grid gap-4 sm:grid-cols-3">
              {[
                { icon: BookOpen, title: 'Learn', line: `${lessons} short lessons in one guided path, basics to advanced. ${settings.freeLessonsPerModule} free in every module.`, href: '/learn' },
                { icon: LibraryBig, title: 'Look up', line: `${drugs.length} antibiotics and ${orgsAll.length} bugs: what covers what, doses and traps, checked by specialists.`, href: '/reference' },
                { icon: FlaskConical, title: 'Practice', line: 'Treat a patient from day 0 to day 7, quick quizzes, flashcards and a daily question.', href: '/practice' },
              ].map(({ icon: Icon, title, line, href }) => (
                <li key={title} className="reveal">
                  <Link href={href} className="lift group flex h-full flex-col rounded-[12px] border border-rule bg-cream-raised p-5 hover:border-ink sm:p-6">
                    <Icon aria-hidden className="size-7 text-agar-deep" strokeWidth={1.7} />
                    <span className="mt-3 text-[1.375rem] font-semibold">{title}</span>
                    <span className="mt-1 text-[1.0625rem] leading-relaxed text-ink-soft">{line}</span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 font-semibold text-marker">Open <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" /></span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/about" className="mt-8 flex items-center gap-3 text-ink-soft hover:text-ink">
              <img src={withBase('/brand/founder.webp')} alt="" width={44} height={44} className="size-11 rounded-full object-cover ring-2 ring-agar/60" />
              <span>Written by <span className="font-semibold text-ink underline underline-offset-4">Dr Omprakash Solanke</span>, a DNB General Medicine resident, and checked by a microbiologist and an infectious disease specialist</span>
            </Link>
          </Container>
        </section>

        <section className="reveal border-t border-rule bg-paper/60 py-12 sm:py-16">
          <Container className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="label text-agar-deep">Founding Member</p>
              <p className="mt-1 text-[1.375rem] font-semibold leading-snug">Every lesson and case for ₹{offer.introPrice.toLocaleString('en-IN')}, for the first {offer.introLimit} members</p>
            </div>
            <ButtonLink href="/pricing" variant="ghost">View the offer</ButtonLink>
          </Container>
        </section>

        <section className="reveal py-14 sm:py-20">
          <Container narrow>
            <h2 className="text-[1.75rem] leading-tight sm:text-4xl">For medical colleges and departments</h2>
            <p className="mt-3 text-[1.0625rem] text-ink-soft">A college edition for batches is coming. Leave an email and we will write when it is ready.</p>
            <div className="mt-6"><CollegeSignup fallbackEmail={business().email} /></div>
          </Container>
        </section>
      </div>

      {/* ---------- Returning: continue, today's question, two shortcuts ---------- */}
      <div className="home-back">
        <section className="bg-bench text-bench-ink">
          <Container narrow className="pb-8 pt-8 sm:pb-12 sm:pt-12">
            <HomeBack paths={homePaths} modules={homeModules} />
          </Container>
        </section>
        <Container narrow className="py-8 sm:py-10">
          <div className="rounded-[16px] border border-rule bg-cream-raised p-5 sm:p-6">
            <DailyChallenge pool={challengePool()} sources={sourceShortNames()} compact />
          </div>
          <div className="mt-6"><HomeShortcuts /></div>
          <div className="mt-12"><PathMini paths={homePaths} modules={homeModules} /></div>
        </Container>
      </div>
    </>
  );
}

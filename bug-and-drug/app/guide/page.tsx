import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui';
import { Legend } from '@/components/Legend';
import { InstallButton } from '@/components/help/InstallButton';
import { Cocci } from '@/components/help/Cocci';
import { loadCases, loadDrugs, loadModules, loadOrganisms, loadSettings, loadTools } from '@/lib/content';

export const metadata: Metadata = {
  title: 'How to use Bug & Drug',
  description: 'A two-minute guide to the Spectrum Matrix, lessons, practice tools, your progress and installing the app.',
};

const SECTIONS = [
  ['start', 'Where to start'],
  ['matrix', 'Read the matrix'],
  ['compare', 'Compare drugs'],
  ['plate', 'The plate'],
  ['learn', 'Learn'],
  ['practice', 'Practice'],
  ['progress', 'Your progress'],
  ['install', 'Install the app'],
  ['faq', 'Questions'],
] as const;

export default function GuidePage() {
  const settings = loadSettings();
  const modules = loadModules();
  const lessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  const tools = loadTools().filter((t) => t.section === 'Practice');
  const toolHref = (id: string) => `/practice/${id}`;
  const free = settings.freeLessonsPerModule;

  return (
    <Container className="py-10 sm:py-14">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
        {/* Contents: a sticky list on large screens, a scrolling row of chips on phones */}
        <nav aria-label="On this page" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <p className="font-mono text-[0.75rem] uppercase tracking-[0.06em] text-muted">On this page</p>
          <ul className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:grid lg:gap-0.5 lg:overflow-visible lg:px-0">
            {SECTIONS.map(([id, label]) => (
              <li key={id} className="shrink-0">
                <a href={`#${id}`} className="inline-flex min-h-10 items-center whitespace-nowrap rounded-full border border-rule-strong px-3.5 text-[0.9375rem] text-ink-soft hover:text-ink lg:min-h-9 lg:rounded-none lg:border-0 lg:border-l-2 lg:border-rule lg:px-3 lg:hover:border-marker">{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="min-w-0 max-w-3xl">
          <h1 className="text-[2.4rem] leading-[1.02] sm:text-6xl">How to use Bug &amp; Drug</h1>
          <p className="mt-4 text-xl text-ink-soft">A two-minute tour. Everything below works without signing in.</p>
          <Link href="/welcome" className="lift mt-6 inline-flex min-h-12 items-center gap-3 rounded-[8px] border border-rule-strong bg-cream-raised pl-3 pr-5 font-semibold text-ink hover:border-ink active:scale-[0.97]"><Cocci size={36} still className="-my-1" /> Start the welcome with Cocci again</Link>

          <Section id="start" title="Where to start">
            <p>The site has three parts. Use the tabs at the top (on a phone, at the bottom of the screen).</p>
            <ol className="mt-5 grid gap-3">
              <Card n={1} title="Reference: look something up" href="/reference" cta="Open the matrix">
                “Does this drug cover this bug?” Answered on the Spectrum Matrix, with a drug page and an organism page behind every name.
              </Card>
              <Card n={2} title="Learn: understand why" href="/learn" cta="See the modules">
                {modules.length} modules and {lessons} short lessons, each ending in a quiz. The first {free} lessons of every module are free.
              </Card>
              <Card n={3} title="Practice: use it on a patient" href="/practice" cta="Go to Practice">
                Case simulations, a quiz bank, flashcards, a daily question and three hands-on labs.
              </Card>
            </ol>
            <Tip>Short on time? Do today’s <Link href="/practice/daily-challenge">Daily Bug Challenge</Link>. It takes one minute and keeps a streak.</Tip>
          </Section>

          <Section id="matrix" title="Read the Spectrum Matrix">
            <ol className="mt-1 grid gap-4">
              <Step n={1}><strong>Antibiotics run across the top, organisms down the side.</strong> Both stay pinned while you scroll, so you never lose your place.</Step>
              <Step n={2}><strong>The colour and symbol in each square is the rating.</strong> Every rating has its own symbol, so it reads without colour too:</Step>
            </ol>
            <div className="my-5 rounded-[12px] border border-rule-strong bg-cream-raised p-4 sm:p-5"><Legend /></div>
            <ol start={3} className="grid gap-4">
              <Step n={3}><strong>Tap any square</strong> for the one-line reason, the India note, the WHO AWaRe group and the source.</Step>
              <Step n={4}><strong>Tap a drug name</strong> to see everything it covers and open its drug page: doses, kidney adjustment, toxicities and traps.</Step>
              <Step n={5}><strong>Tap an organism name</strong> to see every drug that covers it, Access drugs first and the narrowest first within each group.</Step>
              <Step n={6}><strong>Narrow it down</strong> with the search box, the class filter, <em>AWaRe: Access only</em>, the organism-group chips and the zoom buttons.</Step>
            </ol>
            <Tip>On a phone, turn it sideways to see more drugs at once, and swipe left and right across the grid.</Tip>
          </Section>

          <Section id="compare" title="Compare two or three drugs">
            <ol className="grid gap-4">
              <Step n={1}>On the matrix, tap <strong>Compare</strong>.</Step>
              <Step n={2}>Tap the names of two or three drugs. Their columns turn gold.</Step>
              <Step n={3}>Rows where they <strong>both</strong> cover the organism pulse red. That is double cover, and the matrix asks: <em>what does the second drug add?</em></Step>
            </ol>
            <Tip>Try pip-taz with metronidazole: both cover the gut anaerobes, so the second drug usually adds nothing.</Tip>
          </Section>

          <Section id="plate" title="The plate on the home page">
            <p>A quick way to ask “which drug clears this bug?”</p>
            <ol className="mt-4 grid gap-4">
              <Step n={1}>Pick an organism from the list above the plate.</Step>
              <Step n={2}>Tap antibiotic discs in the rack (up to three). The bigger the clear zone, the better the rating.</Step>
              <Step n={3}>When two discs both clear the bug, their rings pulse red: the same double-cover question as Compare.</Step>
            </ol>
            <Tip>The zone size shows the matrix rating. It is not a real lab measurement in millimetres.</Tip>
          </Section>

          <Section id="learn" title="Learn">
            <p>Modules are sorted Foundation → Core → Advanced. Start with <Link href="/learn/bedside-decision">Module 0, the bedside antibiotic decision</Link> if you are not sure where to begin, or pick a <Link href="/learn/paths">learning path</Link> for your stage: MBBS, intern, resident, ICU, consultant or exam revision.</p>
            <p className="mt-4">Every lesson follows the same order:</p>
            <ul className="mt-3 grid gap-2 pl-1">
              {[
                ['A ward scene', 'the problem in one line'],
                ['The concept', 'short sections, with something to tap, sort or reveal'],
                ['Author’s note from the ward', 'a practical pearl'],
                ['India note', 'where Indian resistance or guidelines change the answer'],
                ['Quiz', 'instant feedback on every option'],
                ['Key takeaways', 'with a button to save them as an image for your notes or Instagram'],
              ].map(([a, b]) => <li key={a} className="flex gap-3"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-marker" /><span><strong>{a}:</strong> {b}</span></li>)}
            </ul>
            <p className="mt-4">Lessons with a lock still show their title, so you can see what the full plan unlocks.</p>
          </Section>

          <Section id="practice" title="Practice">
            <ul className="grid gap-px overflow-hidden rounded-[12px] border border-rule-strong bg-rule">
              {tools.map((t) => (
                <li key={t.id} className="bg-cream-raised">
                  <Link href={toolHref(t.id)} className="flex min-h-14 items-center justify-between gap-4 px-4 py-3 no-underline hover:bg-paper">
                    <span><span className="font-semibold text-ink">{t.name}</span><span className="block text-[1rem] text-ink-soft">{t.summary}</span></span>
                    <span aria-hidden className="text-marker">→</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4">One of the {loadCases().length} cases is free, and so are the Daily Challenge, the Gram Stain Lab and the Mechanism Theatre.</p>
          </Section>

          <Section id="progress" title="Your progress">
            <ul className="grid gap-3">
              <li><strong>Without an account,</strong> your completed lessons, quiz scores, flashcards and streak are saved on this phone or computer.</li>
              <li><strong>Sign in</strong> (the person icon at the top right, with Google or an email link) to keep them on every device. Your MedWise ECG login works here too.</li>
              <li><strong>The full plan</strong> unlocks every lesson, case and question. See <Link href="/pricing">Pricing</Link>.</li>
            </ul>
          </Section>

          <Section id="install" title="Install the app">
            <p>Add Bug &amp; Drug to your home screen. It opens full screen like an app, and the pages you have already opened stay readable when the ward network drops. There is nothing to download from an app store.</p>
            <div className="mt-5"><InstallButton variant="block" /></div>
          </Section>

          <Section id="faq" title="Questions">
            <dl className="grid gap-5">
              {[
                ['Do I need to sign in?', 'No. The matrix, the free lessons and most of Practice work straight away. Sign in only to keep progress across devices or to buy the full plan.'],
                ['Is this advice for my patient?', 'No. It is for learning. For a patient in front of you, follow your local antibiogram, hospital policy and treating consultant.'],
                ['Who checked the ratings?', `All ${(loadDrugs().length * loadOrganisms().length).toLocaleString('en-IN')} coverage ratings were reviewed by a consultant microbiologist and an infectious disease specialist. Each rating shows its source when you tap it.`],
                ['I think something is wrong.', 'Please tell us the page and what your source says. Every correction is checked and fixed.'],
              ].map(([q, a]) => (
                <div key={q}><dt className="font-semibold">{q}</dt><dd className="mt-1 text-ink-soft">{a}</dd></div>
              ))}
            </dl>
            <p className="mt-6"><Link href="/contact">Contact us</Link> · <Link href="/about">About the author</Link></p>
          </Section>
        </article>
      </div>
    </Container>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="reveal mt-14 scroll-mt-24 border-t border-rule pt-8 text-[1.0625rem] leading-relaxed [&_a]:text-marker [&_a]:underline [&_a]:underline-offset-4">
      <h2 className="mb-4 text-[1.9rem] leading-tight sm:text-[2.2rem]">{title}</h2>
      {children}
    </section>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3.5">
      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-marker font-mono text-[0.8125rem] font-semibold text-marker">{n}</span>
      <span className="pt-0.5">{children}</span>
    </li>
  );
}

function Card({ n, title, href, cta, children }: { n: number; title: string; href: string; cta: string; children: React.ReactNode }) {
  return (
    <li className="reveal flex gap-4 rounded-[12px] border border-rule-strong bg-cream-raised p-4 sm:p-5">
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-agar font-mono text-[0.9375rem] font-semibold text-ink">{n}</span>
      <div>
        <p className="text-[1.125rem] font-semibold leading-snug">{title}</p>
        <p className="mt-1 text-ink-soft">{children}</p>
        <Link href={href} className="mt-2 inline-flex min-h-10 items-center font-semibold">{cta} →</Link>
      </div>
    </li>
  );
}

function Tip({ children }: { children: React.ReactNode }) {
  return <p className="mt-6 border-l-2 border-agar bg-paper/70 px-4 py-3 text-[1rem]"><span className="hand mr-2 text-[1.125rem] text-marker">tip</span>{children}</p>;
}

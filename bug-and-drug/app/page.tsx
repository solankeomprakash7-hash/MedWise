import { BookOpen, Check, FlaskConical, Grid3x3, Layers, MapPin, Minus, Stethoscope } from 'lucide-react';
import { MatrixPreview } from '@/components/MatrixPreview';
import { Badge, ButtonLink, Container, Kicker, Ruler, SectionHeading } from '@/components/ui';
import { loadModules, loadSettings, loadTools } from '@/lib/content';
import { getMatrixData } from '@/lib/matrixData';
import { catalogueStats } from '@/lib/stats';

export default function Landing() {
  const settings = loadSettings();
  const modules = loadModules();
  const tools = loadTools();
  const stats = catalogueStats(modules, tools.length);
  const matrix = getMatrixData(
    ['amoxicillin', 'cloxacillin', 'ceftriaxone', 'piperacillin-tazobactam', 'meropenem', 'vancomycin', 'doxycycline', 'nitrofurantoin'],
    ['streptococcus-pyogenes', 'streptococcus-pneumoniae', 'mssa', 'mrsa', 'enterococcus-faecalis', 'escherichia-coli', 'esbl-e-coli', 'pseudomonas-aeruginosa', 'orientia-tsutsugamushi', 'bacteroides-fragilis'],
  );
  const { offer } = settings;
  const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

  const sections = [
    { icon: BookOpen, name: 'Learn', href: '/learn', line: `${stats.modules} modules, ${stats.lessons} short lessons, each ending in a quiz. Paths for students, interns, residents and consultants.` },
    { icon: FlaskConical, name: 'Practice', href: '/practice', line: 'Treat a patient from day 0 to day 7, take the Daily Bug Challenge, and drill with spaced-repetition flashcards.' },
    { icon: Grid3x3, name: 'Reference', href: '/reference', line: 'The Spectrum Matrix: every drug against every organism, with a reason and a source for each cell.' },
  ];

  const different = [
    { icon: MapPin, title: 'India first', body: 'Built around Indian resistance (ESBL and carbapenemases in our hospitals), tropical fevers like scrub typhus and enteric fever, the national treatment guidelines, and the WHO AWaRe group of every drug.' },
    { icon: Layers, title: 'The Redundancy Detector', body: 'Pick two or more drugs and their overlapping cover lights up, followed by one question: what does the second drug add?' },
    { icon: BookOpen, title: 'One routine for every decision', body: 'Every lesson plugs into the same eight-step bedside checklist, so what you learn turns into what you prescribe.' },
    { icon: Stethoscope, title: 'Written by a practising physician', body: 'Each lesson carries an author’s note from the ward: the pearl you would otherwise learn from a senior at 3 a.m.' },
  ];

  const plans: { feature: string; free: string | boolean; paid: string | boolean }[] = [
    { feature: 'Spectrum Matrix', free: 'Full view', paid: 'Full, with compare mode' },
    { feature: 'Lessons', free: `${settings.freeLessonsPerModule} in every module`, paid: 'All' },
    { feature: 'Case Simulator', free: '1 case', paid: 'All cases' },
    { feature: 'Daily Bug Challenge and share cards', free: true, paid: true },
    { feature: 'Quiz Bank and flashcards', free: 'Free-lesson questions, Spectrum deck', paid: 'Everything' },
    { feature: 'Gram Stain Lab and Mechanism Theatre', free: true, paid: true },
    { feature: 'Build-a-Regimen', free: '3 syndromes', paid: 'Every syndrome' },
    { feature: 'Learning paths and progress on every device', free: true, paid: true },
  ];
  const cell = (v: string | boolean) =>
    v === true ? <Check aria-label="Included" className="mx-auto size-5 text-green" /> : v === false ? <Minus aria-label="Not included" className="mx-auto size-5 text-rule-strong" /> : <span className="text-[0.95rem]">{v}</span>;

  return (
    <>
      {/* Hero */}
      <section className="border-b border-rule">
        <Container className="grid items-center gap-10 py-10 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <div>
            <Kicker>For students, interns, residents and doctors in India</Kicker>
            <h1 className="mt-4 text-[2.6rem] leading-[1.04] sm:text-6xl">
              Know which drug covers which bug, <em className="text-red">and why.</em>
            </h1>
            <p className="mt-5 max-w-xl text-xl text-ink-soft">{settings.brand.tagline}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/reference" size="lg">Try the matrix free</ButtonLink>
              <ButtonLink href="/learn" size="lg" variant="secondary">Start free lessons</ButtonLink>
            </div>
            <p className="label mt-4 !text-[0.65rem] text-muted">No sign-in needed</p>
          </div>
          <MatrixPreview data={matrix} showDrafts={settings.showDraftRatings} />
        </Container>
      </section>

      {/* The three sections */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading kicker="One platform, three ways in" title="Learn it, practise it, look it up." />
          <div className="mt-10 grid gap-px border border-rule bg-rule md:grid-cols-3">
            {sections.map(({ icon: Icon, name, href, line }) => (
              <a key={name} href={href} className="group bg-cream p-6 transition-colors hover:bg-cream-raised">
                <Icon className="size-6 text-red" strokeWidth={1.5} />
                <h3 className="mt-4 text-2xl">{name}</h3>
                <p className="mt-2 text-ink-soft">{line}</p>
                <span className="label mt-4 inline-block text-ink underline decoration-rule-strong underline-offset-4 group-hover:decoration-red">Open {name}</span>
              </a>
            ))}
          </div>
        </Container>
      </section>

      {/* What makes it different */}
      <section className="border-y border-rule bg-paper/50 py-16 sm:py-20">
        <Container>
          <SectionHeading kicker="Why MedWise" title="Made for the wards you actually work on." />
          <div className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {different.map(({ icon: Icon, title, body }) => (
              <div key={title} className="border-t border-ink pt-5">
                <Icon className="size-5 text-red" strokeWidth={1.6} />
                <h3 className="mt-3 text-2xl">{title}</h3>
                <p className="mt-2 text-ink-soft">{body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Free vs paid */}
      <section className="py-16 sm:py-20">
        <Container narrow>
          <SectionHeading kicker="Free and Founding Member" title="Start free. Unlock everything when you are ready." />
          <div className="mt-8 overflow-hidden border border-ink">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-ink text-cream">
                  <th scope="col" className="label p-3 !text-[0.65rem]">Feature</th>
                  <th scope="col" className="label w-[28%] p-3 text-center !text-[0.65rem]">Free</th>
                  <th scope="col" className="label w-[30%] p-3 text-center !text-[0.65rem] text-gold">{offer.name}</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p) => (
                  <tr key={p.feature} className="border-t border-rule">
                    <th scope="row" className="p-3 font-normal">{p.feature}</th>
                    <td className="p-3 text-center">{cell(p.free)}</td>
                    <td className="bg-gold-wash/40 p-3 text-center">{cell(p.paid)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      {/* Launch offer */}
      <section id="offer" className="scroll-mt-24 pb-16 sm:pb-20">
        <Container narrow>
          <div className="border-2 border-gold bg-gold-wash/60 p-6 sm:p-10">
            <Badge tone="gold">Launch offer</Badge>
            <h2 className="mt-4 text-3xl sm:text-4xl">Become a {offer.name}</h2>
            <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-2">
              <p className="font-display text-6xl font-semibold tabular-nums">{inr(offer.introPrice)}</p>
              <p className="pb-2 text-ink-soft">
                {offer.introBilling}, for the first {offer.introLimit.toLocaleString('en-IN')} members.
                <br />Then {inr(offer.regularPrice)} {offer.regularBilling}.
              </p>
            </div>
            <Ruler className="mt-6" />
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {['Every lesson in every module', 'All case simulations', 'Quiz Bank and flashcards', 'All interactive labs'].map((f) => (
                <li key={f} className="flex items-center gap-2"><Check className="size-4 text-green" />{f}</li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <span className="inline-flex min-h-13 items-center rounded-[3px] border border-gold px-7 font-mono text-[0.8125rem] uppercase tracking-[0.1em] text-gold-ink opacity-70">
                Payments open soon
              </span>
              <ButtonLink href="/learn" variant="ghost">Try the free lessons first</ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* Testimonials: deliberately empty until real ones exist */}
      <section className="border-y border-rule bg-paper/50 py-14">
        <Container narrow className="text-center">
          <Kicker>From learners</Kicker>
          <p className="mx-auto mt-4 max-w-xl font-display text-2xl italic">
            Bug &amp; Drug is opening to its first learners. Their words will appear here, and only theirs.
          </p>
        </Container>
      </section>

      {/* College edition */}
      <section className="py-16 sm:py-20">
        <Container narrow>
          <SectionHeading
            kicker="College edition"
            title="For medical colleges and departments"
            intro="Curriculum-mapped lessons, cohort progress and stewardship teaching for your students and residents. Leave your email to hear when it opens."
          />
          <form className="mt-6 flex max-w-lg flex-col gap-3 sm:flex-row" aria-describedby="college-note">
            <label htmlFor="college-email" className="sr-only">Email address</label>
            <input
              id="college-email"
              type="email"
              disabled
              placeholder="you@college.edu.in"
              className="min-h-12 flex-1 border border-ink bg-cream-raised px-4 font-mono text-sm placeholder:text-muted disabled:opacity-70"
            />
            <button type="submit" disabled className="min-h-12 rounded-[3px] bg-ink px-6 font-mono text-[0.75rem] uppercase tracking-[0.1em] text-cream opacity-70">
              Notify me
            </button>
          </form>
          <p id="college-note" className="label mt-3 !text-[0.62rem] text-muted">Sign-up opens at launch</p>
        </Container>
      </section>
    </>
  );
}

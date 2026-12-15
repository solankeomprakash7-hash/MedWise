import Link from 'next/link';
import { Check, Minus } from 'lucide-react';
import { AgarPlate, type PlateData } from '@/components/plate/AgarPlate';
import { MatrixPreview } from '@/components/MatrixPreview';
import { ButtonLink, Container } from '@/components/ui';
import { FeverChart, type FeverStep } from '@/components/landing/FeverChart';
import { IndiaMarquee } from '@/components/landing/Marquee';
import SplitText from '@/components/reactbits/SplitText';
import CountUp from '@/components/reactbits/CountUp';
import { CollegeSignup } from '@/components/CollegeSignup';
import { InstallButton } from '@/components/help/InstallButton';
import { withBase } from '@/lib/base';
import { loadCases, loadCoverage, loadDrugs, loadModules, loadOrganisms, loadSettings, loadTools } from '@/lib/content';
import { getMatrixData } from '@/lib/matrixData';
import { displayRating } from '@/lib/ratings';
import { catalogueStats } from '@/lib/stats';
import { business } from '@/lib/business';

/* The plate: ten organisms that grow on an ordinary plate, twelve discs a ward actually reaches for. */
const PLATE_ORGS = ['esbl-e-coli', 'escherichia-coli', 'esbl-k-pneumoniae', 'pseudomonas-aeruginosa', 'acinetobacter-baumannii', 'mssa', 'mrsa', 'enterococcus-faecalis', 'streptococcus-pneumoniae', 'salmonella-typhi'];
const PLATE_DISCS: [string, string, string][] = [
  ['ampicillin', 'AMP', 'Ampicillin'], ['amoxicillin-clavulanate', 'AMC', 'Amox-clav'], ['ceftriaxone', 'CRO', 'Ceftriaxone'], ['piperacillin-tazobactam', 'TZP', 'Pip-taz'],
  ['meropenem', 'MEM', 'Meropenem'], ['amikacin', 'AK', 'Amikacin'], ['ciprofloxacin', 'CIP', 'Ciprofloxacin'], ['nitrofurantoin', 'NIT', 'Nitrofurantoin'],
  ['vancomycin', 'VA', 'Vancomycin'], ['linezolid', 'LZD', 'Linezolid'], ['doxycycline', 'DO', 'Doxycycline'], ['colistin', 'CL', 'Colistin'],
];

const CHECKLIST = [
  { q: 'Is it really an infection?', line: 'Fever, a raised count and a positive culture are not a diagnosis on their own.' },
  { q: 'Where is it?', line: 'The site decides the likely bugs, the drug that reaches them and the duration.' },
  { q: 'Which bugs are likely?', line: 'Name them before you name a drug.' },
  { q: 'How sick is the patient?', line: 'Sepsis and shock change how broad you start and how fast.' },
  { q: 'What does local resistance say?', line: 'Your ward’s antibiogram, ESBL and carbapenemase rates, and this patient’s past cultures.' },
  { q: 'Which is the narrowest drug that works?', line: 'Access before Watch, Watch before Reserve.' },
  { q: 'What dose, by which route?', line: 'Loading doses, kidney function and whether the gut works.' },
  { q: 'When will you review and stop?', line: 'Write the 48–72 hour review and the stop date on day one.' },
];

/* One patient with urosepsis, day 0 to the stop date. Durations and choices follow the Infection Playbooks
   and Stewardship lessons: Gram-negative bacteraemia and pyelonephritis, 7 days with an active fluoroquinolone. */
const COURSE: FeverStep[] = [
  { day: 'Day 0 · Admission', title: 'Fever, loin pain, BP 88/50: start within the hour', questions: [1, 2, 3, 4], body: 'Blood and urine cultures go first, then meropenem, because she is in septic shock with a recent ESBL urine.' },
  { day: 'Day 2 · The report', title: 'E. coli, not ESBL, sensitive to ceftriaxone', questions: [5, 6], body: 'The culture answers the resistance question. Step down to the narrowest drug that works: ceftriaxone.' },
  { day: 'Day 3 · The switch', title: 'Afebrile for 24 hours and eating', questions: [7], body: 'The gut works and the report says ciprofloxacin is active, so the drip comes down and tablets start.' },
  { day: 'Day 7 · Stop', title: 'Seven days in all, then stop', questions: [8], body: 'The stop date was written on day 0, so nobody has to remember to remember.' },
];

const INDIA = [
  ['Scrub typhus', 'Enteric fever', 'Leptospirosis', 'Melioidosis', 'XDR typhoid', 'Rickettsial fevers'],
  ['ESBL', 'NDM', 'OXA-48', 'CRAB', 'DTR Pseudomonas', 'MRSA', 'AWaRe'],
];

export default function Landing() {
  const settings = loadSettings();
  const modules = loadModules();
  const stats = catalogueStats(modules, loadTools().length);
  const drugs = loadDrugs();
  const orgs = loadOrganisms();
  const coverage = loadCoverage();
  const reviewed = coverage.filter((c) => c.reviewed).length;
  const cases = loadCases().length;
  const { offer } = settings;
  const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

  // Only what the matrix itself would show: unreviewed cells never reach the plate.
  const plate: PlateData = {
    drugs: PLATE_DISCS.map(([id, code, short]) => ({ id, code, short, name: drugs.find((d) => d.id === id)!.name })),
    orgs: PLATE_ORGS.map((id) => { const o = orgs.find((x) => x.id === id)!; return { id, short: o.short, name: o.name }; }),
    cells: Object.fromEntries(
      coverage
        .filter((c) => PLATE_ORGS.includes(c.organism) && PLATE_DISCS.some(([d]) => d === c.drug) && displayRating(c, settings.showDraftRatings) !== 'unreviewed')
        .map((c) => [`${c.drug}|${c.organism}`, { rating: c.rating, reason: c.reason }]),
    ),
  };

  const matrix = getMatrixData(
    ['amoxicillin', 'cloxacillin', 'ceftriaxone', 'piperacillin-tazobactam', 'meropenem', 'vancomycin', 'doxycycline', 'nitrofurantoin'],
    ['streptococcus-pyogenes', 'streptococcus-pneumoniae', 'mssa', 'mrsa', 'enterococcus-faecalis', 'escherichia-coli', 'esbl-e-coli', 'pseudomonas-aeruginosa', 'orientia-tsutsugamushi', 'bacteroides-fragilis'],
  );

  const report = [
    { test: 'Antibiotics', value: drugs.length, note: 'Every systemic class, from penicillin to cefiderocol, with Indian-market drugs included' },
    { test: 'Organisms', value: orgs.length, note: 'Gram-positive to mycobacteria, with resistant forms as their own rows' },
    { test: 'Coverage ratings', value: coverage.length, note: 'Each with a one-line reason, an India note and its source' },
    { test: 'Lessons', value: stats.lessons, note: `${stats.modules} modules, about ${stats.hours} hours, each lesson ending in a quiz` },
    { test: 'Case simulations', value: cases, note: 'Treat a patient from day 0 to the stop date' },
  ];

  const plans: { feature: string; free: string | boolean; paid: string | boolean }[] = [
    { feature: 'Spectrum Matrix', free: 'Full view', paid: 'Full, with compare mode' },
    { feature: 'Lessons', free: `${settings.freeLessonsPerModule} in every module`, paid: 'All' },
    { feature: 'Case Simulator', free: '1 case', paid: 'All cases' },
    { feature: 'Daily Bug Challenge and share cards', free: true, paid: true },
    { feature: 'Quiz Bank and flashcards', free: 'Free-lesson questions, Spectrum deck', paid: 'Everything' },
    { feature: 'Gram Stain Lab and Mechanism Theatre', free: true, paid: true },
    { feature: 'Build-a-Regimen', free: '3 syndromes', paid: 'Every syndrome' },
    { feature: 'Progress on every device', free: true, paid: true },
  ];
  const cell = (v: string | boolean) =>
    v === true ? <Check aria-label="Included" className="mx-auto size-5 text-green" /> : v === false ? <Minus aria-label="Not included" className="mx-auto size-5 text-rule-strong" /> : <span className="text-[1rem]">{v}</span>;

  return (
    <>
      {/* The bench: the question, and a plate that answers it */}
      <section className="relative overflow-hidden bg-bench text-bench-ink">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 76% 34%, rgb(226 162 58 / 0.08), transparent 42%)' }} />
        <Container className="relative grid items-start gap-6 pb-14 pt-6 sm:pt-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14 lg:pb-24 lg:pt-20">
          <div className="lg:sticky lg:top-28">
            <SplitText
              tag="h1"
              text="Which antibiotic clears this bug?"
              splitType="words"
              effect="rise"
              trigger="load"
              mask
              duration={0.9}
              delay={60}
              textAlign="left"
              className="!text-[2.55rem] font-bold leading-[0.98] tracking-[-0.03em] text-bench-ink [font-stretch:82%] sm:!text-[4.2rem] lg:!text-[5.1rem]"
            />
            <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-bench-muted sm:mt-5 sm:text-xl">
              {drugs.length} antibiotics against {orgs.length} organisms, {coverage.length.toLocaleString('en-IN')} coverage ratings, with India’s resistance built in.<span className="hidden sm:inline"> Then lessons and cases that turn it into prescribing.</span>
            </p>
            <div data-tour="matrix" className="mt-5 flex flex-wrap gap-2.5 sm:mt-7 sm:gap-3">
              <ButtonLink href="/reference" size="lg" data-primary className="max-sm:!px-4 max-sm:!text-[1rem]">Open the matrix</ButtonLink>
              <ButtonLink href="/learn" size="lg" variant="bench" className="max-sm:!px-4 max-sm:!text-[1rem]">Free lessons</ButtonLink>
            </div>
            <p className="mt-4 hidden text-[0.9375rem] text-bench-muted sm:block">No sign-in needed.</p>
          </div>
          <div data-tour="plate" className="min-w-0"><AgarPlate data={plate} defaultOrg="esbl-e-coli" demo={['ceftriaxone', 'meropenem']} /></div>
        </Container>
      </section>

      {/* New here: three ways in, the guide, the author */}
      <section aria-labelledby="start-here" className="reveal border-b border-rule bg-paper/60 py-12 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <h2 id="start-here" className="text-[1.9rem] leading-[1.05] sm:text-[2.6rem]">New here? Start with one of these</h2>
            <Link href="/guide" className="inline-flex min-h-11 items-center font-semibold text-marker underline underline-offset-4">How to use Bug &amp; Drug →</Link>
          </div>
          <ol className="mt-7 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {[
              ['1', 'Look up a bug', 'Tap any square on the matrix for the rating, the reason and the source.', '/reference', 'Open the matrix'],
              ['2', 'Take a free lesson', `Ten minutes, a ward scene and a quiz. ${settings.freeLessonsPerModule} lessons free in every module.`, '/learn/bedside-decision', 'Start Module 0'],
              ['3', 'Answer today’s question', 'One question a day. Keep the streak going.', '/practice/daily-challenge', 'Play the challenge'],
            ].map(([n, t, d, href, cta]) => (
              <li key={n}>
                <Link href={href} className="lift group flex h-full gap-4 rounded-[12px] border border-rule-strong bg-cream-raised p-5 transition-colors hover:border-ink">
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-agar font-mono text-[0.9375rem] font-semibold">{n}</span>
                  <span className="flex flex-col">
                    <span className="text-[1.125rem] font-semibold leading-snug">{t}</span>
                    <span className="mt-1 text-ink-soft">{d}</span>
                    <span className="mt-auto pt-3 font-semibold text-marker">{cta} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <Link href="/ward" className="lift group mt-3 flex items-center gap-4 rounded-[12px] bg-ink p-5 text-cream sm:mt-4">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-gold font-mono text-[0.9375rem] font-semibold text-ink">+</span>
            <span className="flex flex-1 flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <span><span className="block text-[1.125rem] font-semibold leading-snug">On duty right now?</span><span className="mt-1 block text-cream/75">Ward mode picks a first antibiotic for 20 common infections, from pneumonia to bites, following the national guideline, with the dose adjusted for the kidneys.</span></span>
              <span className="mt-3 shrink-0 font-semibold text-gold sm:mt-0">Open Ward <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
            </span>
          </Link>
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/about" className="flex items-center gap-3 text-ink-soft hover:text-ink">
              <img src={withBase('/brand/founder.webp')} alt="" width={44} height={44} className="size-11 rounded-full object-cover ring-2 ring-agar/60" />
              <span>Written by <span className="font-semibold text-ink underline underline-offset-4">Dr Omprakash Solanke</span>, a DNB General Medicine resident</span>
            </Link>
            <InstallButton variant="block" className="max-sm:w-full" />
          </div>
        </Container>
      </section>

      {/* The bench report: the size of the thing, counted from the files */}
      <section className="py-16 sm:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div>
              <h2 className="text-[2.1rem] leading-[1.04] sm:text-5xl">A full bench, not a cheat sheet</h2>
              <p className="mt-5 max-w-md text-lg text-ink-soft">
                Each rating carries a one-line reason, an India note where it matters, the WHO AWaRe group and its source: ICMR, WHO, Harrison’s, Sanford, IDSA.
              </p>
            </div>
            {/* Laid out as a lab report: header, ruled result fields, a sign-off */}
            <div className="rounded-[12px] border border-rule-strong bg-cream-raised px-5 pb-5 pt-4 shadow-[0_1px_0_rgb(0_0_0/0.04)] sm:px-7">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-ink pb-3">
                <p className="text-lg font-bold [font-stretch:88%]">Bench report</p>
                <p className="font-mono text-[0.75rem] text-muted">Specimen: MedWise Bug &amp; Drug · counted from the content files</p>
              </div>
              <div className="grid grid-cols-[1fr_auto] border-b border-ink py-2 sm:grid-cols-[10rem_6rem_1fr]">
                <span className="text-[0.8125rem] font-semibold text-muted">Item</span>
                <span className="text-right text-[0.8125rem] font-semibold text-muted sm:text-left">Result</span>
                <span className="hidden text-[0.8125rem] font-semibold text-muted sm:block">Comment</span>
              </div>
              {report.map((r) => (
                <div key={r.test} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-dashed border-rule-strong py-3.5 sm:grid-cols-[10rem_6rem_1fr]">
                  <span className="font-semibold">{r.test}</span>
                  <span className="text-right font-mono text-lg font-medium tabular-nums sm:text-left">
                    <span className="sr-only">{r.value.toLocaleString('en-IN')}</span>
                    <span aria-hidden><CountUp to={r.value} separator="," duration={1.6} trigger="view" /></span>
                  </span>
                  <span className="col-span-2 mt-1 text-[1rem] text-ink-soft sm:col-span-1 sm:mt-0">{r.note}</span>
                </div>
              ))}
              <div className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                <p className="text-[0.9375rem] text-ink-soft">Sources: ICMR, WHO AWaRe, Harrison's, Sanford, IDSA</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* The routine */}
      <FeverChart steps={COURSE} questions={CHECKLIST} />

      {/* India first */}
      <section className="overflow-hidden bg-bench py-14 text-bench-ink sm:py-20">
        <Container>
          <div className="max-w-3xl">
            <h2 className="text-[2.1rem] leading-[1.04] sm:text-5xl">Written for Indian wards</h2>
            <p className="mt-5 text-lg text-bench-muted">
              Most antibiotic references assume a hospital where ESBL is uncommon and scrub typhus is a footnote. Here, carbapenemases have their own lessons, tropical fevers have their own module, and every drug wears its AWaRe tag.
            </p>
          </div>
        </Container>
        <div className="mt-10 grid gap-1 text-lawn">
          <IndiaMarquee rows={INDIA} />
        </div>
      </section>

      {/* Three ways in */}
      <section className="reveal py-16 sm:py-24">
        <Container>
          <div>
            <h2 className="max-w-2xl text-[2.1rem] leading-[1.04] sm:text-5xl">Look it up, learn why, treat a patient</h2>
          </div>
          <div className="mt-8 grid gap-14">
            <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
              <div>
                <h3 className="text-3xl">Reference</h3>
                <p className="mt-3 max-w-md text-lg text-ink-soft">
                  The Spectrum Matrix: tap any cell for the reason, the India note and the source. Pick two or three drugs and the Redundancy Detector shows where they overlap.
                </p>
                <ButtonLink href="/reference" variant="ghost" className="mt-4 !px-0">Open the matrix</ButtonLink>
                <p className="hand mt-3 -rotate-2 text-[1.25rem] leading-none text-marker">watch it walk drug by drug</p>
              </div>
              <MatrixPreview data={matrix} showDrafts={settings.showDraftRatings} />
            </div>
            <div className="grid gap-px border-y border-ink bg-rule sm:grid-cols-2">
              <Link href="/learn" className="group bg-cream p-6 transition-colors duration-200 hover:bg-cream-raised sm:p-8">
                <h3 className="text-3xl">Learn</h3>
                <p className="mt-3 text-ink-soft">
                  {stats.modules} modules and {stats.lessons} short lessons, from the Gram stain to CRAB. Each has an author’s note from the ward and ends in a quiz. Two lessons in every module are free.
                </p>
                <span className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1"><span className="font-semibold underline decoration-rule-strong underline-offset-4 group-hover:decoration-marker">Browse modules</span><span className="hand -rotate-2 text-[1.125rem] leading-none text-marker">start with Module 0</span></span>
              </Link>
              <Link href="/practice" className="group bg-cream p-6 transition-colors duration-200 hover:bg-cream-raised sm:p-8">
                <h3 className="text-3xl">Practice</h3>
                <p className="mt-3 text-ink-soft">
                  Treat a patient from admission to the stop date, play the Daily Bug Challenge, stain a slide in the Gram Stain Lab and build regimens against real syndromes.
                </p>
                <span className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1"><span className="font-semibold underline decoration-rule-strong underline-offset-4 group-hover:decoration-marker">Start practising</span><span className="hand -rotate-2 text-[1.125rem] leading-none text-marker">one case is free</span></span>
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {settings.showPricing && (<>
      {/* The offer */}
      <section id="offer" className="reveal scroll-mt-24 border-t border-rule bg-paper/60 py-16 sm:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
            <div>
              <h2 className="text-[2.1rem] leading-[1.04] sm:text-5xl">Start free, pay when you want the rest</h2>
              <div className="mt-8 rounded-[8px] border border-gold bg-gold-wash/70 p-6">
                <p className="font-semibold">{offer.name}</p>
                <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
                  <span className="font-mono text-5xl font-medium tabular-nums tracking-tight">{inr(offer.introPrice)}</span>
                  <span className="text-ink-soft">{offer.introBilling}</span>
                  <span className="hand -rotate-3 text-[1.25rem] leading-none text-marker">first {offer.introLimit.toLocaleString('en-IN')} only</span>
                </p>
                <p className="mt-2 text-ink-soft">
                  For the first {offer.introLimit.toLocaleString('en-IN')} members, then {inr(offer.regularPrice)} {offer.regularBilling}. Pay by UPI, card or netbanking.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <ButtonLink href="/pricing" size="lg">See the offer</ButtonLink>
                  <ButtonLink href="/learn" variant="ghost">Try the free lessons first</ButtonLink>
                </div>
              </div>
              <p className="mt-6 text-[1rem] text-muted">Bug &amp; Drug is opening to its first learners. What they say will appear here, and only what they say.</p>
            </div>
            <div className="overflow-hidden rounded-[12px] border border-ink bg-cream-raised">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-ink text-cream">
                    <th scope="col" className="p-3 text-[0.875rem] font-semibold">What you get</th>
                    <th scope="col" className="w-[28%] p-3 text-center text-[0.875rem] font-semibold">Free</th>
                    <th scope="col" className="w-[30%] p-3 text-center text-[0.875rem] font-semibold text-agar">{offer.name}</th>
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
          </div>
        </Container>
      </section>
      </>)}

      {/* College edition */}
      <section className="reveal py-16 sm:py-24">
        <Container narrow>
          <div>
            <h2 className="text-[2rem] leading-[1.05] sm:text-4xl">For medical colleges and departments</h2>
            <p className="mt-4 text-lg text-ink-soft">
              Lessons, cases and cohort progress for teaching antibiotic stewardship to students and residents. Leave your email to hear when the college edition opens.
            </p>
          </div>
          <CollegeSignup fallbackEmail={business().email} />
        </Container>
      </section>
    </>
  );
}

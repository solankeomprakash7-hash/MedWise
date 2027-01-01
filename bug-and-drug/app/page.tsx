import type { Metadata } from 'next';
import Link from 'next/link';
import { faqs } from '@/content/faq';
import { FaqList } from '@/components/FaqList';
import { AUTHOR, JsonLd, ORGANIZATION, WEBSITE_ID, absUrl } from '@/lib/seo';
import { Baby, BookOpen, Check, FlaskConical, Grid3x3, Minus, Pill, Stethoscope } from 'lucide-react';
import { AgarPlate, type PlateData } from '@/components/plate/AgarPlate';
import { MatrixPreview } from '@/components/MatrixPreview';
import { ButtonLink, Container } from '@/components/ui';
import { Checklist } from '@/components/landing/Checklist';
import { IndiaMarquee } from '@/components/landing/Marquee';
import { Gradient } from '@/components/Gradient';
import { HeroTitle } from '@/components/HeroTitle';
import { HeroField } from '@/components/landing/HeroFx';
import { AudienceToggle, Aud } from '@/components/landing/AudienceToggle';
import { ClinicianPro, ClinicianPricing, Reviewers } from '@/components/landing/AudienceBlocks';
import { AUDIENCES, CLINICIAN_STEPS, COLLEGE } from '@/content/landing-audiences';
import { AUDIENCE_BOOT } from '@/lib/audience';

const AUD = ['student', 'clinician'] as const;
import { StarButton } from '@/components/StarButton';
import CountUp from '@/components/reactbits/CountUp';
import { ToolBento } from '@/components/ToolBento';
import { CollegeSignup } from '@/components/CollegeSignup';
import { HomeSearch } from '@/components/HomeSearch';
import { searchItems } from '@/lib/searchItems';
import { InstallButton } from '@/components/help/InstallButton';
import { withBase } from '@/lib/base';
import { loadCases, loadCoverage, loadDrugs, loadModules, loadOrganisms, loadSettings, loadTools, loadAmrtg } from '@/lib/content';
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

const INDIA = [
  ['Scrub typhus', 'Enteric fever', 'Leptospirosis', 'Melioidosis', 'XDR typhoid', 'Rickettsial fevers'],
  ['ESBL', 'NDM', 'OXA-48', 'CRAB', 'DTR Pseudomonas', 'MRSA', 'AWaRe'],
];

export const metadata: Metadata = {
  // Written out in full: './' would add a slash here, a second address for the same page.
  alternates: { canonical: absUrl('/') },
  openGraph: { siteName: 'MedWise Bug & Drug', type: 'website', locale: 'en_IN', url: absUrl('/') },
  title: { absolute: 'Antibiotic Spectrum Chart & Drug Guide for Doctors | MedWise' },
  description: `Explore antibiotic coverage against ${loadOrganisms().length} organisms with MedWise. Learn antibiotic spectrum, Indian guidelines, drug doses, resistance patterns and clinical applications.`,
};

export default function Landing() {
  const settings = loadSettings();
  const modules = loadModules();
  const stats = catalogueStats(modules, loadTools().length);
  const drugs = loadDrugs();
  const orgs = loadOrganisms();
  const coverage = loadCoverage();
  const reviewed = coverage.filter((c) => c.reviewed).length;
  const cases = loadCases().length;
  const wardCount = new Set(loadAmrtg().map((e) => `${e.chapter_no}.${e.entry_no}`)).size;
  const { offer } = settings;
  const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
  const items = searchItems();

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
    { feature: 'Spectrum Matrix', free: 'Pick a bug, and a 10 × 8 grid preview', paid: 'Full grid, with compare mode' },
    { feature: 'Drug and bug pages', free: 'Summary and drugs of choice', paid: 'The full page' },
    { feature: 'Ward mode infections', free: '3 common ones', paid: 'Every infection' },
    { feature: 'Ward bedside cards', free: '10 common drugs', paid: 'Every drug' },
    { feature: "Children's doses and interactions", free: '3 searches a day', paid: 'Unlimited' },
    { feature: 'Lessons', free: 'Module 0 + 1 per module', paid: 'All' },
    { feature: 'Case Simulator', free: '1 case', paid: 'All cases' },
    { feature: 'Daily Bug Challenge and share cards', free: true, paid: true },
    { feature: 'Quiz Bank and flashcards', free: 'Free-lesson questions, Spectrum deck', paid: 'Everything' },
    { feature: 'Gram Stain Lab and Mechanism Theatre', free: true, paid: true },
    { feature: 'Build-a-Regimen', free: '3 syndromes', paid: 'Every syndrome' },
    { feature: 'Progress on every device', free: true, paid: true },
  ];
  const cell = (v: string | boolean) =>
    v === true ? <Check aria-label="Included" className="mx-auto size-5 text-green" /> : v === false ? <Minus aria-label="Not included" className="mx-auto size-5 text-rule-strong" /> : <span className="text-[1rem]">{v}</span>;

  const faq = faqs();

  return (
    <div className="aud-fade">
      <script dangerouslySetInnerHTML={{ __html: AUDIENCE_BOOT }} />
      <JsonLd graph={[
        ORGANIZATION,
        { '@type': 'WebSite', '@id': WEBSITE_ID, url: absUrl('/'), name: 'MedWise Bug & Drug', inLanguage: 'en-IN', publisher: { '@id': ORGANIZATION['@id'] } },
        { '@type': 'WebPage', '@id': absUrl('/'), url: absUrl('/'), name: 'Antibiotic Spectrum, Coverage & Clinical Drug Guide', isPartOf: { '@id': WEBSITE_ID }, author: AUTHOR, inLanguage: 'en-IN' },
        { '@type': 'FAQPage', '@id': `${absUrl('/')}#faq`, mainEntity: faq.flatMap((g) => g.items).map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
      ]} />
      {/* The bench: the question, and a plate that answers it */}
      <section className="relative overflow-hidden bg-bench text-bench-ink">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 76% 34%, rgb(167 150 255 / 0.08), transparent 42%)' }} />
        <HeroField />
        <Container className="relative grid items-start gap-6 pb-14 pt-6 sm:pt-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12 lg:pb-24 lg:pt-20">
          <div className="lg:sticky lg:top-28">
            <h1 className="mb-3 font-sans text-[0.9375rem] font-semibold leading-snug tracking-normal text-bench-ink sm:text-[1.0625rem]">Antibiotic Spectrum, Coverage &amp; Clinical Drug Guide</h1>
            <div className="relative">
              <AudienceToggle />
              {/* Phones only: larger screens have Install app in the header. */}
              <InstallButton variant="hero" className="absolute right-0 top-1 sm:hidden" />
            </div>
            {AUD.map((a) => (
              <Aud key={a} v={a}>
                <p className="font-mono text-[0.8125rem] uppercase tracking-[0.06em] text-bench-muted sm:text-[0.875rem]">{AUDIENCES[a].eyebrow}</p>
                <div className="mt-3"><HeroTitle text={AUDIENCES[a].h1.text} lines={[...AUDIENCES[a].h1.lines]} /></div>
                <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-bench-muted sm:mt-5 sm:text-xl">
                  {AUDIENCES[a].sub}{a === 'student' && <span className="hidden sm:inline"> {drugs.length} antibiotics, {orgs.length} organisms, all in one place.</span>}
                </p>
              </Aud>
            ))}
            <div className="mt-5 sm:mt-7"><HomeSearch items={items} hints={{ student: AUDIENCES.student.searchHint, clinician: AUDIENCES.clinician.searchHint }} /></div>
            {AUD.map((a) => (
              <Aud key={a} v={a}>
                <div data-tour="matrix" className="mt-4 flex flex-wrap gap-2.5 sm:mt-5 sm:gap-3">
                  <StarButton href={AUDIENCES[a].primary.href} tone="agar">{AUDIENCES[a].primary.label}</StarButton>
                  <StarButton href={AUDIENCES[a].secondary.href} tone="bench">{AUDIENCES[a].secondary.label}</StarButton>
                </div>
              </Aud>
            ))}
            <nav aria-label="By specialty" className="mt-4">
              <p className="label !text-[0.6875rem] text-bench-muted">Jump to</p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {[['Medicine (Ward)', '/ward'], ['Surgery', '/surgery'], ['Paediatrics', '/paediatrics'], ['Interactions', '/reference/interactions']].map(([l, h]) => (
                  <Link key={l} href={h} className="inline-flex min-h-10 items-center rounded-full border border-bench-rule bg-bench-raised px-3.5 text-[0.9375rem] font-semibold text-bench-ink hover:border-agar hover:text-agar">{l}</Link>
                ))}
              </div>
            </nav>
            <p className="mt-4 hidden text-[0.9375rem] text-bench-muted sm:block">No sign-in needed.</p>
            <a href="#inside" className="mt-4 inline-flex min-h-11 items-center gap-1 font-semibold text-agar underline underline-offset-4 lg:hidden">New here? See what’s inside the app ↓</a>
          </div>
          <div data-tour="plate" className="min-w-0"><AgarPlate data={plate} defaultOrg="esbl-e-coli" demo={['ceftriaxone', 'meropenem']} /></div>
        </Container>
      </section>

      {/* What is this app: every feature in one glance, right under the hero (phones see it second) */}
      <section id="inside" aria-labelledby="inside-h" className="scroll-mt-20 border-b border-rule py-10 sm:py-14">
        <Container>
          <p className="label text-agar-deep">What is Bug &amp; Drug?</p>
          <h2 id="inside-h" className="mt-2 max-w-3xl text-[1.75rem] leading-[1.08] sm:text-[2.4rem]">An antibiotic app for medical students and doctors. Here is what is inside.</h2>
          {AUD.map((a) => {
            const tiles = new Map(([
              ['matrix', Grid3x3, 'Spectrum Matrix', `${drugs.length} antibiotics × ${orgs.length} bugs. Pick a bug, see the first choice and what else works.`, '/reference'],
              ['pages', Pill, 'Drug and bug pages', 'Dose from Indian guidelines, side effects, Indian brands and coverage. Every bug with its stain and drugs of choice.', '/reference/drugs'],
              ['lessons', BookOpen, 'Lessons', `${stats.lessons} short lessons in ${stats.modules} modules, each with a ward scene and a quiz.`, '/learn'],
              ['practice', FlaskConical, 'Practice', `${cases} patient cases, quizzes, flashcards, a Gram stain lab and a daily question.`, '/practice'],
              ['ward', Stethoscope, 'Ward mode', `${wardCount} ICMR AMRTG 2025 syndromes, first line to comments, for the bedside.`, '/ward'],
              ['specialties', Baby, 'Paediatrics', 'Children’s doses by condition or drug, IAP first, with a weight calculator.', '/paediatrics'],
            ] as const).map((x) => [x[0], x] as const));
            return (
              <Aud key={a} v={a}>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {AUDIENCES[a].inside.map((id) => tiles.get(id)!).map(([, Icon, t, d, href]) => {
              const I = Icon as typeof Grid3x3;
              return (
                <li key={t as string}>
                  <Link href={href as string} className="lift group flex h-full gap-4 rounded-[12px] border border-rule-strong bg-cream-raised p-4 transition-colors hover:border-ink sm:p-5">
                    <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-bench text-agar"><I className="size-5" strokeWidth={1.8} /></span>
                    <span><span className="block text-[1.125rem] font-semibold leading-snug">{t as string} <span aria-hidden className="inline-block text-marker transition-transform group-hover:translate-x-1">→</span></span><span className="mt-1 block text-[0.975rem] leading-snug text-ink-soft">{d as string}</span></span>
                  </Link>
                </li>
              );
            })}
          </ul>
              </Aud>
            );
          })}
        </Container>
      </section>

      {/* New here: three ways in, the guide, the author */}
      <section aria-labelledby="start-here" className="reveal border-b border-rule bg-paper/60 py-12 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <h2 id="start-here" className="text-[1.9rem] leading-[1.05] sm:text-[2.6rem]">New here? Start in 30 seconds</h2>
            <Link href="/guide" className="inline-flex min-h-11 items-center font-semibold text-marker underline underline-offset-4">How to use Bug &amp; Drug →</Link>
          </div>
          <Aud v="student">
          <ol className="mt-7 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {[
              ['1', 'Pick the bug you are treating', 'Get the first-choice drug and what else works.', '/reference', 'Find a drug for a bug'],
              ['2', 'Take a free lesson', `Ten minutes, a ward scene and a quiz. All of Module 0 and the first lesson of every other module are free.`, '/learn/bedside-decision', 'Start Module 0'],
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
          </Aud>
          <Aud v="clinician">
          <ol className="mt-7 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {CLINICIAN_STEPS.map((x, n) => (
              <li key={x.href}>
                <Link href={x.href} className="lift group flex h-full gap-4 rounded-[12px] border border-rule-strong bg-cream-raised p-5 transition-colors hover:border-ink">
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-agar font-mono text-[0.9375rem] font-semibold">{n + 1}</span>
                  <span className="flex flex-col">
                    <span className="text-[1.125rem] font-semibold leading-snug">{x.title}</span>
                    <span className="mt-1 text-ink-soft">{x.text}</span>
                    <span className="mt-auto pt-3 font-semibold text-marker">{x.cta} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          </Aud>
          <Link href="/ward" className="lift group mt-3 flex items-center gap-4 rounded-[12px] bg-ink p-5 text-cream sm:mt-4">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-gold font-mono text-[0.9375rem] font-semibold text-ink">+</span>
            <span className="flex flex-1 flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-6">
              <span><span className="block text-[1.125rem] font-semibold leading-snug">On duty right now?</span><span className="mt-1 block text-cream/75">Ward mode shows the ICMR AMRTG 2025 regimen for every syndrome in the national guideline, linked to its page.</span></span>
              <span className="mt-3 shrink-0 font-semibold text-gold sm:mt-0">Open Ward <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
            </span>
          </Link>
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/about" className="group flex max-w-2xl items-start gap-4 rounded-[14px] border border-rule bg-paper/60 p-4 hover:border-ink">
              <img src={withBase('/brand/founder.webp')} alt="" width={52} height={52} loading="lazy" decoding="async" className="size-13 shrink-0 rounded-full object-cover ring-2 ring-agar/60" />
              <span>
                <span className="label !text-[0.75rem] text-agar-deep">Why I built this</span>
                <span className="mt-1 block text-[1rem] leading-snug text-ink">
                  We all agree antimicrobial stewardship is the answer, yet at 3 AM it is still ceftriaxone for everything. Stewardship starts with a young doctor who understands <b>why</b> they are choosing a drug.
                </span>
                <span className="mt-1.5 block text-[0.9375rem] text-ink-soft">Dr Omprakash Solanke, MBBS, DNB Medicine resident · <span className="font-semibold text-marker underline underline-offset-4">Read more</span></span>
              </span>
            </Link>
            <InstallButton variant="block" className="max-sm:w-full" />
          </div>
          <Reviewers />
        </Container>
      </section>

      {/* The bench report: the size of the thing, counted from the files */}
      <section className="py-16 sm:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div>
              <h2 className="text-[2.1rem] leading-[1.04] sm:text-5xl">A full bench, <Gradient>not a cheat sheet</Gradient></h2>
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
      <section className="border-y border-rule bg-paper/60 py-16 sm:py-24">
        <Container>
          <Checklist steps={CHECKLIST} />
        </Container>
      </section>

      {/* India first */}
      <section className="overflow-hidden bg-bench py-14 text-bench-ink sm:py-20">
        <Container>
          <div className="max-w-3xl">
            <h2 className="text-[2.1rem] leading-[1.04] sm:text-5xl">Written for <Gradient on="bench">Indian wards</Gradient></h2>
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
            <ToolBento
              skin="paper"
              rowHeight={210}
              tiles={[
                { href: '/learn', icon: 'learn', title: 'Learn', meta: `${stats.modules} modules`, cols: 2,
                  summary: `${stats.lessons} short lessons, from the Gram stain to CRAB. Each has an author’s note from the ward and ends in a quiz. All of Module 0 and the first lesson of every other module are free.` },
                { href: '/practice', icon: 'practice', title: 'Practice', meta: `${loadCases().length} patients`,
                  summary: 'Treat a patient to the stop date, play the Daily Bug Challenge, stain a slide and build regimens.' },
                { href: '/ward', icon: 'ward', title: 'Ward mode', meta: 'At the bedside',
                  summary: 'Pick the situation, enter the patient, get the empiric plan and the dose.' },
                { href: '/reference/drugs', icon: 'drug', title: 'Drug guide', meta: `${drugs.length} antibiotics`, cols: 2,
                  summary: 'Every antibiotic on one page: doses by condition, kidney and liver changes, side effects, interactions, synergy and Indian brands.' },
              ]}
            />
          </div>
        </Container>
      </section>

      <Aud v="clinician"><ClinicianPro fallbackUrl={settings.waitlistFormUrl || undefined} /></Aud>

      {settings.showPricing && (<>
      {/* The offer */}
      <Aud v="student">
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
                  <span className="hand -rotate-3 text-[1.25rem] leading-none text-marker">introductory price</span>
                </p>
                <p className="mt-2 text-ink-soft">
                  Then {inr(offer.regularPrice)} {offer.regularBilling}. Pay by UPI, card or netbanking.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <ButtonLink href="/pricing" size="lg">See Free and Pro</ButtonLink>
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
      </Aud>
      <Aud v="clinician">
      <section id="offer" className="reveal scroll-mt-24 border-t border-rule bg-paper/60 py-16 sm:py-24">
        <Container>
          <h2 className="text-[2.1rem] leading-[1.04] sm:text-5xl">What you get on the ward</h2>
          <ClinicianPricing price={inr(offer.introPrice)} billing={offer.introBilling} fallbackUrl={settings.waitlistFormUrl || undefined} />
          <p className="mt-6 text-[1rem] text-muted">Bug &amp; Drug is opening to its first learners. What they say will appear here, and only what they say.</p>
        </Container>
      </section>
      </Aud>
      </>)}

      {/* College edition */}
      <section className="reveal py-16 sm:py-24">
        <Container narrow>
          <div>
            <h2 className="text-[2rem] leading-[1.05] sm:text-4xl">{COLLEGE.heading}</h2>
            <p className="mt-4 text-lg text-ink-soft">{COLLEGE.intro}</p>
            <ul className="mt-4 space-y-2 text-[1.0625rem]">
              {COLLEGE.bullets.map((b) => <li key={b} className="flex gap-2"><span aria-hidden className="text-marker">•</span>{b}</li>)}
            </ul>
          </div>
          <CollegeSignup fallbackEmail={business().email} roles={COLLEGE.roles} />
        </Container>
      </section>

      <section id="faq" aria-labelledby="faq-h" className="reveal scroll-mt-24 border-t border-rule bg-paper/60 py-16 sm:py-24">
        <Container>
          <h2 id="faq-h" className="text-[2.1rem] leading-[1.04] sm:text-5xl">Questions people ask</h2>
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-3 lg:gap-6">
            {faq.map((g) => <div key={g.title}><h3 className="mb-3 text-[1.25rem] font-bold">{g.title}</h3><FaqList items={g.items} /></div>)}
          </div>
        </Container>
      </section>
    </div>
  );
}

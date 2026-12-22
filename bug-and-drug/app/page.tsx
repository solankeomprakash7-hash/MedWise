import Link from 'next/link';
import { BookOpen, Check, Grid3x3, Minus, Stethoscope } from 'lucide-react';
import { AgarPlate, type PlateData } from '@/components/plate/AgarPlate';
import { ButtonLink, Container } from '@/components/ui';
import { IndiaMarquee } from '@/components/landing/Marquee';
import { Checklist } from '@/components/landing/Checklist';
import { Gradient } from '@/components/Gradient';
import { HeroTitle } from '@/components/HeroTitle';
import { HeroField } from '@/components/landing/HeroFx';
import { AudienceToggle, Aud } from '@/components/landing/AudienceToggle';
import { ClinicianPro, ClinicianPricing } from '@/components/landing/AudienceBlocks';
import { AUDIENCES } from '@/content/landing-audiences';
import { AUDIENCE_BOOT } from '@/lib/audience';

const AUD = ['student', 'clinician'] as const;
import { StarButton } from '@/components/StarButton';
import { HomeSearch } from '@/components/HomeSearch';
import { HomeShelf } from '@/components/ShelfBits';
import { searchItems } from '@/lib/searchItems';
import { InstallButton } from '@/components/help/InstallButton';
import { withBase } from '@/lib/base';
import { loadCases, loadCoverage, loadDrugs, loadModules, loadOrganisms, loadSettings, loadTools, loadAmrtg } from '@/lib/content';
import { displayRating } from '@/lib/ratings';
import { catalogueStats } from '@/lib/stats';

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

export default function Landing() {
  const settings = loadSettings();
  const modules = loadModules();
  const stats = catalogueStats(modules, loadTools().length);
  const drugs = loadDrugs();
  const orgs = loadOrganisms();
  const coverage = loadCoverage();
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




  const plans: { feature: string; free: string | boolean; paid: string | boolean }[] = [
    { feature: 'Spectrum Matrix', free: 'Pick a bug, and a 10 × 8 grid preview', paid: 'Full grid, with compare mode' },
    { feature: 'Drug and bug pages', free: 'Summary and drugs of choice', paid: 'The full page' },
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

  return (
    <div className="aud-fade">
      <script dangerouslySetInnerHTML={{ __html: AUDIENCE_BOOT }} />
      {/* The bench: the question, and a plate that answers it */}
      <section className="relative overflow-hidden bg-bench text-bench-ink">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 76% 34%, rgb(167 150 255 / 0.08), transparent 42%)' }} />
        <HeroField />
        <Container className="relative grid grid-cols-[minmax(0,1fr)] items-start gap-6 pb-14 pt-6 sm:pt-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-12 lg:pb-24 lg:pt-20">
          <div className="min-w-0 lg:sticky lg:top-28">
            <AudienceToggle />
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
            <Link href="/about" className="group mt-5 flex max-w-md items-center gap-3 rounded-full border border-bench-rule bg-bench-raised/70 py-1.5 pl-1.5 pr-4 hover:border-agar">
              <img src={withBase('/brand/founder.webp')} alt="" width={44} height={44} className="size-11 rounded-full object-cover ring-2 ring-agar/60" />
              <span className="min-w-0 text-[0.9375rem] leading-snug text-bench-muted">Built by <span className="font-semibold text-bench-ink group-hover:text-agar">Dr Omprakash Solanke</span><span className="block truncate">MBBS, DNB Medicine resident · About me →</span></span>
            </Link>
            <HomeShelf titles={Object.fromEntries(modules.map((m) => [m.id, m.title]))} />
            <p className="mt-4 hidden text-[0.9375rem] text-bench-muted sm:block">No sign-in needed.</p>
            <a href="#inside" className="mt-4 inline-flex min-h-11 items-center gap-1 font-semibold text-agar underline underline-offset-4 lg:hidden">New here? See the three ways in ↓</a>
          </div>
          <div data-tour="plate" className="min-w-0"><AgarPlate data={plate} defaultOrg="esbl-e-coli" demo={['ceftriaxone', 'meropenem']} /></div>
        </Container>
      </section>

      {/* What is this app: every feature in one glance, right under the hero (phones see it second) */}
      <section id="inside" aria-labelledby="inside-h" className="scroll-mt-20 border-b border-rule py-10 sm:py-14">
        <Container>
          <p className="label text-agar-deep">What is Bug &amp; Drug?</p>
          <h2 id="inside-h" className="mt-2 max-w-3xl text-[1.75rem] leading-[1.08] sm:text-[2.4rem]">An antibiotic app for medical students and doctors. Three ways in.</h2>
          <ul className="mt-6 grid gap-3 lg:grid-cols-3">
            {([
              [BookOpen, 'Learn', `${stats.lessons} short lessons in ${stats.modules} modules, then practise: ${cases} patient cases, quizzes, flashcards and a Gram stain lab.`, '/learn', 'Start learning'],
              [Grid3x3, 'Look up', `Any of ${drugs.length} antibiotics or ${orgs.length} bugs: what it covers, the Indian dose, side effects, brands, interactions. The Spectrum Matrix shows them side by side.`, '/reference', 'Open Look up'],
              [Stethoscope, 'Ward', `A one-screen bedside card for every drug, ${wardCount} ICMR AMRTG 2025 syndromes, and children’s doses by condition.`, '/ward', 'Open Ward'],
            ] as const).map(([I, t, d, href, cta]) => (
              <li key={t}>
                <Link href={href} className="lift group flex h-full flex-col gap-3 rounded-[14px] border border-rule-strong bg-cream-raised p-5 transition-colors hover:border-ink">
                  <span className="flex items-center gap-3">
                    <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-[10px] bg-bench text-agar"><I className="size-5" strokeWidth={1.8} /></span>
                    <span className="font-display text-[1.5rem] leading-none">{t}</span>
                  </span>
                  <span className="text-[1rem] leading-snug text-ink-soft">{d}</span>
                  <span className="mt-auto font-semibold text-marker">{cta} <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex">
            <InstallButton variant="block" className="max-sm:w-full" />
          </div>
        </Container>
      </section>

      {/* The routine: eight questions before every prescription */}
      <section className="border-y border-rule bg-paper/60 py-16 sm:py-24">
        <Container>
          <Checklist steps={CHECKLIST} />
        </Container>
      </section>

      {/* The author */}
      <section aria-labelledby="author-h" className="py-12 sm:py-16">
        <Container narrow>
          <Link href="/about" className="lift group flex flex-col items-center gap-5 rounded-[18px] border border-rule-strong bg-cream-raised p-6 text-center sm:flex-row sm:p-8 sm:text-left">
            <img src={withBase('/brand/founder.webp')} alt="Dr Omprakash Solanke" width={112} height={112} className="size-28 shrink-0 rounded-full object-cover ring-4 ring-agar/50" />
            <span>
              <span className="label block !text-[0.75rem] text-agar-deep">Who built this</span>
              <span id="author-h" className="mt-1 block font-display text-[1.75rem] leading-tight">Dr Omprakash Solanke</span>
              <span className="block text-ink-soft">MBBS, DNB Medicine resident · Founder of MedWise</span>
              <span className="mt-3 block text-[1.0625rem] leading-snug"><strong>Stethoscope in one hand, AI in the other.</strong> I believe doctors using AI will bring the next revolutionary change in healthcare and patient outcomes.</span>
              <span className="mt-3 inline-block font-semibold text-marker">About me <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
            </span>
          </Link>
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
                    <th scope="col" className="w-[30%] p-3 text-center text-[0.875rem] font-semibold text-agar-deep">{offer.name}</th>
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

    </div>
  );
}

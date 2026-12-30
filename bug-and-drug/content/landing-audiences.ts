/* Every line of the home page that changes between the Student and Clinician views.
   Edit the words here; the components only read this file. Prices live in content/settings.json. */

export type Audience = 'student' | 'clinician';

export const AUDIENCES = {
  student: {
    toggleLabel: 'Student',
    eyebrow: 'Made for MBBS students and interns',
    h1: { text: 'Which antibiotic covers this bug?', lines: ['Which antibiotic', 'covers this bug?'] },
    sub: 'The one-stop place for anyone learning antibiotics: what each drug covers, the right dose, what to watch for, and when it fails on Indian wards.',
    searchHint: 'Try ceftriaxone, Monocef or E. coli',
    primary: { label: 'Start free lessons', href: '/learn' },
    secondary: { label: 'Open the matrix', href: '/reference' },
    // Ids of the "What's inside" tiles, in the order shown
    inside: ['lessons', 'practice', 'matrix', 'pages', 'ward', 'specialties'],
  },
  clinician: {
    toggleLabel: 'Clinician',
    eyebrow: 'Made for residents and doctors on Indian wards',
    h1: { text: 'From the first dose to the stop date.', lines: ['From the first dose', 'to the stop date.'] },
    sub: 'Pick an empiric regimen in three taps, dose it for the kidneys, check surgical prophylaxis by specialty, and know when to stop. Built on NCDC–ICMR 2025, WHO AWaRe, IDSA and Sanford, with India notes on every rating.',
    searchHint: 'Try piperacillin-tazobactam, Meropenem renal dose or CRAB',
    primary: { label: 'Open Ward mode', href: '/ward' },
    secondary: { label: 'Paediatric doses', href: '/paediatrics' },
    inside: ['ward', 'specialties', 'pages', 'matrix', 'practice', 'lessons'],
  },
} as const;

export const TOGGLE_HELP = 'Student: learn antibiotics. Clinician: use them on the ward.';

/** "Start in 30 seconds", Clinician view (the Student view keeps its built-in three steps). */
export const CLINICIAN_STEPS = [
  { title: 'Open Ward mode', text: 'Pick the syndrome and see the ICMR AMRTG 2025 regimen, with allergy and kidney flags.', href: '/ward', cta: 'Open Ward mode' },
  { title: 'Treating a child?', text: 'Dose by condition from IAP, ICMR and WHO, with a weight calculator.', href: '/paediatrics', cta: 'Paediatric doses' },
  { title: 'Look up any drug', text: 'Dose by condition, kidney and liver changes, interactions, Indian brands.', href: '/reference/drugs', cta: 'Drug guide' },
];

/** Not built yet: everything here is shown as "coming". */
export const CLINICIAN_PRO = {
  badge: 'Early access',
  title: 'Coming next for clinicians',
  intro: 'Tools we are building for the ward. None of these is available yet.',
  items: [
    ['Culture report to de-escalation', 'Enter the sensitivity report, get the narrowest drug that works.'],
    ['IV-to-oral switch', 'Who qualifies, and the oral equivalent.'],
    ['Stop-date planner', 'Duration by syndrome, written on day one.'],
    ['Dialysis and CRRT dosing', 'Doses for patients on renal replacement.'],
    ['Vancomycin and aminoglycoside level guide', 'When to take levels and what to do with them.'],
    ['Shareable plan card', 'A no-identifier summary to send to your consultant.'],
    ['Exam mode', 'Questions in DNB and NEET-SS style.'],
  ],
  button: 'Tell me when they open',
  priceText: 'The price will be announced to the early-access list first.',
};

/** Clinician pricing cards. Prices come from settings.offer, so they change in one place. */
export const CLINICIAN_PLANS = {
  free: { name: 'Free', points: ['3 common infections in Ward mode', '10 common drug cards', 'Surgery, children’s doses and interactions: 3 searches a day', 'A summary of every drug and organism'] },
  full: { name: 'Pro', points: ['Every infection and drug card in Ward mode', 'Unlimited searches', 'The full Spectrum Matrix with compare mode', 'Every patient case', 'Build-a-Regimen for every syndrome', 'Every lesson and quiz'] },
};

export const COLLEGE = {
  heading: 'For medical colleges, departments and hospital stewardship teams',
  intro: 'The college edition is being built. Leave your details and we will write when it opens. It will include:',
  bullets: [
    'A cohort progress dashboard',
    'Pre-test and post-test reports',
    'Modules mapped to NMC CBME Microbiology and Pharmacology competencies',
    'Stewardship training certificates for interns and nurses',
    'Your hospital’s antibiogram loaded into the matrix (coming)',
  ],
  roles: ['HOD / faculty', 'AMS committee', 'Administration', 'Other'],
};

/** Clinical content reviewers. The block stays hidden until every name below is a real person. */
export const REVIEWERS: { name: string; qualification: string; department: string; institution: string }[] = [
  { name: '[Reviewer name]', qualification: '[MD Microbiology]', department: '[Department]', institution: '[Institution]' },
  { name: '[Reviewer name]', qualification: '[MD Pharmacology]', department: '[Department]', institution: '[Institution]' },
];

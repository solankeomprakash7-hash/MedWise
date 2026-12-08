/* MedWise Antibiotics, Basics: the teaching content behind the four lessons
   (organisms, how antibiotics work, stewardship, build a regimen).
   Which drugs cover an organism and which syndromes need it are not written here: they are read from
   data.ts (the spectrum ratings) and syndromes.ts (each setting's must-cover list), so the lessons and
   the rest of the app always agree. */

import type { OrgId } from './data';

export type Family = 'gpc' | 'gnr' | 'anae' | 'intra';

export const FAMILIES: { id: Family; name: string; short: string; orgs: OrgId[]; idea: string }[] = [
  { id: 'gpc', name: 'Gram-positive cocci', short: 'Gram-positive', orgs: ['strep', 'mssa', 'mrsa', 'efs', 'vre'],
    idea: 'Skin, throat and gut. A thick cell wall and no outer membrane, so most beta-lactams reach them; resistance (MRSA, VRE) changes the wall target itself.' },
  { id: 'gnr', name: 'Gram-negative rods', short: 'Gram-negative', orgs: ['ent', 'esbl', 'cre', 'psa', 'acb'],
    idea: 'Gut, urine and the hospital. An outer membrane keeps many drugs out, and enzymes such as ESBLs and carbapenemases break beta-lactams down.' },
  { id: 'anae', name: 'Anaerobes', short: 'Anaerobes', orgs: ['anae'],
    idea: 'Live without oxygen, mostly in the gut below the diaphragm. They matter in abscesses, perforations and diabetic foot.' },
  { id: 'intra', name: 'Atypicals and intracellular', short: 'Atypicals', orgs: ['atyp', 'rick'],
    idea: 'No cell wall, or hidden inside human cells, so beta-lactams do not work. Macrolides and tetracyclines reach them.' },
];

export interface OrgCard { look: string; lives: string; causes: string; key: string }

export const ORG_CARDS: Record<OrgId, OrgCard> = {
  strep: { look: 'Gram-positive cocci in chains or pairs',
    lives: 'Throat, nose and skin',
    causes: 'Pneumonia (pneumococcus), cellulitis and pharyngitis (S. pyogenes), meningitis, endocarditis',
    key: 'Penicillin still kills most streptococci. Pneumococcal resistance to macrolides is common, so a macrolide alone is not enough for a sick patient.' },
  mssa: { look: 'Gram-positive cocci in clusters',
    lives: 'Skin and the front of the nose',
    causes: 'Abscesses, cellulitis, bacteraemia, endocarditis, bone and joint infection',
    key: 'For MSSA, cloxacillin or cefazolin work better than vancomycin: switch as soon as the culture says MSSA.' },
  mrsa: { look: 'S. aureus that has learnt to resist almost every beta-lactam',
    lives: 'Skin and nose, hospitals, long-term lines',
    causes: 'Line and wound infections, bacteraemia, necrotising pneumonia after influenza',
    key: 'It makes an altered penicillin-binding protein, so cover it only with a reason: a glycopeptide, linezolid or daptomycin (never daptomycin in the lungs).' },
  efs: { look: 'Gram-positive cocci in pairs and short chains',
    lives: 'The gut',
    causes: 'Urinary infection, endocarditis, intra-abdominal and biliary infection',
    key: 'No cephalosporin covers enterococci. Ampicillin is the drug for E. faecalis.' },
  vre: { look: 'Enterococci, mostly E. faecium, resistant to vancomycin',
    lives: 'The gut of patients with long hospital stays and broad antibiotics',
    causes: 'Bacteraemia, urinary and intra-abdominal infection in the very sick',
    key: 'Linezolid or daptomycin. Prevention is stewardship: VRE follows heavy glycopeptide and cephalosporin use.' },
  ent: { look: 'Gram-negative rods (E. coli, Klebsiella)',
    lives: 'The gut',
    causes: 'Urinary infection, biliary sepsis, peritonitis, bacteraemia, hospital pneumonia',
    key: 'Ampicillin resistance is very common in India, so the starting point is usually a third-generation cephalosporin or better.' },
  esbl: { look: 'The same E. coli and Klebsiella carrying an ESBL enzyme',
    lives: 'Gut, community and hospital: common in India',
    causes: 'Urinary infection, biliary sepsis, bacteraemia',
    key: 'The enzyme breaks down penicillins and cephalosporins, ceftriaxone included. A carbapenem for serious infection; nitrofurantoin or fosfomycin for cystitis.' },
  cre: { look: 'Enterobacterales with a carbapenemase (in India mostly NDM and OXA-48)',
    lives: 'ICUs and patients already given carbapenems',
    causes: 'Bacteraemia, ventilator pneumonia, line and urinary infection',
    key: 'Treat on the culture with Reserve drugs. Every unnecessary carbapenem course makes CRE more likely.' },
  psa: { look: 'Gram-negative rod',
    lives: 'Water and moist hospital surfaces, ventilators, damaged lungs',
    causes: 'Ventilator pneumonia, febrile neutropenia, burns, bronchiectasis flares',
    key: 'Cover it when there is a risk factor (ICU stay, recent IV antibiotics, structural lung disease, neutropenia), not by default.' },
  acb: { look: 'Gram-negative coccobacillus',
    lives: 'ICUs: ventilators, lines, hands and equipment',
    causes: 'Ventilator pneumonia, bacteraemia, wound infection',
    key: 'Often carbapenem-resistant in Indian ICUs. Polymyxins and sulbactam-based drugs, chosen on the culture.' },
  anae: { look: 'Bacteroides fragilis group',
    lives: 'The gut below the diaphragm',
    causes: 'Peritonitis, abscesses, complicated appendicitis, diabetic foot',
    key: 'Ceftriaxone does not cover them: add metronidazole, or use a drug that already covers anaerobes (a BL-BLI or a carbapenem). Never double up.' },
  atyp: { look: 'Mycoplasma has no cell wall; Chlamydophila and Legionella live inside cells',
    lives: 'Spread by droplets (Legionella from water systems)',
    causes: 'Community-acquired pneumonia',
    key: 'Beta-lactams cannot touch them. This is why admitted pneumonia gets a macrolide or doxycycline as well.' },
  rick: { look: 'Orientia tsutsugamushi and Rickettsia, inside human cells',
    lives: 'Mites and ticks; rural India, especially after the rains',
    causes: 'Scrub typhus: fever, often an eschar, sometimes pneumonitis or meningoencephalitis',
    key: 'Doxycycline is the drug; azithromycin in pregnancy. Beta-lactams do nothing.' },
};

/* How each drug acts. Keyed by the drug ids in data.ts. */
export type Target = 'wall' | 'protein' | 'dna' | 'membrane' | 'folate' | 'multi';

export const TARGETS: { id: Target; name: string; idea: string }[] = [
  { id: 'wall', name: 'Cell wall', idea: 'Stop bacteria building their wall, so growing cells burst. Beta-lactams bind the penicillin-binding proteins; vancomycin and teicoplanin bind the wall\'s building blocks. Useless against Mycoplasma, which has no wall.' },
  { id: 'protein', name: 'Ribosome', idea: 'Block protein synthesis. Aminoglycosides kill; macrolides, tetracyclines, linezolid and clindamycin mostly stop growth. Clindamycin and linezolid also cut toxin production.' },
  { id: 'dna', name: 'DNA', idea: 'Quinolones block the enzymes that unwind DNA (gyrase, topoisomerase IV). Metronidazole is activated only inside anaerobes and breaks their DNA.' },
  { id: 'membrane', name: 'Membrane', idea: 'Punch through the cell membrane. Polymyxins act on the Gram-negative outer membrane; daptomycin on the Gram-positive membrane.' },
  { id: 'folate', name: 'Folate', idea: 'Co-trimoxazole blocks two steps of folate synthesis, which bacteria must make for themselves.' },
  { id: 'multi', name: 'Several targets', idea: 'Nitrofurantoin is turned into reactive products inside bacteria that damage several targets at once. It works only in the bladder.' },
];

export const DRUG_TARGET: Record<string, Target> = {
  'penicillin-g': 'wall', ampicillin: 'wall', cloxacillin: 'wall', 'amox-clav': 'wall', 'amp-sulb': 'wall', 'pip-tazo': 'wall',
  cefazolin: 'wall', cefuroxime: 'wall', ceftriaxone: 'wall', cefixime: 'wall', ceftazidime: 'wall', cefepime: 'wall',
  'cefop-sulb': 'wall', 'caz-avi': 'wall', ceftaroline: 'wall', meropenem: 'wall', imipenem: 'wall', ertapenem: 'wall',
  aztreonam: 'wall', vancomycin: 'wall', teicoplanin: 'wall', fosfomycin: 'wall',
  gentamicin: 'protein', amikacin: 'protein', azithromycin: 'protein', doxycycline: 'protein', tigecycline: 'protein',
  linezolid: 'protein', clindamycin: 'protein',
  ciprofloxacin: 'dna', levofloxacin: 'dna', moxifloxacin: 'dna', metronidazole: 'dna',
  colistin: 'membrane', daptomycin: 'membrane',
  cotrimoxazole: 'folate', nitrofurantoin: 'multi',
};

/* The drugs offered in the spectrum lens and the build-a-regimen game: the ones the guideline regimens use most. */
export const PALETTE = ['ampicillin', 'amox-clav', 'cloxacillin', 'cefazolin', 'ceftriaxone', 'pip-tazo', 'cefepime', 'meropenem',
  'vancomycin', 'linezolid', 'azithromycin', 'doxycycline', 'metronidazole', 'amikacin', 'colistin'];

/* Stewardship: the habits, in the order a doctor meets them. */
export const HABITS: { title: string; text: string }[] = [
  { title: 'Is it bacterial?', text: 'Colds, most sore throats and most acute diarrhoea are viral. No antibiotic helps them, and each course still selects resistant bacteria in the gut.' },
  { title: 'Culture before the first dose', text: 'Send blood cultures and a sample from the site before starting, as long as it does not delay treatment. In septic shock, give antibiotics within the first hour.' },
  { title: 'Narrowest drug that covers the syndrome', text: 'Cover what the syndrome needs, from the Access group where it fits. Add MRSA, Pseudomonas or carbapenem cover only for a stated risk.' },
  { title: 'Full dose, then adjust', text: 'Give a full first dose; adjust later doses to kidney function. Under-dosing breeds resistance as surely as over-use.' },
  { title: 'Review at 48–72 hours', text: 'Look at the culture and the patient. Stop what is not needed, narrow to the organism grown, and switch IV to oral once the patient is improving and can swallow.' },
  { title: 'Shortest course that works', text: 'Most infections need fewer days than habit says. Pneumonia in a patient who is stable can stop by day 5 (ATS 2025).' },
];

export const AWARE_INFO: Record<'Access' | 'Watch' | 'Reserve', string> = {
  Access: 'First and second choices for common infections. Narrow, cheaper and less likely to breed resistance. Should be most of what we prescribe.',
  Watch: 'Broader drugs with more resistance potential (most cephalosporins, carbapenems, quinolones, macrolides). Use for the right syndrome, and review.',
  Reserve: 'Last resort for confirmed or strongly suspected multidrug-resistant infection. Protected so they keep working.',
};

/* Culture drills: a result arrives, what do you change? */
export interface Drill { id: string; story: string; question: string; options: string[]; answer: number; why: string }

export const DRILLS: Drill[] = [
  { id: 'mssa', story: 'Day 2. A man with a skin abscess and bacteraemia is on vancomycin plus piperacillin-tazobactam. Blood cultures grow MSSA.',
    question: 'What should he be on now?', options: ['Keep both: he is still febrile', 'Cloxacillin or cefazolin alone', 'Switch to meropenem', 'Add linezolid'], answer: 1,
    why: 'MSSA is best treated with cloxacillin or cefazolin, which work better than vancomycin for it. Piperacillin-tazobactam adds nothing; drop both broad drugs.' },
  { id: 'esbl', story: 'Day 2. A woman with pyelonephritis and bacteraemia is on piperacillin-tazobactam. Blood cultures grow E. coli resistant to ceftriaxone (an ESBL producer), sensitive to meropenem.',
    question: 'What is the right change?', options: ['No change: piperacillin-tazobactam is broad', 'Switch to meropenem', 'Switch to ceftriaxone', 'Add metronidazole'], answer: 1,
    why: 'For bacteraemia with a ceftriaxone-resistant E. coli or Klebsiella, piperacillin-tazobactam did worse than meropenem in the MERINO trial. Stewardship means following the culture, which sometimes means a broader drug.' },
  { id: 'gp', story: 'Day 3. Febrile neutropenia, started on meropenem plus vancomycin for a red line site. The patient is stable, the line site has settled and no Gram-positive organism has grown.',
    question: 'What happens to the vancomycin?', options: ['Continue for 14 days', 'Stop it', 'Switch it to linezolid', 'Add teicoplanin'], answer: 1,
    why: 'Glycopeptide cover is started for a reason; when the cultures show no Gram-positive organism at 48–72 hours, stop it.' },
  { id: 'viral', story: 'A 24-year-old has 2 days of runny nose, sore throat and dry cough. Temperature 37.8 °C, chest clear, eating and drinking.',
    question: 'Which antibiotic?', options: ['Azithromycin for 3 days', 'Amoxicillin-clavulanate', 'None: this is a viral illness', 'Cefixime'], answer: 2,
    why: 'An acute upper respiratory infection like this is almost always viral. Explain the expected course and when to come back; an antibiotic only adds side effects and resistance.' },
  { id: 'strep', story: 'Day 2. Severe cellulitis on piperacillin-tazobactam. Blood cultures grow Streptococcus pyogenes, sensitive to penicillin.',
    question: 'What is the narrowest right drug?', options: ['Benzylpenicillin', 'Meropenem', 'Vancomycin', 'Keep piperacillin-tazobactam'], answer: 0,
    why: 'Penicillin remains the drug of choice for S. pyogenes, which has not become penicillin-resistant. Narrowing protects the gut flora and the broad drugs.' },
];

/* Quick checks at the end of the organism and mechanism lessons. */
export interface Check { q: string; options: string[]; answer: number; why: string }

export const ORG_CHECKS: Check[] = [
  { q: 'Which organism group does no cephalosporin cover?', options: ['Streptococci', 'E. coli', 'Enterococci', 'MSSA'], answer: 2,
    why: 'Enterococci are intrinsically resistant to cephalosporins. For E. faecalis, the drug is ampicillin.' },
  { q: 'Why does a patient admitted with pneumonia get azithromycin or doxycycline as well as ceftriaxone?', options: ['To cover MRSA', 'To cover the atypicals, which beta-lactams cannot reach', 'To cover anaerobes', 'To cover Pseudomonas'], answer: 1,
    why: 'Mycoplasma has no cell wall and Chlamydophila and Legionella live inside cells, so a beta-lactam cannot act on them.' },
  { q: 'A perforated appendix is on ceftriaxone. Which group is missing?', options: ['Anaerobes', 'Streptococci', 'E. coli', 'None'], answer: 0,
    why: 'Ceftriaxone has no useful activity against B. fragilis. Metronidazole is added.' },
];

export const MECH_CHECKS: Check[] = [
  { q: 'Which of these acts on the ribosome?', options: ['Ceftriaxone', 'Ciprofloxacin', 'Azithromycin', 'Colistin'], answer: 2,
    why: 'Macrolides block the 50S ribosomal subunit. Ceftriaxone acts on the cell wall, ciprofloxacin on DNA, colistin on the outer membrane.' },
  { q: 'Why is clindamycin added in necrotising fasciitis?', options: ['It covers Pseudomonas', 'It cuts toxin production by blocking protein synthesis', 'It reaches the brain', 'It is bactericidal against MRSA'], answer: 1,
    why: 'By blocking the ribosome, clindamycin reduces the toxins streptococci and staphylococci make, whatever it does to their growth.' },
  { q: 'Which drug moves from first generation to fourth by adding Gram-negative and Pseudomonas cover while keeping streptococci?', options: ['Cefazolin to cefepime', 'Ampicillin to meropenem', 'Doxycycline to tigecycline', 'Gentamicin to amikacin'], answer: 0,
    why: 'Cefazolin is strong on Gram-positives; ceftriaxone adds Gram-negatives; cefepime adds Pseudomonas and keeps the Gram-positive cover.' },
];

export const LESSONS = [
  { id: 'organisms', n: 1, title: 'The organisms', sub: '13 groups you must know, and where they come from' },
  { id: 'antibiotics', n: 2, title: 'How antibiotics work', sub: 'Five targets, and what each drug covers' },
  { id: 'stewardship', n: 3, title: 'Antimicrobial stewardship', sub: 'AWaRe, cultures and the 48–72 hour review' },
  { id: 'build', n: 4, title: 'Build a regimen', sub: 'Cover a real setting with as few, and as narrow, drugs as you can' },
] as const;
export type LessonId = (typeof LESSONS)[number]['id'];

/* Practice cases: a patient, one decision, four options, and the reasoning. Answers follow the NCDC–ICMR 2025 national guideline
   unless the explanation names another source. `link` opens the matching scenario. */

export interface Case {
  id: string;
  syndrome: string;
  vignette: string;
  question: string;
  options: string[];
  answer: number;
  why: string;
  link: string; // syndrome/scenario
}

export const CASES: Case[] = [
  {
    id: 'cap-opd', syndrome: 'cap',
    vignette: 'A 28-year-old with no illnesses has 3 days of fever and productive cough. Right lower lobe consolidation; RR 20, SpO₂ 97%, BP normal. He will be treated at home.',
    question: 'Which empiric regimen fits?',
    options: ['Amoxicillin 1 g q8h for 5 days', 'Levofloxacin 750 mg daily', 'Amoxicillin-clavulanate plus azithromycin', 'Ceftriaxone 2 g IV daily'],
    answer: 0,
    why: 'Healthy outpatient: amoxicillin 1 g q8h, 5–7 days, targets pneumococcus. The combination is for outpatients with comorbidity; levofloxacin is not in the Indian CAP regimens and can mask TB; IV ceftriaxone is for admitted patients.',
    link: 'cap/opd',
  },
  {
    id: 'cap-comorbid', syndrome: 'cap',
    vignette: 'A 62-year-old with COPD and diabetes has a left lower lobe pneumonia. CURB-65 is 1 and he is safe for home treatment.',
    question: 'Why add clavulanate to amoxicillin for him?',
    options: ['To cover MRSA', 'H. influenzae and Moraxella, common in COPD, often make beta-lactamase', 'To cover Pseudomonas', 'To cover anaerobes from aspiration'],
    answer: 1,
    why: 'With comorbidity such as COPD, beta-lactamase-producing H. influenzae and Moraxella become more likely; clavulanate protects amoxicillin from that enzyme. A macrolide or doxycycline is added for atypicals.',
    link: 'cap/opd-comorbid',
  },
  {
    id: 'cap-ward', syndrome: 'cap',
    vignette: 'A 55-year-old is admitted to the ward with CAP: RR 26, SpO₂ 92% on air, BP 118/74, urea mildly raised. No recent antibiotics or admissions.',
    question: 'Which regimen covers what this patient needs?',
    options: ['Ceftriaxone alone', 'Azithromycin alone', 'Ceftriaxone plus azithromycin', 'Piperacillin-tazobactam plus vancomycin'],
    answer: 2,
    why: 'Admitted CAP needs pneumococcus (ceftriaxone) and atypicals including Legionella (azithromycin or doxycycline). Neither alone covers both. Anti-pseudomonal and MRSA cover need risk factors he does not have.',
    link: 'cap/ward',
  },
  {
    id: 'cap-psa', syndrome: 'cap',
    vignette: 'A 48-year-old with bronchiectasis, admitted twice this year and given IV antibiotics 6 weeks ago, now needs ventilation for pneumonia.',
    question: 'Which drug must replace ceftriaxone in her regimen?',
    options: ['Cefuroxime', 'Piperacillin-tazobactam', 'Ertapenem', 'Amoxicillin-clavulanate'],
    answer: 1,
    why: 'Structural lung disease and recent IV antibiotics are Pseudomonas risk factors. Ceftriaxone, cefuroxime, ertapenem and amoxicillin-clavulanate have no anti-pseudomonal activity; piperacillin-tazobactam (with azithromycin or doxycycline) does.',
    link: 'cap/icu-psa',
  },
  {
    id: 'cap-mrsa', syndrome: 'cap',
    vignette: 'A 35-year-old had influenza a week ago. He now has cavitating bilateral pneumonia, haemoptysis and shock.',
    question: 'What should be added to ceftriaxone plus azithromycin?',
    options: ['Metronidazole', 'An MRSA agent such as vancomycin, teicoplanin or linezolid', 'Amikacin', 'Nothing: the regimen already covers this'],
    answer: 1,
    why: 'Necrotising pneumonia after influenza is the classic picture of S. aureus, including MRSA. The national guideline adds vancomycin, teicoplanin or linezolid (linezolid after TB is excluded).',
    link: 'cap/icu',
  },
  {
    id: 'vap-std', syndrome: 'hap-vap',
    vignette: 'Day 6 of ventilation after head injury. New infiltrate, fever, purulent secretions. He has received only cefazolin prophylaxis.',
    question: 'Which empiric start matches the national guideline?',
    options: ['Ceftriaxone plus azithromycin', 'Piperacillin-tazobactam 4.5 g q6h', 'Meropenem plus colistin', 'Linezolid alone'],
    answer: 1,
    why: 'VAP without recent BL-BLI or carbapenem exposure: piperacillin-tazobactam or cefoperazone-sulbactam first, carbapenem as the alternative. CAP regimens miss ICU Gram-negatives; colistin is for patients already exposed to broad agents.',
    link: 'hap-vap/standard',
  },
  {
    id: 'vap-mdr', syndrome: 'hap-vap',
    vignette: 'Day 14 in ICU. She finished meropenem for a bloodstream infection last week and now has a new VAP. The unit has many carbapenem-resistant Acinetobacter and Klebsiella.',
    question: 'Which empiric regimen fits?',
    options: ['Piperacillin-tazobactam', 'Ceftazidime-avibactam plus aztreonam', 'Meropenem plus polymyxin B', 'Ertapenem'],
    answer: 2,
    why: 'After recent carbapenem exposure, the guideline pairs a carbapenem with polymyxin B (or colistin). Ceftazidime-avibactam plus aztreonam is discouraged empirically: Acinetobacter is intrinsically resistant and resistance is reported in E. coli and Pseudomonas.',
    link: 'hap-vap/mdr',
  },
  {
    id: 'iai-biliary', syndrome: 'iai',
    vignette: 'A 70-year-old has fever, jaundice and right upper quadrant pain from a CBD stone, with BP 84/50 and lactate 4.',
    question: 'Apart from urgent biliary drainage, which empiric antibiotic fits?',
    options: ['Amoxicillin-clavulanate 1 g BD', 'Cefixime 400 mg BD', 'Piperacillin-tazobactam 4.5 g q6h', 'Ceftriaxone plus azithromycin'],
    answer: 2,
    why: 'Cholangitis with sepsis: piperacillin-tazobactam or cefoperazone-sulbactam, with a carbapenem as the alternative. Oral amoxicillin-clavulanate or cefixime is for biliary infection without sepsis.',
    link: 'iai/biliary-sepsis',
  },
  {
    id: 'iai-metro', syndrome: 'iai',
    vignette: 'A resident writes "piperacillin-tazobactam + metronidazole" for perforation peritonitis.',
    question: 'What is wrong with this?',
    options: ['Nothing: anaerobes need metronidazole', 'Piperacillin-tazobactam already covers anaerobes, so metronidazole adds nothing', 'Piperacillin-tazobactam does not cover E. coli', 'Metronidazole should be replaced by clindamycin'],
    answer: 1,
    why: 'BL-BLIs and carbapenems have very good anaerobic cover; adding metronidazole adds toxicity, not cover. Metronidazole belongs with a cephalosporin such as ceftriaxone, which has none.',
    link: 'iai/peritonitis',
  },
  {
    id: 'uti-cystitis', syndrome: 'uti',
    vignette: 'A 30-year-old woman has dysuria and frequency, no fever, no flank pain, not pregnant.',
    question: 'Which empiric drug fits?',
    options: ['Nitrofurantoin 100 mg q12h for 5 days', 'Ciprofloxacin 500 mg BD for 7 days', 'Ceftriaxone 1 g IV daily', 'Piperacillin-tazobactam'],
    answer: 0,
    why: 'Uncomplicated cystitis: nitrofurantoin 100 mg q12h for 5 days, or co-trimoxazole. It concentrates in the bladder and usually remains active against ESBL E. coli. It must not be used for pyelonephritis.',
    link: 'uti/cystitis',
  },
  {
    id: 'uti-pyelo', syndrome: 'uti',
    vignette: 'A 45-year-old has fever 39 °C, rigors and left loin pain. Urine shows pus cells. She is admitted.',
    question: 'Why does the Indian guideline start piperacillin-tazobactam rather than ceftriaxone?',
    options: ['Ceftriaxone does not reach the kidney', 'Up to 75% of E. coli and Klebsiella in India resist third-generation cephalosporins, mostly through ESBLs', 'Ceftriaxone needs dose adjustment in pyelonephritis', 'To cover anaerobes'],
    answer: 1,
    why: 'ICMR reports third-generation cephalosporin resistance of up to 75% in E. coli and Klebsiella, mostly ESBL-mediated, so empiric therapy for pyelonephritis should be active against ESBL producers. Narrow to the culture once it reports.',
    link: 'uti/pyelo',
  },
  {
    id: 'sepsis-scrub', syndrome: 'sepsis',
    vignette: 'A farmer from a hilly district has 7 days of fever, now with hypotension and breathlessness. No focus on examination; malaria and dengue tests are negative.',
    question: 'What must be added to the empiric beta-lactam?',
    options: ['Metronidazole', 'Doxycycline 100 mg IV q12h', 'Fluconazole', 'Amikacin'],
    answer: 1,
    why: 'In an area endemic for rickettsial infection, the guideline adds doxycycline to sepsis regimens. Scrub typhus is intracellular; no beta-lactam treats it.',
    link: 'sepsis/ca-shock',
  },
  {
    id: 'sepsis-timing', syndrome: 'sepsis',
    vignette: 'A patient in the emergency department has suspected pneumonia, BP 80/50 after fluids, and lactate 5.',
    question: 'When should the first antimicrobial dose be given, per SSC 2026?',
    options: ['After the CT scan', 'Within 3 hours', 'Immediately, ideally within 1 hour of recognition', 'After blood culture results'],
    answer: 2,
    why: 'Septic shock: antimicrobials immediately, ideally within 1 hour (strong recommendation). The 3-hour window is for possible sepsis without shock.',
    link: 'sepsis/ca-shock',
  },
  {
    id: 'enteric', syndrome: 'fever',
    vignette: 'A 22-year-old has 8 days of step-ladder fever; blood culture grows Salmonella Typhi. He is eating and walking, with no complications.',
    question: 'Which empiric choice fits, and which should be avoided?',
    options: ['Ciprofloxacin; avoid azithromycin', 'Azithromycin 20 mg/kg/day for 7 days; avoid empiric fluoroquinolones', 'Meropenem; avoid ceftriaxone', 'Doxycycline; avoid co-trimoxazole'],
    answer: 1,
    why: 'Uncomplicated enteric fever: azithromycin (max 1 g a day) for 7 days or co-trimoxazole for 2 weeks; cefixime is the alternative. Empiric fluoroquinolones and carbapenems should be avoided.',
    link: 'fever/enteric',
  },
];

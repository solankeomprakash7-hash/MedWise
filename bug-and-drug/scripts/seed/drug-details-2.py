# Drug details, batch 2 (later cephalosporins, carbapenems, new beta-lactam combinations, aminoglycosides).
CEPH_PREG = 'Considered safe in pregnancy and breastfeeding.'
CARB_PREG = 'Limited human data with no known harm; use in pregnancy when clearly needed. Small amounts reach breast milk; generally considered compatible.'
NEW_PREG = 'Very limited data in pregnancy; use only when no alternative covers the organism. Discuss with the infectious diseases team.'
AG_PREG = 'Avoid in pregnancy if an alternative exists: aminoglycosides cross the placenta and can cause fetal hearing loss (best documented with streptomycin). Poorly absorbed by mouth, so breastfeeding is generally acceptable.'
ALLERGY_WATCH = 'Ask what happened with any past "allergy": rash, swelling, wheeze or anaphylaxis matter; nausea or diarrhoea do not.'
CDIFF = 'C. difficile infection: new watery diarrhoea during or after the course.'
VALPROATE = 'Valproate: carbapenems drop valproate levels sharply within a day, and seizures can follow. Avoid the combination; switch the antiepileptic if a carbapenem is essential.'
AG_ADMIN = ['Once-daily dosing in most adults: infuse over 30–60 min.', 'Dose by actual body weight, or adjusted weight if obese (more than 20% above ideal weight).', 'Avoid courses longer than 5–7 days unless essential.']
AG_TOX = ['Nephrotoxicity (usually reversible), more with longer courses, older age, dehydration and other nephrotoxins', 'Ototoxicity: hearing loss and vestibular damage, often irreversible', 'Neuromuscular blockade (rare; risk in myasthenia gravis and after anaesthesia)']
AG_MON = ['Trough level before the next dose (target usually below 1 mg/L for once-daily gentamicin), or a level 6–14 h after the dose plotted on a nomogram.', 'Creatinine every 2–3 days.', 'Ask about tinnitus, hearing loss and unsteadiness daily; stop if they appear.']
AG_INT = ['Vancomycin, colistin, amphotericin, cisplatin, ciclosporin and NSAIDs: added kidney damage.', 'Loop diuretics (furosemide): added ototoxicity.', 'Neuromuscular blockers: prolonged paralysis.']

D = {
'cefoperazone-sulbactam': dict(
  d=[('Usual', '2 g (1 g + 1 g) IV every 12 h'), ('Severe infection', 'Up to 4 g IV every 12 h; sulbactam no more than 4 g a day')],
  r='CrCl 15–30 mL/min: sulbactam up to 1 g every 12 h. Below 15: up to 500 mg every 12 h.',
  h='Cefoperazone is cleared in bile: in liver disease or biliary obstruction, no more than 4 g cefoperazone a day; monitor levels if both liver and kidneys are impaired.',
  p=CEPH_PREG,
  a=['IV over 3–5 min or 15–60 min infusion.', 'Give vitamin K in malnourished, elderly or long-stay patients.'],
  t=['Raised INR and bleeding (vitamin K antagonism)', 'Disulfiram-like reaction with alcohol', 'Diarrhoea and C. difficile infection', 'Allergy'],
  m=['INR, especially in malnourished patients or with warfarin.', 'No alcohol during and for 72 h after.'],
  i=['Warfarin and other anticoagulants: higher bleeding risk.', 'Alcohol: disulfiram-like reaction.'],
  b=['Magnex']),
'cefepime': dict(
  d=[('Usual', '1–2 g IV every 8–12 h'), ('Pseudomonas, febrile neutropenia, HAP/VAP', '2 g IV every 8 h (extended infusion in critically ill patients)'), ('Bacterial meningitis (post-neurosurgery)', '2 g IV every 8 h')],
  r='CrCl 30–60: 2 g every 12 h. 11–29: 2 g every 24 h. 10 or below: 1 g every 24 h. Dose after dialysis.',
  h='No adjustment.', p=CEPH_PREG,
  a=['IV over 30 min, or 3-hour extended infusion in the critically ill.'],
  t=['Encephalopathy, myoclonus and non-convulsive seizures, mainly when the dose is not reduced in kidney failure', 'Allergy', 'C. difficile infection'],
  m=['New confusion, twitching or reduced consciousness on cefepime: check kidney function and the dose; consider EEG.'], i=[],
  bn='Sold in India under several brand names; check locally.'),
'ceftaroline': dict(
  d=[('Usual (skin infection, community pneumonia)', '600 mg IV every 12 h'), ('MRSA bacteraemia or pneumonia (off-label, specialist)', '600 mg IV every 8 h')],
  r='CrCl 31–50: 400 mg every 12 h. 15–30: 300 mg every 12 h. Below 15: 200 mg every 12 h.', h='No adjustment.', p=NEW_PREG,
  a=['IV over 5–60 min.'],
  t=['Rash', 'Neutropenia with courses over 2 weeks', 'Positive direct Coombs test (rarely haemolysis)', 'C. difficile infection'],
  m=['Blood count weekly on long courses.'], i=[],
  bn='Limited availability in India; check locally.'),
'ceftobiprole': dict(
  d=[('Usual (pneumonia, S. aureus bacteraemia)', '500 mg IV every 8 h as a 2-hour infusion')],
  r='CrCl 30–50: 500 mg every 12 h. Below 30: 250 mg every 12 h.', h='No adjustment.', p=NEW_PREG,
  a=['2-hour infusion.'], t=['Nausea, vomiting', 'Taste disturbance', 'Raised liver enzymes', 'Allergy'], m=[ALLERGY_WATCH], i=[],
  bn='Not marketed in India.'),
'cefiderocol': dict(
  d=[('Usual (carbapenem-resistant Gram-negatives, specialist use)', '2 g IV every 8 h as a 3-hour infusion'), ('Augmented renal clearance (CrCl 120 or above)', '2 g IV every 6 h')],
  r='CrCl 30–59: 1.5 g every 8 h. 15–29: 1 g every 8 h. Below 15: 750 mg every 12 h.', h='No adjustment.', p=NEW_PREG,
  a=['3-hour infusion.'], t=['Diarrhoea', 'Raised liver enzymes', 'Higher mortality than best available therapy in a trial subgroup with Acinetobacter infections'],
  m=['Reserve drug: use only with microbiology and ID input.'], i=[],
  bn='Limited availability in India; check locally.'),
'imipenem-cilastatin': dict(
  d=[('Usual', '500 mg IV every 6 h'), ('Severe infection, less susceptible organisms', '1 g IV every 6–8 h (no more than 4 g a day)')],
  r='CrCl 60–89: 400 mg every 6 h. 30–59: 300 mg every 6 h. 15–29: 200 mg every 6 h. Below 15: avoid unless dialysis is planned within 48 h.',
  h='No adjustment.', p=CARB_PREG,
  a=['500 mg over 20–30 min; 1 g over 40–60 min. Slow the infusion if nausea occurs.'],
  t=['Seizures, more than other carbapenems, especially with kidney failure, CNS disease or high doses', 'Nausea and vomiting during infusion', 'C. difficile infection', 'Allergy (low cross-reactivity with penicillin)'],
  m=['Avoid in meningitis and in patients with seizure disorders; prefer meropenem.', CDIFF],
  i=[VALPROATE, 'Ganciclovir: higher seizure risk.'],
  bn='Sold in India under several brand names; check locally.'),
'meropenem': dict(
  d=[('Usual', '1 g IV every 8 h'), ('Bacterial meningitis', '2 g IV every 8 h'), ('Febrile neutropenia, HAP/VAP, ESBL sepsis', '1 g IV every 8 h; 2 g every 8 h as a 3-hour extended infusion in critically ill or less susceptible organisms'), ('Melioidosis (severe)', '1 g IV every 8 h (2 g if CNS involvement)')],
  r='CrCl 26–50: usual dose every 12 h. 10–25: half dose every 12 h. Below 10: half dose every 24 h.',
  h='No adjustment.', p=CARB_PREG,
  a=['Bolus over 5 min, 30-min infusion, or 3-hour extended infusion (stable for about 4 h at room temperature once made up).'],
  t=['C. difficile infection', 'Seizures (much less often than imipenem)', 'Allergy', 'Raised liver enzymes', 'Selects carbapenem-resistant organisms and Candida'],
  m=['Review at 48–72 h: de-escalate once cultures allow.', CDIFF],
  i=[VALPROATE],
  b=['Meronem']),
'ertapenem': dict(
  d=[('Usual (ESBL infections, intra-abdominal, pyelonephritis)', '1 g IV or IM once daily'), ('Surgical prophylaxis (colorectal)', '1 g IV single dose')],
  r='CrCl 30 or below: 500 mg once daily. Give after dialysis.', h='No adjustment.', p=CARB_PREG,
  a=['IV over 30 min, or IM with lidocaine.', 'Once-daily dosing makes it useful for OPAT and ESBL step-down.'],
  t=['Diarrhoea and C. difficile infection', 'Seizures (rare)', 'Confusion in older people with poor kidney function'],
  m=['Does not cover Pseudomonas or Acinetobacter: do not use for hospital-acquired sepsis where these are likely.'],
  i=[VALPROATE], b=['Invanz']),
'doripenem': dict(
  d=[('Usual', '500 mg IV every 8 h (1-hour infusion)')],
  r='CrCl 30–50: 250 mg every 8 h. 10–29: 250 mg every 12 h.', h='No adjustment.', p=CARB_PREG,
  a=['1-hour or 4-hour infusion.'], t=['Seizures (rare)', 'Diarrhoea', 'Higher mortality than imipenem for ventilator pneumonia in one trial'],
  m=[CDIFF], i=[VALPROATE], bn='Withdrawn or rarely available in most markets, including India.'),
'faropenem': dict(
  d=[('Usual (Indian label)', '200 mg orally every 8 h, or 300 mg every 12 h')],
  r='Reduce the dose in significant kidney impairment.', h='No adjustment.', p=CARB_PREG,
  a=['With or without food.'], t=['Diarrhoea', 'Nausea', 'Rash'],
  m=['Oral penem: NCDC-ICMR advises against routine use; it drives carbapenem resistance and has no guideline indication.'],
  i=['Valproate: possible fall in levels (class effect).'],
  bn='Widely sold in India under many brand names.'),
'aztreonam': dict(
  d=[('Usual', '1–2 g IV every 8 h'), ('Pseudomonas, serious infection', '2 g IV every 6–8 h'), ('MBL-producing Enterobacterales (with ceftazidime-avibactam, specialist use)', '2 g IV every 8 h as a 3-hour infusion, given at the same time as ceftazidime-avibactam')],
  r='CrCl 10–30: usual first dose, then half. Below 10: usual first dose, then a quarter.', h='Reduce by 20–25% in severe liver disease.', p=NEW_PREG.replace('Very limited data', 'Limited data'),
  a=['IV over 3–5 min or 20–60 min infusion.', 'Safe in most people with penicillin allergy, except those allergic to ceftazidime (shared side chain).'],
  t=['Rash', 'Raised liver enzymes', 'Phlebitis'], m=['Allergy history: check for ceftazidime allergy.'], i=[],
  bn='Sold in India under a few brand names; check locally.'),
'ceftazidime-avibactam': dict(
  d=[('Usual (KPC or OXA-48 carbapenem-resistant Enterobacterales)', '2.5 g (2 g/0.5 g) IV every 8 h as a 2-hour infusion'), ('NDM/MBL producers', '2.5 g IV every 8 h plus aztreonam 2 g every 8 h, both over 3 h at the same time')],
  r='CrCl 31–50: 1.25 g every 8 h. 16–30: 0.94 g every 12 h. 6–15: 0.94 g every 24 h. 5 or below: 0.94 g every 48 h.', h='No adjustment.', p=NEW_PREG,
  a=['2-hour infusion.', 'Reserve drug: send cultures and get ID or microbiology advice; carbapenemase type decides whether aztreonam is added.'],
  t=['Nausea, vomiting', 'Diarrhoea', 'Raised liver enzymes', 'Resistance emerging during treatment (KPC variants)'], m=['Repeat cultures if the patient relapses.'], i=[],
  b=['Zavicefta']),
'ceftolozane-tazobactam': dict(
  d=[('Usual (complicated UTI, intra-abdominal with metronidazole)', '1.5 g IV every 8 h'), ('HAP/VAP, DTR Pseudomonas', '3 g IV every 8 h')],
  r='CrCl 30–50: half the dose. 15–29: a quarter.', h='No adjustment.', p=NEW_PREG,
  a=['1-hour infusion.'], t=['Nausea', 'Diarrhoea', 'Headache'], m=['Reserve drug for difficult-to-treat Pseudomonas; not active against carbapenemase producers.'], i=[],
  bn='Limited availability in India; check locally.'),
'meropenem-vaborbactam': dict(
  d=[('Usual (KPC-producing Enterobacterales)', '4 g (2 g/2 g) IV every 8 h as a 3-hour infusion')],
  r='CrCl 30–49: 2 g/2 g every 8 h. 15–29: 2 g/2 g every 12 h. Below 15: 1 g/1 g every 12 h.', h='No adjustment.', p=NEW_PREG,
  a=['3-hour infusion.'], t=['Headache', 'Phlebitis', 'Diarrhoea'], m=['Not active against NDM or OXA-48 producers, the commonest carbapenemases in India.'], i=[VALPROATE],
  bn='Not marketed in India.'),
'imipenem-relebactam': dict(
  d=[('Usual', '1.25 g IV every 6 h (30-min infusion)')],
  r='CrCl 60–89: 1 g every 6 h. 30–59: 750 mg every 6 h. 15–29: 500 mg every 6 h.', h='No adjustment.', p=NEW_PREG,
  a=['30-min infusion.'], t=['Seizures (rare)', 'Nausea', 'Diarrhoea'], m=['Not active against MBL (NDM) producers.'], i=[VALPROATE],
  bn='Limited availability in India; check locally.'),
'aztreonam-avibactam': dict(
  d=[('Usual (MBL-producing Gram-negatives, specialist use)', 'Loading 2 g/0.67 g IV over 3 h, then 1.5 g/0.5 g every 6 h over 3 h')],
  r='Reduce the dose in kidney impairment as per label.', h='No adjustment.', p=NEW_PREG,
  a=['3-hour infusions.'], t=['Raised liver enzymes', 'Diarrhoea', 'Anaemia'], m=['Liver tests during treatment.'], i=[],
  bn='Not marketed in India at the time of writing; the ceftazidime-avibactam + aztreonam combination is used instead.'),
'sulbactam-durlobactam': dict(
  d=[('CRAB (specialist use)', '1 g/1 g IV every 6 h over 3 h, with imipenem or meropenem')],
  r='Reduce the dose in kidney impairment; increase in augmented renal clearance (label).', h='No adjustment.', p=NEW_PREG,
  a=['3-hour infusion.'], t=['Raised liver enzymes', 'Diarrhoea', 'Anaemia'], m=['Liver tests.'], i=[],
  bn='Not marketed in India at the time of writing.'),
'cefepime-enmetazobactam': dict(
  d=[('Usual (complicated UTI, ESBL infections)', '2 g/0.5 g IV every 8 h as a 2-hour infusion')],
  r='Reduce the dose in kidney impairment (label).', h='No adjustment.', p=NEW_PREG,
  a=['2-hour infusion.'], t=['Raised liver enzymes', 'Headache', 'Encephalopathy if not dose-adjusted (cefepime component)'], m=['Kidney function and the dose, as for cefepime.'], i=[],
  b=['Orblicef'], bn='Developed in India; check local availability.'),
'gentamicin': dict(
  d=[('Once daily (most infections)', '5–7 mg/kg IV once daily, guided by levels'), ('Pyelonephritis, single-dose for cystitis', '5 mg/kg IV once daily; a single dose is enough for lower UTI in some protocols'), ('Synergy, enterococcal or staphylococcal endocarditis', '1 mg/kg IV every 8 h'), ('Synergy, streptococcal endocarditis', '3 mg/kg IV once daily'), ('Plague, tularaemia', '5 mg/kg IV once daily')],
  r='Extend the interval by kidney function and levels (e.g. every 36–48 h when CrCl is 20–40); avoid if possible below 20.', h='No adjustment.', p=AG_PREG,
  a=AG_ADMIN, t=AG_TOX, m=AG_MON, i=AG_INT, b=['Genticyn']),
'amikacin': dict(
  d=[('Once daily (most infections)', '15–20 mg/kg IV once daily, guided by levels'), ('Critically ill, MDR Gram-negatives', '25–30 mg/kg IV once daily (specialist use)'), ('Drug-resistant TB or NTM (specialist)', '15 mg/kg IV/IM once daily or three times a week')],
  r='Extend the interval by kidney function and levels.', h='No adjustment.', p=AG_PREG,
  a=AG_ADMIN, t=AG_TOX, m=['Trough below 2.5–5 mg/L before the next dose; peak 50–64 mg/L in severe infection.'] + AG_MON[1:], i=AG_INT,
  b=['Mikacin']),
'tobramycin': dict(
  d=[('Once daily', '5–7 mg/kg IV once daily, guided by levels'), ('Inhaled (cystic fibrosis, Pseudomonas)', '300 mg nebulised twice daily in alternate 28-day cycles')],
  r='Extend the interval by kidney function and levels.', h='No adjustment.', p=AG_PREG,
  a=AG_ADMIN, t=AG_TOX + ['Bronchospasm with inhaled use'], m=AG_MON, i=AG_INT,
  bn='IV tobramycin is not widely available in India; eye drops are common.'),
'streptomycin': dict(
  d=[('TB (when used)', '15 mg/kg IM once daily (maximum 1 g), or 3 times a week; reduce to 500–750 mg over 59 years'), ('Plague, tularaemia', '1 g IM every 12 h'), ('Enterococcal endocarditis synergy (rare)', '7.5 mg/kg IM every 12 h')],
  r='Extend the interval; avoid in severe kidney failure if possible.', h='No adjustment.', p=AG_PREG.replace('(best documented with streptomycin)', '(proven with streptomycin; contraindicated in pregnancy)'),
  a=['Deep IM injection.'], t=['Vestibular damage (dizziness, imbalance), often permanent', 'Hearing loss', 'Nephrotoxicity', 'Perioral paraesthesia after injection'],
  m=['Ask about dizziness and imbalance at each visit; baseline audiometry on long courses.', 'Creatinine.'], i=AG_INT,
  b=['Ambistryn-S']),
'netilmicin': dict(
  d=[('Once daily', '4–6 mg/kg IV once daily, guided by levels')],
  r='Extend the interval by kidney function and levels.', h='No adjustment.', p=AG_PREG, a=AG_ADMIN, t=AG_TOX, m=AG_MON, i=AG_INT,
  b=['Netromycin']),
'plazomicin': dict(
  d=[('Usual (complicated UTI, CRE)', '15 mg/kg IV once daily, guided by levels')],
  r='CrCl 30–59: 10 mg/kg once daily. 15–29: 10 mg/kg every 48 h.', h='No adjustment.', p=AG_PREG, a=['30-min infusion.'], t=AG_TOX, m=['Trough below 3 mg/L.'] + AG_MON[1:], i=AG_INT,
  bn='Not marketed in India.'),
}

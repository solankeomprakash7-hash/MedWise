# Usual adult doses with normal kidney function (seed knowledge base).
# { drug_id: (source_id from data/sources.json, [(setting, dose), ...]) }
# Every dose is checked at specialist review like the coverage cells.

DOSES = {
  # Penicillins
  'benzylpenicillin': ('sanford', [('Usual', '1.2–2.4 g (2–4 million units) IV every 4–6 h'),
                             ('Meningitis, endocarditis, neurosyphilis', '2.4 g (4 million units) IV every 4 h')]),
  'benzathine-penicillin': ('cdc-sti-2021', [('Early syphilis', '2.4 million units IM, single dose'),
                                    ('Rheumatic fever prophylaxis', '1.2 million units IM every 3–4 weeks')]),
  'phenoxymethylpenicillin': ('sanford', [('Streptococcal pharyngitis', '500 mg orally every 6–12 h for 10 days'),
                                    ('Rheumatic fever prophylaxis', '250 mg orally every 12 h')]),
  'ampicillin': ('sanford', [('Usual', '1–2 g IV every 4–6 h'),
                       ('Listeria meningitis, enterococcal endocarditis', '2 g IV every 4 h')]),
  'amoxicillin': ('sanford', [('Usual', '500 mg orally every 8 h'),
                        ('Community-acquired pneumonia (high dose)', '1 g orally every 8 h')]),
  'cloxacillin': ('sanford', [('Serious S. aureus infection', '2 g IV every 4–6 h'),
                        ('Oral (skin infection)', '500 mg orally every 6 h')]),
  'amoxicillin-clavulanate': ('sanford', [('Oral', '625 mg (500/125) every 8 h, or 1 g (875/125) every 12 h'),
                                    ('IV', '1.2 g IV every 8 h')]),
  'ampicillin-sulbactam': ('sanford', [('Usual', '1.5–3 g IV every 6 h'),
                                 ('CRAB (high-dose sulbactam)', 'Up to 9 g of sulbactam a day, in combination (specialist use)')]),
  'piperacillin-tazobactam': ('sanford', [('Usual', '4.5 g IV every 6–8 h'),
                                    ('Critically ill', '4.5 g IV every 6 h as a 4-hour extended infusion')]),
  'pivmecillinam': ('product-label', [('Uncomplicated cystitis', '400 mg orally every 8 h for 3–5 days')]),

  # Cephalosporins
  'cefazolin': ('sanford', [('Usual', '1–2 g IV every 8 h'), ('Surgical prophylaxis', '2 g IV (3 g if 120 kg or more)')]),
  'cefalexin': ('sanford', [('Usual', '500 mg orally every 6–8 h (up to 1 g every 6 h)')]),
  'cefadroxil': ('sanford', [('Usual', '500 mg–1 g orally every 12 h')]),
  'cefuroxime': ('sanford', [('IV', '750 mg–1.5 g IV every 8 h'), ('Oral (axetil)', '250–500 mg orally every 12 h')]),
  'cefoxitin': ('sanford', [('Usual', '1–2 g IV every 6–8 h')]),
  'cefaclor': ('product-label', [('Usual', '250–500 mg orally every 8 h')]),
  'cefprozil': ('product-label', [('Usual', '250–500 mg orally every 12 h')]),
  'cefotetan': ('product-label', [('Usual', '1–2 g IV every 12 h')]),
  'cefdinir': ('product-label', [('Usual', '300 mg orally every 12 h, or 600 mg once daily')]),
  'ceftriaxone': ('sanford', [('Usual', '1–2 g IV once daily'), ('Meningitis', '2 g IV every 12 h'),
                        ('Gonorrhoea', '500 mg IM, single dose (1 g if 150 kg or more)')]),
  'cefotaxime': ('sanford', [('Usual', '1–2 g IV every 8 h'), ('Meningitis', '2 g IV every 4–6 h')]),
  'cefixime': ('sanford', [('Usual', '200 mg orally every 12 h, or 400 mg once daily'),
                     ('Gonorrhoea (when ceftriaxone is unavailable)', '800 mg orally, single dose')]),
  'cefpodoxime': ('sanford', [('Usual', '100–200 mg orally every 12 h')]),
  'ceftazidime': ('sanford', [('Usual', '2 g IV every 8 h')]),
  'cefoperazone-sulbactam': ('product-label', [('Usual', '2 g (1 g + 1 g) IV every 12 h'),
                                     ('Severe infection', 'Up to 4 g IV every 12 h; sulbactam no more than 4 g a day')]),
  'cefepime': ('sanford', [('Usual', '1–2 g IV every 8–12 h'), ('Pseudomonas, febrile neutropenia', '2 g IV every 8 h')]),
  'ceftaroline': ('product-label', [('Usual', '600 mg IV every 12 h')]),
  'ceftobiprole': ('product-label', [('Usual', '500 mg IV every 8 h as a 2-hour infusion')]),
  'cefiderocol': ('product-label', [('Usual', '2 g IV every 8 h as a 3-hour infusion')]),

  # Carbapenems and monobactam
  'imipenem-cilastatin': ('sanford', [('Usual', '500 mg IV every 6 h, or 1 g every 6–8 h (no more than 4 g a day)')]),
  'meropenem': ('sanford', [('Usual', '1 g IV every 8 h'),
                      ('Meningitis, resistant organisms', '2 g IV every 8 h, often as a 3-hour extended infusion')]),
  'ertapenem': ('sanford', [('Usual', '1 g IV or IM once daily')]),
  'doripenem': ('product-label', [('Usual', '500 mg IV every 8 h')]),
  'faropenem': ('product-label', [('Usual (Indian label)', '200 mg orally every 8 h, or 300 mg every 12 h')]),
  'aztreonam': ('sanford', [('Usual', '1–2 g IV every 8 h'), ('Serious infection', '2 g IV every 6–8 h')]),

  # Newer beta-lactam combinations
  'ceftazidime-avibactam': ('product-label', [('Usual', '2.5 g (2 g/0.5 g) IV every 8 h as a 2-hour infusion')]),
  'ceftolozane-tazobactam': ('product-label', [('Usual', '1.5 g IV every 8 h'), ('Hospital or ventilator pneumonia', '3 g IV every 8 h')]),
  'meropenem-vaborbactam': ('product-label', [('Usual', '4 g (2 g/2 g) IV every 8 h as a 3-hour infusion')]),
  'imipenem-relebactam': ('product-label', [('Usual', '1.25 g IV every 6 h')]),
  'aztreonam-avibactam': ('product-label', [('Usual', 'Loading 2 g/0.67 g IV over 3 h, then 1.5 g/0.5 g every 6 h over 3 h')]),
  'sulbactam-durlobactam': ('product-label', [('CRAB', '1 g/1 g IV every 6 h over 3 h, with imipenem or meropenem')]),
  'cefepime-enmetazobactam': ('product-label', [('Usual', '2 g/0.5 g IV every 8 h as a 2-hour infusion')]),

  # Aminoglycosides (dose by weight; check levels)
  'gentamicin': ('sanford', [('Once daily', '5–7 mg/kg IV once daily, guided by levels'),
                       ('Synergy (endocarditis)', '1 mg/kg IV every 8 h, or 3 mg/kg once daily for streptococci')]),
  'amikacin': ('sanford', [('Once daily', '15–20 mg/kg IV once daily, guided by levels')]),
  'tobramycin': ('sanford', [('Once daily', '5–7 mg/kg IV once daily, guided by levels'),
                       ('Inhaled (cystic fibrosis)', '300 mg twice daily in alternate months')]),
  'streptomycin': ('sanford', [('Usual', '15 mg/kg IM once daily (maximum 1 g)')]),
  'netilmicin': ('product-label', [('Once daily', '4–6 mg/kg IV once daily, guided by levels')]),
  'plazomicin': ('product-label', [('Usual', '15 mg/kg IV once daily, guided by levels')]),

  # Fluoroquinolones
  'ciprofloxacin': ('sanford', [('Oral', '500–750 mg every 12 h'), ('IV', '400 mg every 8–12 h')]),
  'levofloxacin': ('sanford', [('Usual', '500–750 mg orally or IV once daily')]),
  'moxifloxacin': ('sanford', [('Usual', '400 mg orally or IV once daily')]),
  'ofloxacin': ('sanford', [('Usual', '200–400 mg orally every 12 h')]),
  'norfloxacin': ('product-label', [('Cystitis', '400 mg orally every 12 h')]),
  'nalidixic-acid': ('product-label', [('Cystitis', '1 g orally every 6 h')]),
  'prulifloxacin': ('product-label', [('Usual', '600 mg orally once daily')]),
  'gemifloxacin': ('product-label', [('Usual', '320 mg orally once daily')]),
  'levonadifloxacin': ('product-label', [('IV', '800 mg every 12 h'), ('Oral (alalevonadifloxacin)', '1000 mg every 12 h')]),

  # Macrolides and lincosamides
  'erythromycin': ('sanford', [('Oral', '250–500 mg every 6 h'), ('IV', '500 mg–1 g every 6 h')]),
  'azithromycin': ('sanford', [('Respiratory infection', '500 mg once daily for 3 days'),
                         ('Chlamydia', '1 g orally, single dose'),
                         ('Enteric fever', 'Up to 1 g orally once daily for 7 days')]),
  'clarithromycin': ('sanford', [('Usual', '500 mg orally or IV every 12 h')]),
  'roxithromycin': ('product-label', [('Usual', '150 mg orally every 12 h, or 300 mg once daily')]),
  'clindamycin': ('sanford', [('Oral', '300–450 mg every 6–8 h'), ('IV', '600–900 mg every 8 h')]),

  # Tetracyclines
  'doxycycline': ('sanford', [('Usual', '100 mg orally or IV every 12 h (200 mg first dose in severe infection)')]),
  'minocycline': ('sanford', [('Usual', '200 mg first dose, then 100 mg orally or IV every 12 h')]),
  'tetracycline': ('sanford', [('Usual', '250–500 mg orally every 6 h'), ('H. pylori (quadruple therapy)', '500 mg orally every 6 h')]),
  'tigecycline': ('sanford', [('Usual', '100 mg IV first dose, then 50 mg every 12 h')]),
  'eravacycline': ('product-label', [('Usual', '1 mg/kg IV every 12 h')]),
  'omadacycline': ('product-label', [('IV', '200 mg first dose, then 100 mg once daily'), ('Oral', '300 mg once daily after loading')]),

  # Glycopeptides and lipoglycopeptides
  'vancomycin': ('sanford', [('IV', '15–20 mg/kg every 8–12 h, adjusted to levels (AUC); loading 20–35 mg/kg if critically ill'),
                       ('C. difficile (oral)', '125 mg orally every 6 h for 10 days')]),
  'teicoplanin': ('product-label', [('Usual', '6–12 mg/kg (400–800 mg) every 12 h for 3–5 doses, then 6–12 mg/kg once daily')]),
  'dalbavancin': ('product-label', [('Usual', '1500 mg IV, single dose (or 1000 mg, then 500 mg a week later)')]),
  'oritavancin': ('product-label', [('Usual', '1200 mg IV, single dose')]),
  'telavancin': ('product-label', [('Usual', '10 mg/kg IV once daily')]),

  # Oxazolidinones
  'linezolid': ('sanford', [('Usual', '600 mg orally or IV every 12 h')]),
  'tedizolid': ('product-label', [('Usual', '200 mg orally or IV once daily for 6 days')]),

  # Polymyxins
  'colistin': ('sanford', [('IV (colistimethate)', '9 million units loading dose, then 4.5 million units every 12 h'),
                     ('Inhaled', '1–2 million units every 8–12 h')]),
  'polymyxin-b': ('sanford', [('IV', '2–2.5 mg/kg loading dose, then 1.25–1.5 mg/kg every 12 h')]),

  # Others
  'metronidazole': ('sanford', [('Usual', '500 mg orally or IV every 8 h'), ('Bacterial vaginosis', '500 mg orally every 12 h for 7 days')]),
  'ornidazole': ('product-label', [('Oral', '500 mg every 12 h'), ('IV', '1 g first dose, then 500 mg every 12 h')]),
  'tinidazole': ('sanford', [('Trichomoniasis, giardiasis', '2 g orally, single dose'), ('Amoebiasis', '2 g orally once daily for 3–5 days')]),
  'secnidazole': ('product-label', [('Usual', '2 g orally, single dose')]),
  'methenamine': ('product-label', [('UTI prevention (hippurate)', '1 g orally every 12 h')]),
  'spectinomycin': ('product-label', [('Gonorrhoea', '2 g IM, single dose')]),
  'quinupristin-dalfopristin': ('product-label', [('Usual', '7.5 mg/kg IV every 8–12 h, through a central line')]),
  'nitrofurantoin': ('sanford', [('Cystitis', '100 mg (modified release) orally every 12 h for 5 days'),
                           ('Prevention', '50–100 mg orally at night')]),
  'fosfomycin-oral': ('sanford', [('Uncomplicated cystitis', '3 g orally, single dose')]),
  'fosfomycin-iv': ('product-label', [('Usual', '12–24 g a day IV in 2–3 divided doses, in combination')]),
  'co-trimoxazole': ('sanford', [('Usual', '960 mg (one double-strength tablet) orally every 12 h'),
                           ('Pneumocystis, Stenotrophomonas, Nocardia', '15 mg/kg a day of the trimethoprim part, in 3–4 doses')]),
  'trimethoprim': ('sanford', [('Cystitis', '200 mg orally every 12 h'), ('Prevention', '100 mg orally at night')]),
  'chloramphenicol': ('sanford', [('Usual', '12.5 mg/kg orally or IV every 6 h (no more than 4 g a day)')]),
  'rifampicin': ('sanford', [('Usual', '600 mg (10 mg/kg) once daily; never alone'),
                       ('Adjunct for staphylococcal device infection', '300–450 mg every 12 h')]),
  'rifaximin': ('product-label', [('Hepatic encephalopathy', '550 mg orally every 12 h'), ("Traveller's diarrhoea", '200 mg orally every 8 h for 3 days')]),
  'fidaxomicin': ('idsa-cdi-2021', [('C. difficile', '200 mg orally every 12 h for 10 days')]),
  'fusidic-acid': ('product-label', [('Oral (sodium fusidate)', '500 mg every 8 h, with another antistaphylococcal drug')]),
  'daptomycin': ('sanford', [('Skin infection', '4–6 mg/kg IV once daily'), ('Bacteraemia, endocarditis', '8–10 mg/kg IV once daily')]),
  'lefamulin': ('product-label', [('IV', '150 mg every 12 h'), ('Oral', '600 mg every 12 h for 5 days')]),
}

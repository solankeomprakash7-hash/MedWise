# Combinations for each drug: what it works well with, and what to avoid pairing it with.
# kind: 'synergy'  = the pair kills better together than either alone (shown in green)
#       'partner'  = a standard pairing where each drug covers what the other misses (blue)
#       'avoid'    = antagonism, added toxicity without benefit, or a pairing guidelines advise against (red)
# Tuple: (kind, partner name, partner drug id or None, what it is for and why)
# Drug-drug interactions with non-antibiotics live in each drug's interactions list, not here.
# Merged into data/drugs.json by merge-drug-details.py. Drugs with no entry show no Combinations section.

PEN_TET = ('avoid', 'Tetracyclines (doxycycline)', 'doxycycline',
           'Antagonism: a bacteriostatic drug slows growth, so a cell-wall drug kills less. Classic in pneumococcal meningitis; do not combine when fast killing matters.')
BL_AG_PSEUDO = 'Septic shock with possible resistant Pseudomonas or other Gram-negatives: a single dose or short course of an aminoglycoside widens empirical cover until cultures return. Stop it once susceptibility is known.'

C = {
  'benzylpenicillin': [
    ('synergy', 'Gentamicin', 'gentamicin', 'Viridans streptococcal and enterococcal endocarditis: the penicillin opens the cell wall so gentamicin can enter and kill. Gentamicin alone does not work.'),
    PEN_TET,
  ],
  'ampicillin': [
    ('synergy', 'Ceftriaxone', 'ceftriaxone', 'E. faecalis endocarditis: the two β-lactams bind different PBPs. As effective as ampicillin plus gentamicin, with much less kidney injury.'),
    ('synergy', 'Gentamicin', 'gentamicin', 'Enterococcal endocarditis and severe Listeria infection: ampicillin lets gentamicin into the cell. Check for high-level gentamicin resistance first.'),
    ('partner', 'Ceftriaxone or cefotaxime', 'ceftriaxone', 'Meningitis in adults over 50, pregnancy or immunosuppression: ampicillin is added to cover Listeria, which cephalosporins miss.'),
    PEN_TET,
  ],
  'amoxicillin': [
    ('partner', 'Clarithromycin and a proton-pump inhibitor', 'clarithromycin', 'H. pylori eradication: amoxicillin plus clarithromycin (or metronidazole) plus a PPI, as triple or bismuth-based quadruple therapy.'),
    ('partner', 'Azithromycin or doxycycline', 'azithromycin', 'Community-acquired pneumonia needing atypical cover: amoxicillin does not reach Mycoplasma, Chlamydia or Legionella.'),
  ],
  'cloxacillin': [
    ('partner', 'Rifampicin and gentamicin', 'rifampicin', 'Prosthetic valve endocarditis due to MSSA: rifampicin reaches bacteria in biofilm on the valve; start it once the blood is clear, never alone.'),
    ('avoid', 'Gentamicin for native-valve S. aureus endocarditis', 'gentamicin', 'No longer advised: adds kidney injury without improving survival.'),
  ],
  'amoxicillin-clavulanate': [
    ('partner', 'Azithromycin or doxycycline', 'azithromycin', 'Community-acquired pneumonia needing atypical cover.'),
  ],
  'ampicillin-sulbactam': [
    ('partner', 'Colistin or polymyxin B, or a second active drug', 'polymyxin-b', 'Carbapenem-resistant Acinetobacter: high-dose sulbactam is the backbone; a second active drug is usually added in severe infection.'),
  ],
  'piperacillin-tazobactam': [
    ('synergy', 'Amikacin or gentamicin', 'amikacin', BL_AG_PSEUDO),
    ('avoid', 'Vancomycin', 'vancomycin', 'More acute kidney injury than vancomycin with cefepime or meropenem. If both are needed, review vancomycin daily and stop it once MRSA is ruled out.'),
  ],
  'cefazolin': [
    ('synergy', 'Daptomycin', 'daptomycin', 'Persistent MSSA or MRSA bacteraemia (specialist): a β-lactam makes the bacterial surface more vulnerable to daptomycin and clears blood cultures faster.'),
  ],
  'cefuroxime': [
    ('partner', 'Metronidazole', 'metronidazole', 'Surgical prophylaxis and mild intra-abdominal infection: cefuroxime does not reliably cover anaerobes.'),
  ],
  'cefoxitin': [
    ('avoid', 'Other β-lactams against Enterobacter, Citrobacter or Serratia', None, 'Cefoxitin is a strong AmpC inducer; in the lab it can antagonise other β-lactams against AmpC-producing organisms. Do not pair them.'),
  ],
  'ceftriaxone': [
    ('synergy', 'Ampicillin', 'ampicillin', 'E. faecalis endocarditis: ceftriaxone does not treat Enterococcus alone, but with ampicillin it saturates the PBPs. Less kidney injury than ampicillin plus gentamicin.'),
    ('partner', 'Azithromycin or doxycycline', 'azithromycin', 'Admitted community-acquired pneumonia: covers the atypical organisms that ceftriaxone misses.'),
    ('partner', 'Vancomycin', 'vancomycin', 'Bacterial meningitis where penicillin-resistant pneumococcus is possible, until susceptibilities return.'),
    ('partner', 'Ampicillin', 'ampicillin', 'Meningitis over 50, in pregnancy or immunosuppression: ampicillin covers Listeria.'),
    ('partner', 'Metronidazole', 'metronidazole', 'Intra-abdominal infection and brain abscess: ceftriaxone does not cover anaerobes.'),
    ('partner', 'Doxycycline', 'doxycycline', 'Pelvic inflammatory disease (with metronidazole) and undifferentiated fever where scrub typhus or leptospirosis is possible.'),
  ],
  'cefotaxime': [
    ('partner', 'Ampicillin', 'ampicillin', 'Neonatal sepsis and meningitis: ampicillin covers Listeria and Enterococcus.'),
    ('partner', 'Vancomycin', 'vancomycin', 'Bacterial meningitis where penicillin-resistant pneumococcus is possible.'),
  ],
  'cefixime': [
    ('partner', 'Azithromycin', 'azithromycin', 'Uncomplicated enteric fever where oral treatment is possible and local resistance allows.'),
  ],
  'ceftazidime': [
    ('synergy', 'Amikacin', 'amikacin', BL_AG_PSEUDO),
    ('partner', 'Vancomycin', 'vancomycin', 'Febrile neutropenia with suspected line, skin or MRSA infection: ceftazidime has weak Gram-positive activity.'),
  ],
  'cefepime': [
    ('synergy', 'Amikacin', 'amikacin', BL_AG_PSEUDO),
    ('partner', 'Metronidazole', 'metronidazole', 'Hospital-onset intra-abdominal infection: cefepime does not cover anaerobes.'),
  ],
  'ceftaroline': [
    ('synergy', 'Daptomycin', 'daptomycin', 'Persistent MRSA bacteraemia (specialist salvage): the combination clears bacteraemia faster than daptomycin alone.'),
  ],
  'imipenem-cilastatin': [
    ('avoid', 'Other β-lactams against Pseudomonas or AmpC producers', None, 'Imipenem strongly induces AmpC; in the lab it can antagonise piperacillin or ceftazidime. Do not pair carbapenems with other β-lactams for the same organism.'),
  ],
  'meropenem': [
    ('partner', 'Colistin or polymyxin B', 'polymyxin-b', 'Carbapenem-resistant Gram-negatives where no newer agent is available: synergy in the lab, but trials show little clinical benefit. Prefer a newer β-lactam/β-lactamase inhibitor when susceptible.'),
    ('partner', 'Vancomycin or linezolid', 'vancomycin', 'Hospital sepsis where MRSA is possible: meropenem does not cover MRSA.'),
  ],
  'aztreonam': [
    ('synergy', 'Ceftazidime-avibactam', 'ceftazidime-avibactam', 'Metallo-β-lactamase (NDM) Enterobacterales: NDM cannot break aztreonam, and avibactam shields aztreonam from the ESBL and AmpC enzymes these bugs also carry. Give them together.'),
    ('partner', 'Vancomycin or linezolid', 'vancomycin', 'Aztreonam has no Gram-positive activity; add Gram-positive cover when needed.'),
  ],
  'ceftazidime-avibactam': [
    ('synergy', 'Aztreonam', 'aztreonam', 'NDM and other metallo-β-lactamase producers: ceftazidime-avibactam alone fails, but adding aztreonam restores activity. The standard combination in India for NDM CRE.'),
    ('partner', 'Metronidazole', 'metronidazole', 'Complicated intra-abdominal infection: no anaerobic activity.'),
  ],
  'ceftolozane-tazobactam': [
    ('partner', 'Metronidazole', 'metronidazole', 'Complicated intra-abdominal infection: limited anaerobic activity.'),
  ],
  'aztreonam-avibactam': [
    ('partner', 'Metronidazole', 'metronidazole', 'Complicated intra-abdominal infection: no anaerobic activity.'),
  ],
  'sulbactam-durlobactam': [
    ('partner', 'Imipenem-cilastatin', 'imipenem-cilastatin', 'Always given with imipenem-cilastatin, as licensed, for Acinetobacter pneumonia.'),
  ],
  'gentamicin': [
    ('synergy', 'Ampicillin or benzylpenicillin', 'ampicillin', 'Enterococcal and streptococcal endocarditis: the β-lactam damages the wall so gentamicin can enter. Gentamicin alone does not treat these bacteria.'),
    ('synergy', 'Doxycycline', 'doxycycline', 'Brucellosis: doxycycline for 6 weeks with gentamicin for the first 7 days lowers relapse.'),
    ('avoid', 'Vancomycin, colistin, amphotericin B, loop diuretics, NSAIDs or IV contrast', None, 'Added kidney and ear damage. If the pair is unavoidable, shorten the course and check creatinine and levels.'),
  ],
  'amikacin': [
    ('synergy', 'An antipseudomonal β-lactam', 'piperacillin-tazobactam', BL_AG_PSEUDO),
    ('avoid', 'Vancomycin, colistin or other nephrotoxins', None, 'Added kidney injury; avoid or shorten.'),
  ],
  'tobramycin': [
    ('synergy', 'An antipseudomonal β-lactam', 'ceftazidime', 'Pseudomonas infection in cystic fibrosis and severe sepsis: combination used for short courses.'),
    ('avoid', 'Vancomycin, colistin or other nephrotoxins', None, 'Added kidney injury.'),
  ],
  'streptomycin': [
    ('synergy', 'Doxycycline', 'doxycycline', 'Brucellosis: doxycycline for 6 weeks with streptomycin for the first 2–3 weeks.'),
    ('synergy', 'Benzylpenicillin or ampicillin', 'ampicillin', 'Enterococcal endocarditis when the strain has high-level gentamicin resistance but not streptomycin resistance.'),
  ],
  'plazomicin': [
    ('avoid', 'Other nephrotoxic drugs', None, 'Added kidney injury.'),
  ],
  'ciprofloxacin': [
    ('partner', 'Metronidazole', 'metronidazole', 'Mild intra-abdominal infection in β-lactam allergy: covers the anaerobes ciprofloxacin misses.'),
    ('partner', 'Clindamycin', 'clindamycin', 'Diabetic foot or bone infection in β-lactam allergy: adds streptococcal and anaerobic cover.'),
  ],
  'levofloxacin': [
    ('partner', 'Other second-line TB drugs', None, 'Drug-resistant TB: always part of a multidrug regimen, never alone.'),
  ],
  'moxifloxacin': [
    ('partner', 'Other second-line TB drugs', None, 'Drug-resistant TB: always part of a multidrug regimen, never alone.'),
  ],
  'erythromycin': [
    ('avoid', 'Clindamycin or chloramphenicol', 'clindamycin', 'All three bind the same part of the ribosome (50S) and compete; together they can antagonise each other.'),
  ],
  'azithromycin': [
    ('partner', 'Ceftriaxone or a β-lactam', 'ceftriaxone', 'Admitted community-acquired pneumonia: azithromycin covers the atypical organisms and may dampen inflammation.'),
    ('avoid', 'Clindamycin or chloramphenicol', 'clindamycin', 'Same ribosomal site (50S): they compete.'),
  ],
  'clarithromycin': [
    ('partner', 'Amoxicillin and a proton-pump inhibitor', 'amoxicillin', 'H. pylori triple therapy, only where clarithromycin resistance is low.'),
    ('partner', 'Ethambutol and rifampicin or rifabutin', 'rifampicin', 'Mycobacterium avium complex: macrolide-based combination for months.'),
    ('avoid', 'Clindamycin or chloramphenicol', 'clindamycin', 'Same ribosomal site (50S): they compete.'),
  ],
  'clindamycin': [
    ('synergy', 'Benzylpenicillin or another β-lactam', 'benzylpenicillin', 'Necrotising fasciitis and toxic shock (group A Strep, S. aureus): clindamycin switches off toxin production and still works when bacteria are not dividing (the Eagle effect), while the β-lactam kills.'),
    ('partner', 'Primaquine', None, 'Pneumocystis pneumonia in people who cannot take co-trimoxazole.'),
    ('avoid', 'Erythromycin or other macrolides', 'erythromycin', 'Same ribosomal site (50S): they compete.'),
  ],
  'doxycycline': [
    ('synergy', 'Rifampicin, streptomycin or gentamicin', 'rifampicin', 'Brucellosis: doxycycline is always combined; single-drug therapy relapses.'),
    ('partner', 'Ceftriaxone or a β-lactam', 'ceftriaxone', 'Community-acquired pneumonia (atypical cover) and acute febrile illness where scrub typhus or leptospirosis is possible.'),
    ('avoid', 'Penicillins or cephalosporins in meningitis', 'benzylpenicillin', 'Antagonism: slowing bacterial growth reduces the killing by a cell-wall drug.'),
  ],
  'tigecycline': [
    ('partner', 'Colistin or a carbapenem', 'colistin', 'Carbapenem-resistant infections outside the bloodstream when no better option exists. Blood levels are low, so never use it alone for bacteraemia.'),
  ],
  'vancomycin': [
    ('synergy', 'Gentamicin', 'gentamicin', 'Enterococcal endocarditis in serious penicillin allergy.'),
    ('partner', 'Rifampicin and gentamicin', 'rifampicin', 'Prosthetic valve or device infection due to MRSA or CoNS: rifampicin reaches bacteria in biofilm. Start rifampicin once blood cultures are clear.'),
    ('partner', 'Ceftriaxone', 'ceftriaxone', 'Bacterial meningitis until penicillin-resistant pneumococcus is ruled out.'),
    ('avoid', 'Piperacillin-tazobactam', 'piperacillin-tazobactam', 'More acute kidney injury than with cefepime or meropenem.'),
    ('avoid', 'Gentamicin for S. aureus', 'gentamicin', 'No benefit for S. aureus bacteraemia, and added kidney injury.'),
  ],
  'teicoplanin': [
    ('partner', 'Rifampicin', 'rifampicin', 'Bone, joint and device infections with Gram-positive cocci: rifampicin added for biofilm.'),
  ],
  'linezolid': [
    ('synergy', 'β-lactam', 'benzylpenicillin', 'Toxin-mediated Gram-positive infection (necrotising fasciitis, toxic shock): like clindamycin, linezolid switches off toxin production.'),
    ('partner', 'Bedaquiline and pretomanid (BPaL/BPaLM)', None, 'Drug-resistant TB: always part of a multidrug regimen.'),
    ('avoid', 'Rifampicin', 'rifampicin', 'Rifampicin lowers linezolid levels by about a third.'),
  ],
  'colistin': [
    ('partner', 'Meropenem, tigecycline or a second active drug', 'meropenem', 'Carbapenem-resistant infections: usually combined in severe infection, though the benefit is not proven. Prefer a newer agent when susceptible.'),
    ('avoid', 'Aminoglycosides, vancomycin or other nephrotoxins', 'amikacin', 'Colistin is already highly nephrotoxic.'),
  ],
  'polymyxin-b': [
    ('partner', 'Meropenem or a second active drug', 'meropenem', 'Carbapenem-resistant infections: usually combined, though the benefit is not proven.'),
    ('avoid', 'Aminoglycosides, vancomycin or other nephrotoxins', 'amikacin', 'Added kidney injury.'),
  ],
  'metronidazole': [
    ('partner', 'Ceftriaxone, cefuroxime or ciprofloxacin', 'ceftriaxone', 'Intra-abdominal infection, brain abscess, aspiration with abscess: covers the anaerobes these drugs miss.'),
    ('partner', 'Amoxicillin and a proton-pump inhibitor', 'amoxicillin', 'H. pylori eradication where clarithromycin resistance is high.'),
    ('avoid', 'Piperacillin-tazobactam, carbapenems or amoxicillin-clavulanate', 'piperacillin-tazobactam', 'Redundant: these already cover anaerobes. Adding metronidazole adds side effects, not cover (except for C. difficile or amoebiasis).'),
  ],
  'ornidazole': [
    ('avoid', 'Fixed-dose combinations with quinolones', 'ofloxacin', 'NCDC-ICMR advises against these combinations: doses do not match and they drive resistance.'),
  ],
  'quinupristin-dalfopristin': [
    ('synergy', 'Its own two parts', None, 'Each streptogramin alone is bacteriostatic; together they bind two sites on the ribosome and kill many Gram-positives.'),
  ],
  'nitrofurantoin': [
    ('avoid', 'Nalidixic acid or other quinolones', 'nalidixic-acid', 'Antagonism has been shown in the lab; no reason to combine them for cystitis.'),
  ],
  'fosfomycin-iv': [
    ('synergy', 'A β-lactam, daptomycin or meropenem', 'meropenem', 'Always given with another active drug: resistance appears quickly when used alone. Synergy with β-lactams has been shown against staphylococci and some resistant Gram-negatives.'),
  ],
  'co-trimoxazole': [
    ('synergy', 'Its own two parts', None, 'Sulfamethoxazole and trimethoprim block two steps in the same folate pathway, so the pair kills better than either alone.'),
    ('partner', 'Imipenem or ceftriaxone, plus amikacin (specialist)', None, 'Severe or brain nocardiosis: co-trimoxazole is the backbone, combined in serious disease.'),
  ],
  'trimethoprim': [
    ('synergy', 'Sulfamethoxazole', 'co-trimoxazole', 'Blocks a second step in the folate pathway: the basis of co-trimoxazole.'),
  ],
  'chloramphenicol': [
    ('avoid', 'Penicillins and cephalosporins', 'benzylpenicillin', 'A bacteriostatic drug can blunt the killing by cell-wall drugs.'),
    ('avoid', 'Macrolides or clindamycin', 'clindamycin', 'Same ribosomal site (50S): they compete.'),
  ],
  'rifampicin': [
    ('partner', 'Never alone', None, 'Resistance develops within days if rifampicin is used alone. Always combine it with another active drug.'),
    ('synergy', 'Vancomycin, cloxacillin or daptomycin', 'vancomycin', 'Staphylococcal infection on prosthetic valves, joints or devices: rifampicin reaches bacteria in biofilm. Start once blood cultures are clear.'),
    ('synergy', 'Doxycycline', 'doxycycline', 'Brucellosis: doxycycline plus rifampicin for 6 weeks.'),
    ('partner', 'Isoniazid, pyrazinamide and ethambutol', None, 'Tuberculosis: the backbone of first-line treatment.'),
    ('avoid', 'Linezolid', 'linezolid', 'Lowers linezolid levels.'),
  ],
  'fusidic-acid': [
    ('partner', 'Rifampicin or another antistaphylococcal drug', 'rifampicin', 'Resistance appears quickly when fusidic acid is used alone for systemic infection.'),
  ],
  'daptomycin': [
    ('synergy', 'Ceftaroline, cefazolin or cloxacillin', 'ceftaroline', 'Persistent or high-grade MRSA bacteraemia (specialist): the β-lactam makes daptomycin work better and prevents resistance.'),
    ('synergy', 'Fosfomycin', 'fosfomycin-iv', 'MRSA bacteraemia and endocarditis: faster clearing in trials (specialist use).'),
  ],
}

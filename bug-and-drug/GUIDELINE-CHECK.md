# Check against the NCDC–ICMR National Treatment Guidelines 2025

Source: *National Treatment Guidelines for Antimicrobial Use in Infectious Disease Syndromes*, Version 2.0, NCDC–ICMR, November 2025 (uploaded 14 Dec 2026).
Source id in the data: `ncdc-icmr-2025`.

## How the check was done
Each syndrome chapter that Bug & Drug teaches or acts on was compared line by line with the guideline's first-line drug, alternative, dose and duration:
- Ward mode regimens
- lesson text, quizzes and cases
- Build-a-Regimen examples

Where Bug & Drug differed, it now follows the Indian guideline. The trial evidence (for example STOP-IT) is still mentioned, so learners see both.
The Spectrum Matrix (drug × organism ratings) was not changed: the guideline is organised by syndrome, not by organism, and it does not contradict the approved ratings.

## Ward mode: rebuilt on the guideline
11 bedside pathways (43 situations, 44 dose entries), each citing the guideline:

| Pathway | Situations |
|---|---|
| Pneumonia | home, home with comorbidities, ward, ICU; MRSA and Pseudomonas risk |
| COPD flare-up (new) | no antibiotic, outpatient, admitted |
| Ventilator pneumonia (new) | antibiotic-naive, recent BL-BLI or carbapenem exposure |
| Urine | asymptomatic bacteriuria, cystitis, pyelonephritis, catheter UTI (new), urosepsis; carbapenem-resistant risk |
| Abdomen | appendicitis, biliary, diverticulitis, peritonitis, cholangitis, shock, SBP, liver abscess, tertiary peritonitis (most new) |
| Skin (new) | mild, IV and deep cellulitis, necrotising fasciitis, diabetic foot (3 grades) |
| Meningitis (new) | adult, over 50 or immunocompromised, after neurosurgery |
| Sepsis without a source (new) | community, community with shock, hospital; scrub typhus area |
| Febrile neutropenia (new) | stable, unstable |
| Enteric fever (new) | uncomplicated, complicated |
| Diarrhoea (new) | no danger signs, danger signs, C. difficile |

## What changed to match the guideline
| Topic | Before | Now (guideline) |
|---|---|---|
| Pyelonephritis, first line | ceftriaxone | piperacillin-tazobactam 4.5 g q6h, 7–10 days; ertapenem, cefoperazone-sulbactam or amikacin as alternatives |
| Cystitis, alternative | fosfomycin | co-trimoxazole 960 mg BD for 5 days (fosfomycin kept as another option) |
| Intra-abdominal, duration after drainage | about 4 days | 5–7 days (STOP-IT kept as evidence) |
| Appendicitis, uncomplicated | ceftriaxone + metronidazole | amoxicillin-clavulanate (ceftriaxone + metronidazole as alternative) |
| Secondary peritonitis | pip-taz or carbapenem | pip-taz, cefoperazone-sulbactam or ertapenem; carbapenem as alternative |
| CAP ward and ICU | ceftriaxone 1–2 g | ceftriaxone 2 g once daily + azithromycin or doxycycline, 5–7 days |
| CAP outpatient with comorbidities | (not covered) | amoxicillin-clavulanate 1 g BD + doxycycline or azithromycin |
| MRSA cover | vancomycin or linezolid | vancomycin, teicoplanin, or linezolid after TB is excluded |
| HAP/VAP | pip-taz or cefepime; meropenem if ESBL common | pip-taz or cefoperazone-sulbactam; after recent BL-BLI/carbapenem: meropenem + polymyxin B |
| Febrile neutropenia | pip-taz or cefepime; meropenem if unstable | stable: pip-taz or cefoperazone-sulbactam; unstable: meropenem + vancomycin + polymyxin B |
| Meningitis, over 50 or immunocompromised | ceftriaxone + ampicillin | meropenem 2 g q8h + vancomycin; add ampicillin if Listeria suspected; 10–14 days |
| Sepsis without a source, community | ceftriaxone + doxycycline | pip-taz (or cefoperazone-sulbactam), + doxycycline in rickettsial areas |
| Endocarditis, empirical | ampicillin + cloxacillin + gentamicin, or vancomycin + ceftriaxone | penicillin G or ampicillin + gentamicin; severe sepsis: vancomycin + meropenem |
| Enteric fever, uncomplicated | azithromycin | azithromycin 7 days or co-trimoxazole 2 weeks; ceftriaxone 2 g for 10–14 days if complicated |
| Cellulitis, duration | 5–6 days | 5–7 days; 7–10 if moderate to severe |

Files changed:
- **Lessons:** CAP, HAP/VAP, UTI, intra-abdominal, skin, meningitis, endocarditis, febrile neutropenia, sepsis, enteric fever, and both duration tables (Bedside Decision lesson 7, Stewardship lesson 4).
- **Quizzes:** two duration questions.
- **Cases:** the peritonitis case (stop date moved to day 5).
- **Build-a-Regimen:** the pyelonephritis and VAP examples.

## Kept, although the guideline is silent or differs (other source named)
- **Levofloxacin for pneumonia with a severe β-lactam allergy:** the guideline gives no allergy alternative (IDSA/ATS). It is marked "Not in the Indian guideline".
- **Fosfomycin for cystitis when creatinine clearance is under 30, and in pregnancy:** Sanford/IDSA.
- **Asymptomatic bacteriuria: no antibiotic, except in pregnancy and before urological procedures:** IDSA 2019.
- **Peritonitis case:** ceftriaxone + metronidazole stays the "ideal" choice for a stable young patient with early surgery (IDSA/SIS). The feedback now names the guideline's first line. The author chose to keep this (15 Dec 2026).
- **Melioidosis, scrub typhus and leptospirosis treatment:** the guideline has no dedicated tables, so Harrison's and ICMR 2019 are kept.

## Added on 15 Dec 2026: the remaining chapters
Ward mode now has **20 sections and 92 bedside situations**, using 60 dose entries. All of them are `reviewed: false`.

| New section | Situations |
|---|---|
| Ear, nose and throat | sore throat (no antibiotic), persisting throat infection, early sinusitis (no antibiotic), bacterial sinusitis, severe otitis media, otitis externa, malignant otitis externa, neck abscess (stable and unstable) |
| Eye and orbit | preseptal cellulitis, orbital cellulitis, orbital cellulitis with intracranial spread, endophthalmitis after surgery |
| Bone, joint and wounds | acute osteomyelitis, osteomyelitis with poor blood supply, septic arthritis, gonococcal arthritis, infected implant (wait for deep cultures if stable), contaminated wound, gas gangrene |
| Pregnancy and pelvic | septic abortion (with and without sepsis), chorioamnionitis (with and without sepsis), puerperal sepsis, puerperal septic shock, PID (refers to the NACO STI/RTI guideline 2024, as the national guideline does) |
| Brain | brain abscess (stable and unstable), encephalitis (aciclovir + ceftriaxone, + doxycycline in scrub-typhus areas), shunt or drain infection (stable and sick) |
| Chest | primary and secondary lung abscess, empyema, bronchiectasis flare (home and admitted) |
| Line and fungal | central line infection (stable, and unstable or exposed), invasive candidiasis |
| Bites and burns | pet bites, large-animal bites, monkey bites (herpes B), human bites (early and infected), burns (no systemic antibiotic unless infection is proven) |
| Dental | gingivitis (no antibiotic), periodontitis, spreading dental infection |

Other changes:
- **Antivirals and antifungals:** Ward mode can now show aciclovir, valaciclovir, caspofungin and fluconazole. They have no drug page, so their names are not links.
- **New safety test:** no cephalosporin or carbapenem is offered after a severe penicillin allergy.
  - It found one existing gap: necrotising fasciitis offered meropenem after a severe allergy.
  - That option now says "discuss with your senior now", names the guideline alternative, and says surgery must not wait.

Where the guideline gives no allergy option, a few allergy choices come from other sources and are marked "Not in the Indian guideline". These are:
- otitis externa after a mild rash
- large-animal bites
- early and infected human bites

### Not added
- **Newborn sepsis:** Ward mode is for adults, and newborn doses depend on gestational and postnatal age. It needs a separate paediatric tool.
- **Topical-only eye infections** (conjunctivitis, keratitis) and **STI syndromes** other than PID: the national guideline refers these to the national eye and NACO programme guidelines.
- **Toxin diseases** (tetanus, diphtheria, botulism, toxic shock syndrome) and **transplant and asplenia** infections: these are specialist-led and are better added as lessons.

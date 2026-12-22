# Ward mode: the full plan

Ward mode is the main reason to pay for Bug & Drug. Today it answers one question: *what does the guideline say for this condition?*
The goal is for it to follow the patient from the first dose to the stop date, for every condition a ward sees, with no gaps where a doctor is left without an answer.

Agreed by the owner (22 Dec 2026): more sources with India first (section 2), built for real wards (section 9), trust and safety (sections 10 to 12). Sections 3 to 8 are proposals for the owner to confirm.

---

## 1. Rules that never change

1. **Ward mode never invents a regimen.** Every drug, dose and duration shown comes from a named guideline, with a link and the date it was checked. The app may sort, filter, flag and calculate doses, but it never writes treatment advice of its own.
2. **India first.** Indian national guidelines come first; international ones are shown alongside, labelled, never hidden.
3. **Never a blank screen.** If nothing matches, say so plainly: "Not covered. Follow your hospital policy, local antibiogram and consultant."
4. **The consultant decides.** Every screen keeps the line: "For education only. Follow your local antibiogram, hospital policy and treating consultant."
5. **No patient identifiers.** No names, numbers, dates of birth or photos are ever entered, stored or sent. Everything typed stays on the phone.
6. **Works offline**, and always shows which data version the phone holds.

---

## 2. Sources (agreed)

Each card carries a badge: **India guideline**, **India specialty society** or **International**. Where India and international advice differ, a "Guidelines differ" box shows both, side by side (owner chose this: show both).

| Order | Source | Covers |
|---|---|---|
| 1 | ICMR Antimicrobial Treatment Guidelines (AMRTG) 2025 | Main source, already in (179 regimens, 19 chapters) |
| 1 | NCDC National Treatment Guidelines for Antimicrobial Use; NCDC AMSP documents | Gaps in ICMR, stewardship rules |
| 1 | National programmes: NACO (STI/RTI, HIV, post-exposure prophylaxis), NCVBDC (malaria, kala-azar, filariasis), NTEP (TB), National Rabies Control Programme, Leprosy programme | Conditions run by programmes. Ward mode points to the programme guideline; TB and HIV regimens stay a pointer, not a full module |
| 2 | Indian societies: IAP (children, already in for paediatrics), NNF (newborns), FOGSI (obs and gynae), ISCCM (ICU sepsis), INASL (liver: SBP, cirrhosis), ISN (kidney, dialysis infections), API | Specialty detail |
| 3 | International: WHO AWaRe Antibiotic Book, Surviving Sepsis Campaign 2021, IDSA guidelines (many), ATS/IDSA CAP, ESC/AHA endocarditis, ASCO/IDSA febrile neutropenia, Tokyo Guidelines (cholangitis), AASLD (SBP), CDC STI 2021, NICE, ESCMID, ASHP (surgical prophylaxis, already in) | Where India is silent or older |

**Licence check before use.** Sanford and UpToDate are licensed: never copy them. WHO material is often "non-commercial", and the app is paid, so each source's licence is checked and recorded in `data/sources.json` before its content is used. Where a licence blocks copying, the card summarises in our own words and links out.

---

## 3. Every condition, nothing left out

A full catalogue, by body system. **ICMR** = already in Ward mode. **Gap** = to be added from the next source in section 2. **No-antibiotic card** = the right answer is usually *no antibiotic*, and the card says why (this is stewardship and a selling point).

### Fever and sepsis
- ICMR: sepsis (community and hospital), acute undifferentiated fever, enteric fever, PUO, fever in ICU.
- Gap: **sepsis with unknown source** as its own one-tap entry; **scrub typhus and other rickettsial fevers**; **leptospirosis**; **malaria** (NCVBDC: falciparum, vivax, severe); **melioidosis**; **brucellosis**; **dengue and chikungunya** (no-antibiotic card, with warning signs); **typhus vs typhoid vs malaria vs dengue "tropical fever" picker**; kala-azar (pointer); amoebic liver abscess.

### Brain and nerves
- ICMR: meningitis, encephalitis, brain abscess, CSF shunt infection, ventriculitis.
- Gap: **cryptococcal meningitis**; **TB meningitis** (pointer to NTEP); **neurocysticercosis**; **cerebral toxoplasmosis**; **neurosyphilis**; **HSV encephalitis dose detail**; spinal epidural abscess; **meningococcal contact prophylaxis**.

### Eye
- ICMR: conjunctivitis and keratitis, endophthalmitis, eyelid and orbital cellulitis, retinitis.
- Gap: **fungal keratitis** (common in Indian farmers); trachoma; dacryocystitis; post-operative endophthalmitis prophylaxis.

### Ear, nose, throat, mouth
- ICMR: common cold, URTI, sinusitis, otitis media, otitis externa, deep neck abscess, oral thrush, dental infection.
- Gap: **streptococcal pharyngitis** (adult card); **acute epiglottitis**; **mastoiditis**; **malignant otitis externa**; **Ludwig's angina**; **acute parotitis**; **mucormycosis (rhino-orbital-cerebral)**, an India priority; diphtheria contacts.

### Lungs
- ICMR: bronchitis, bronchiolitis, asthma/COPD exacerbation, bronchiectasis exacerbation, CAP, lung abscess, empyema, HAP/VAP.
- Gap: **CAP by severity** (CURB-65 / ICU), **aspiration pneumonia vs aspiration pneumonitis** (often no antibiotic), **influenza** (oseltamivir, who needs it), **COVID-19** (pointer), **PJP**, **invasive aspergillosis**, **TB** (pointer to NTEP), **pertussis** (adult), ventilator-associated tracheobronchitis, **nocardia**.

### Heart and blood vessels
- ICMR: endocarditis (empiric), myocarditis, pericarditis, rheumatic fever.
- Gap: **endocarditis by organism and valve** (native vs prosthetic, from ESC/AHA); **pacemaker/ICD infection**; **vascular graft infection**; septic thrombophlebitis; **infected IV cannula / phlebitis**; **rheumatic fever secondary prophylaxis schedule**; **endocarditis prophylaxis before dental work**.

### Gut, liver, gall bladder
- ICMR: oesophagitis, gastroenteritis, hepatitis, liver/gall bladder/biliary infection, appendicitis, diverticulitis, peritonitis, splenic abscess, pancreatitis, antibiotic-associated diarrhoea, intra-abdominal infection.
- Gap: **cholangitis graded by Tokyo severity**; **SBP treatment and SBP prophylaxis** (with INASL); **variceal bleed antibiotic prophylaxis**; **C. difficile** first episode, severe, recurrent; **H. pylori** (India resistance pattern); **cholera**; **dysentery (shigella)**; **amoebiasis and giardiasis**; **liver abscess (pyogenic vs amoebic)**; **acute pancreatitis: when NOT to give antibiotics** (no-antibiotic card); **infected necrosis**; peritoneal dialysis peritonitis.

### Kidney and urine
- ICMR: cystitis, pyelonephritis, CAUTI.
- Gap: **asymptomatic bacteriuria** (no-antibiotic card, except pregnancy and before urological surgery); **urine candida** (usually no treatment); **emphysematous pyelonephritis**; **renal / perinephric abscess**; **UTI in men**; **recurrent UTI prophylaxis**; **UTI in pregnancy** (link to Obs).

### Genital and sexually transmitted
- ICMR: genital ulcer, warts, vaginal discharge, urethral discharge, PID, epididymo-orchitis, prostatitis, septic abortion, puerperal sepsis, chorioamnionitis.
- Gap: **syphilis by stage**, **partner treatment** (NACO), **Fournier's gangrene**, **mastitis and breast abscess**, **post-caesarean wound infection**, **HIV post-exposure prophylaxis after needlestick** (NACO pointer), **sexual assault prophylaxis** (pointer).

### Skin and soft tissue
- ICMR: paronychia, impetigo, cellulitis, necrotising fasciitis, pyomyositis, folliculitis, diabetic foot.
- Gap: **abscess: drain first, antibiotic only if...** (no-antibiotic card for small drained abscess); **MRSA skin infection**; **infected pressure sore**; **surgical site infection treatment**; **erysipelas**; **infected eczema**; **leprosy reactions** (pointer); **scabies with secondary infection**; **cutaneous fungal infections** (tinea, a big Indian problem with steroid misuse; pointer).

### Bones and joints
- ICMR: acute and chronic osteomyelitis, gas gangrene, septic arthritis, soft tissue injuries, implant infection, surgical prophylaxis.
- Gap: **open fractures by Gustilo grade**; **vertebral osteomyelitis / spondylodiscitis**; **TB spine** (pointer); **diabetic foot osteomyelitis**; **prosthetic joint infection** (with ortho).

### Bites, burns, toxins
- ICMR: animal and human bites, insect bites, minor and major burns, botulism, diphtheria, tetanus, toxic shock.
- Gap: **rabies post-exposure: wound category and vaccine schedule** (National Rabies Programme); **snake bite** (no routine antibiotic card); **tetanus-prone wound: vaccine and immunoglobulin table**.

### Weak immunity
- ICMR: febrile neutropenia, solid organ transplant, asplenia, invasive fungal infection, invasive candidiasis.
- Gap: **febrile neutropenia risk score (MASCC) and outpatient option**; **HIV opportunistic infections** (PJP, toxo, crypto, CMV) and **OI prophylaxis by CD4**; **patients on steroids or biologics**; **post-splenectomy vaccines and standby antibiotics**; **mucormycosis** (see ENT).

### Hospital and device infections
- ICMR: fever in ICU, HAP/VAP, CLABSI, CAUTI, AAD, intra-abdominal.
- Gap: **dialysis catheter infection**; **peritoneal dialysis peritonitis** (ISN); **ventriculostomy (EVD) infection**; **MDR organism playbook** (see section 6).

### Medical prophylaxis (not surgery)
- Gap: rheumatic fever secondary prophylaxis, SBP prophylaxis, variceal bleed, PJP prophylaxis, meningococcal contacts, splenectomy, endocarditis (dental), HIV and hepatitis B post-exposure (pointers), malaria chemoprophylaxis for travel (pointer), recurrent cellulitis, recurrent UTI.

### Already elsewhere in the app (link, don't copy)
Surgical prophylaxis, Obs & Gynae, Paediatrics (IAP, WHO, Nelson's), neonatal infections (ICMR 19.1), TB page.

**How we make sure nothing is missed:** the catalogue above becomes `data/ward-catalogue.json`, one row per condition with its status (ICMR / gap / pointer / no-antibiotic). A test fails if any row has no card and no "not covered" text, so a condition can never silently disappear. Searches that find nothing are counted (anonymously) and reviewed monthly to add new rows.

---

## 4. The patient (proposal)

Questions appear one at a time, and only when they change the answer for the chosen condition. Skipped questions are shown as "not checked" on the result, never assumed normal.

**Who**
- Age band: newborn, child (hands over to Paediatrics), adult, over 65. An age gate stops a child being dosed on the adult screen.
- Weight, height: actual, ideal and adjusted body weight worked out for obesity; kg only (no pounds) with a sanity range.
- Pregnancy (trimester) and breastfeeding.

**Organs**
- Kidneys: creatinine in mg/dL or µmol/L (unit chosen, never guessed), Cockcroft-Gault clearance; **warning when creatinine is rising (AKI): the number is not reliable**; options for haemodialysis, peritoneal dialysis and CRRT.
- Liver: Child-Pugh class.

**Safety flags**
- Allergy: none, unknown, mild rash, hives, anaphylaxis, severe skin reaction (SJS/TEN/DRESS). Severe skin reactions block the whole drug class. Cross-reactivity follows the source the owner chooses (decision 2, section 14).
- QT prolongation risk, G6PD deficiency, myasthenia gravis, seizures or epilepsy, pregnancy.
- Current medicines: run through the interaction checker automatically (for example warfarin, valproate with carbapenems, linezolid with SSRIs, rifampicin, statins with macrolides, QT stacking).

**Infection setting**
- Where: outpatient, ward, ICU.
- How sick: qSOFA / NEWS2, septic shock yes or no, CURB-65 for pneumonia, MASCC for neutropenia.
- Community vs hospital-acquired (48 hours after admission), nursing home.
- MDR risk: hospital stay or antibiotics in the last 90 days, known ESBL / MRSA / CRE / CRAB carriage, dialysis, recent ICU, travel.
- Source control: abscess drained? Line removed? Shown as a reminder, because antibiotics fail without it.
- Can take tablets? Vomiting, nil by mouth, poor absorption.
- Devices and implants: prosthetic valve, joint, shunt, central line, catheter.
- Immune status: neutropenia, transplant, HIV (CD4), steroids, biologics, chemotherapy.

**Result:** the same cited regimens, labelled "fits", "needs dose change", "caution" or "avoid", each with the reason. Doses worked out for kidney function and weight, with maximum-dose caps and rounding to real vial and tablet sizes.

---

## 5. The admission timeline (proposal)

| Stage | What Ward mode shows |
|---|---|
| **Does this patient need an antibiotic?** | No-antibiotic cards (viral URTI, asymptomatic bacteriuria, colonised catheter tip, candida in sputum, mild pancreatitis, dengue). Stewardship starts here. |
| **Before the first dose** | Cultures checklist: blood cultures (2 sets, before antibiotics if it doesn't delay), urine, sputum, pus; don't culture catheter tips routinely. |
| **First dose** | Timing (within 1 hour in septic shock), **loading doses** (vancomycin, colistin, amikacin, teicoplanin), extended or continuous infusion (meropenem, piperacillin-tazobactam), dilution, infusion time, compatibility. |
| **Monitoring** | Vancomycin and aminoglycoside levels (when, what to do), creatinine, LFT, QT, CBC for linezolid, drug fever. |
| **48–72 hour review** | Checklist: better or worse? Culture back? Source controlled? Can we narrow, switch to tablets, or stop? |
| **Culture report** | Section 6. |
| **Switch to tablets** | Criteria (afebrile 24–48 h, eating, stable, gut working) and the oral equivalent with bioavailability. |
| **Duration and stop date** | Duration by condition from the source, set on day 1; short-course evidence where the source gives it. |
| **Not improving at 72 hours** | Checklist: wrong bug, resistant bug, undrained collection, line infection, wrong dose, drug fever, C. difficile, not an infection (DVT, drug reaction, malignancy, vasculitis). |
| **Discharge** | Oral step-down, outpatient IV (OPAT) notes, follow-up cultures where needed (S. aureus bacteraemia). |
| **Plan card** | A summary with no identifiers, to share with the consultant. |

---

## 6. The culture report helper (proposal)

- Enter the organism and the sensitivity report (S / I / R per drug), or pick from a list.
- **Is it real?** Contaminant help: coagulase-negative staph in one of two bottles, candida in urine or sputum, Acinetobacter in sputum without pneumonia, enterococcus in a mixed urine.
- **Intrinsic resistance warnings** (from the matrix): e.g. cephalosporins never cover enterococcus; Klebsiella is resistant to ampicillin; Pseudomonas is not covered by ceftriaxone.
- **Hidden-resistance warnings**: AmpC organisms (Enterobacter, Citrobacter, Serratia) and ceftriaxone; ESBL and piperacillin-tazobactam for serious infection; "I" (intermediate) results; don't trust colistin disc testing.
- **MDR playbook** for India's common problems: MRSA, ESBL, CRE (NDM vs OXA-48 if the lab reports it), CRAB, carbapenem-resistant Pseudomonas, VRE, Candida auris. From ICMR and IDSA AMR guidance, cited.
- **Narrowest working drug**: sorted by WHO AWaRe (Access before Watch before Reserve), then by the source's preference.
- **Stop double cover**: flags two anti-anaerobic drugs (piperacillin-tazobactam with metronidazole), two beta-lactams, vancomycin with piperacillin-tazobactam (kidney injury risk).

---

## 7. Ways in (proposal)

Not everyone starts from a diagnosis:
1. **Condition first**: search with ward language and short forms ("urosepsis", "fever with low platelets", "DFU with smell", "LRTI", "AGE").
2. **Sepsis, source unknown**: one tap from the Ward home.
3. **Culture first**: "I have a report" opens section 6.
4. **Drug first**: "My patient is already on meropenem: is that right?" Shows what the drug covers, the dose for this kidney, and the narrower options.
5. **Department picks**: Medicine, ICU, Surgery, Obs & Gynae, Paediatrics, Ortho, ENT, Eye, Dental.

---

## 8. Hospital edition (proposal)

- A hospital uploads its own antibiogram (percent susceptible per organism and drug, per year). Ward mode then marks options that local resistance makes unreliable (for example "Local E. coli: 40% susceptible").
- The hospital's formulary: drugs not stocked are greyed out.
- The hospital's own policy can be loaded as a top-priority source, labelled "Your hospital".
- AMS committee view: anonymous usage counts (most-searched conditions, how often de-escalation is used), no patient data.

---

## 9. Built for real wards (agreed)

- Works offline; shows the data version and the date last updated.
- One-hand use, large tap targets, night (dark) theme.
- Favourites and recent searches; two taps from opening to a dose.
- Practical drug details on every card: Indian brands, a rough cost level, how to make up and give the injection, infusion time.
- Share or print the plan card; QR posters for wards and duty rooms.
- Hindi and other languages later, starting with the search words.

---

## 10. Trust (agreed)

- Every line cites its source, with "checked on" date and a link to the exact page.
- A visible changelog: "What changed in Ward mode this month".
- **Report an error** button on every card; reports go to the admin page.
- Monthly source checks: the existing `npm run amrtg:check` for ICMR, plus a checker for each new source.
- A behind-the-scenes reviewer (physician or microbiologist) checks every new condition before it goes live (agreed). Their names are not shown on the site.

---

## 11. Closing the loopholes

Every way Ward mode could mislead, and the fix:

| Risk | Fix |
|---|---|
| Wrong creatinine unit | Unit picker; values outside a plausible range rejected |
| Weight typo (e.g. 700 kg) or pounds | kg only, plausible range, confirm if extreme |
| Clearance used in AKI | Warning when creatinine is changing; suggest dosing for lowest function and review daily |
| Child dosed on adult screen | Age gate sends under-18s to Paediatrics |
| Pregnancy not considered | Asked for every woman 12–50 on drugs where it matters |
| Allergy unknown | Shown as "unknown", never treated as "none" |
| Dose above maximum | Hard cap with the source's maximum; vial and tablet rounding |
| Duplicate cover | Double anti-anaerobe, double beta-lactam, double MRSA cover flagged |
| Kidney-toxic combinations | Vancomycin + piperacillin-tazobactam, aminoglycoside + colistin flagged |
| QT stacking | Macrolide, fluoroquinolone, azole with other QT drugs from the interaction checker |
| Drug not available in India | Marked; alternative shown from the same source |
| Look-alike brand names | Generic name always shown first, brand second |
| Out-of-date guideline | "Checked on" date; cards older than 12 months get a "due for review" badge |
| Old data on an offline phone | Data version on screen; prompt to update when online |
| Sources disagree | "Guidelines differ" box, both shown |
| No match | Never blank: "Not covered" message with hospital-policy advice |
| Antibiotic for a viral illness | No-antibiotic cards come first when the condition is usually viral |
| Forgetting source control | Reminder on every abscess, line and device condition |
| Misreading a long card | First line and alternatives in fixed places, dose in bold, warnings in red |
| Parsing errors in guideline text | Low-confidence rows shown word for word (already done); golden tests (section 12) |
| Patient data typed in | No free-text patient fields; nothing leaves the phone |

### Legal and regulatory (needs a lawyer before Phase B)
- **Medical device rules.** In India, software meant to help diagnose or treat a patient can count as a medical device under the Medical Devices Rules 2017 (CDSCO). Ward mode as an education and reference tool is lower risk; a patient-specific dose calculator moves closer to a device. Get a written legal opinion before the patient builder (section 4) goes live in the paid plan.
- **Data protection.** The Digital Personal Data Protection Act 2023 covers user accounts. Keep patient details out entirely, and update the privacy policy for anything new that is stored.
- **Terms.** The Ward mode terms popup (already live) is updated for each new feature.

---

## 12. Testing

- **Golden cases:** 100 short clinical cases (e.g. "65-year-old, CrCl 25, penicillin anaphylaxis, hospital-acquired pneumonia") with the expected cited regimen and flags. They run on every change; any difference fails the build.
- The existing test that stops drug names or doses being typed into Ward mode code stays.
- The catalogue test from section 3 (every condition has a card or a "not covered" message).
- A dose-calculation test for every drug with a kidney or weight adjustment.

---

## 13. Order to build

| Phase | What | Rough size |
|---|---|---|
| A | Condition catalogue file and test · sepsis (unknown source) entry · tropical fevers (scrub typhus, leptospirosis, malaria, melioidosis, dengue no-antibiotic) · no-antibiotic cards · ward search words · offline · Report-an-error button | 2–3 weeks |
| B | Kidney clearance calculator and dose changes · patient questions (allergy type, pregnancy, MDR risk, severity) · loophole checks from section 11 · legal opinion first | 3–4 weeks |
| C | Admission timeline (first dose, monitoring, 48-hour review, switch to tablets, stop date, not-improving checklist) · plan card | 3 weeks |
| D | Culture report helper and MDR playbook | 3 weeks |
| E | Remaining catalogue gaps, system by system, each through the reviewer | ongoing |
| F | Hospital edition: antibiogram, formulary, hospital policy, AMS view | after college interest |

### Free and paid
- **Free:** ICMR lookup, no-antibiotic cards, allergy and kidney flags, drug pages.
- **Clinician (paid):** patient builder with worked doses, all extra sources, timeline, culture helper, plan card, offline.
- **Hospital:** section 8.

---

## 14. Decisions for the owner

1. Sources: India first, international shown with a "differs" box. **Agreed.**
2. Allergy rule: follow the current allergy guidance that most patients with a mild, non-severe penicillin reaction can receive a cephalosporin, or keep flagging every beta-lactam. *Open.*
3. Confirm sections 3 to 8 (patient builder, timeline, culture helper, ways in, hospital edition). *Open.*
4. Behind-the-scenes reviewer. **Agreed.**
5. Built for real wards and trust (sections 9 and 10). **Agreed.**
6. Legal opinion before the patient-specific dose calculator is sold. *Open.*

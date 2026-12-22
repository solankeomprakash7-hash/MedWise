# Ward mode: the bedside reference plan

**What Ward mode is (owner, 22 Dec 2026):** an educational reference a doctor opens at the bedside when they have a doubt about an antibiotic. It is **not** a prescribing tool. It does not ask about the patient and does not decide for them. Patient-specific tools (dose calculators for a patient, culture-based de-escalation, plan cards) are for **Clinician Pro, later** (section 9).

The doubts it must answer in seconds:
1. Does this drug cover this organism?
2. What's the dose?
3. Does it reach the site of infection?
4. Kidney or liver adjustment?
5. How do I give it?
6. Common side effects?
7. What is it used for (indications)?
8. Interactions?
9. What do the guidelines recommend for this condition?

---

## 1. Rules

- Every fact cites its source, with a link and a "checked on" date. Nothing is invented.
- India first (ICMR, NCDC, national programmes, Indian societies), international shown alongside with a badge; where they differ, a "Guidelines differ" box shows both (agreed).
- Never a blank screen: if something isn't covered, say so and point to hospital policy.
- Footer on every screen: "For education only. Follow your local antibiogram, hospital policy and treating consultant."
- No patient details anywhere.
- Works offline.

---

## 2. What we already have, and what's missing

Each of the 96 drug pages already has coverage (via the Spectrum Matrix), doses, kidney and liver adjustments, pregnancy, administration, side effects, monitoring, interactions, Indian notes and brands. The 71 organism pages have the drugs of choice. Ward mode has the ICMR AMRTG 2025 regimens.

| Bedside doubt | Have it? | Gap |
|---|---|---|
| Covers this organism? | Yes (matrix, drug and organism pages) | Not on one screen with the rest; "does NOT cover" list is not always prominent |
| Dose | Yes | Several doses come from Sanford, which is licensed: re-source from Indian guidelines, product labels and WHO; show the source on each dose line |
| Reaches the site? | **No** | New: tissue penetration for every drug (section 4) |
| Kidney / liver | Yes | Add dialysis (HD, PD, CRRT) lines where the label or guideline gives them |
| How to give | Partly | Make complete: reconstitution, dilution, infusion time, IV push allowed or not, IM, oral with or without food, stability once made up |
| Side effects | Yes | Split into "common" and "serious, stop the drug" |
| Indications | Partly (dose settings) | New: a clear indications list, each with its source |
| Interactions | Yes | Show the 3 most important on the card, full list behind a tap |
| Guideline regimens | Yes (ICMR) | Add the missing conditions (section 6) |

---

## 3. The bedside card (the core feature)

One screen per drug, readable in 10 seconds on a phone, with nothing to scroll for the essentials (layout example; real cards take every line from the cited data):

```
MEROPENEM · Carbapenem · WHO Watch                  IV only
Covers      ESBL Enterobacterales, Pseudomonas, anaerobes, most Gram-positives
Doesn't     MRSA · E. faecium · atypicals · Stenotrophomonas · CRE (NDM)
Dose        1 g IV 8-hourly · 2 g 8-hourly for meningitis
Reaches     CSF ✓ (with inflamed meninges) · lung ✓ · urine ✓ · bone ~ · abscess ~
Kidney      CrCl 26–50: 12-hourly · 10–25: half dose 12-hourly · <10: half dose daily
Liver       No change
Give        Bolus 5 min, or 30 min, or 3-hour extended infusion
Watch for   C. difficile · seizures (rare) · drops valproate levels
Used for    Serious ESBL infection · HAP/VAP · febrile neutropenia · meningitis
[ Full page ]  [ Interactions ]  [ Sources ]
```

- Top of every card: what it **doesn't** cover, in red, because that is where mistakes happen.
- Each line links to its source.
- Swipe between drugs of the same class; "compare two drugs" shows two cards side by side (paid, as the matrix compare is today).
- The full drug page stays for learning; the bedside card is the quick look.

---

## 4. Does it reach the site? (new)

A penetration table for every drug, by site: **CSF / brain, eye, lung (epithelial lining fluid), pleura, heart valve (endocarditis), bile, urine (bladder), kidney tissue, prostate, bone, joint, abscess, skin and soft tissue, intracellular (atypicals), placenta, breast milk.**

- Each cell: ✓ good, ~ partial or only at high dose / inflamed tissue, ✗ poor, ? no data.
- Classic teaching points called out on the card, for example:
  - Daptomycin is inactivated in the lung: not for pneumonia.
  - Nitrofurantoin and fosfomycin reach the bladder only: not for pyelonephritis or bacteraemia.
  - Tigecycline gives low blood and urine levels.
  - Moxifloxacin gives low urine levels.
  - First-generation cephalosporins don't reach the CSF.
  - Aminoglycosides work poorly in abscesses and acidic pus.
- Two ways in:
  - On each drug's bedside card ("Reaches").
  - **Site first:** "Which drugs reach the CSF?" or "…the prostate?" lists them, sorted by how well they reach it.
- Sources: product labels (FDA and Indian, which describe distribution), the WHO AWaRe book, ICMR and IDSA guideline text, and open-access review articles, cited per cell. The licensed Sanford penetration tables are not copied.

---

## 5. Ways in (all educational, no patient questions)

1. **Drug first:** type a generic or Indian brand name (Monocef, Meronem) and get the bedside card.
2. **Bug first:** "What covers Klebsiella?" lists drugs from the matrix, with the Indian resistance note.
3. **Site first:** "What reaches the CSF?" (section 4).
4. **Condition first:** what the guidelines recommend (ICMR first, then others), with links to each drug's bedside card.
5. **Doubt shortcuts** on the Ward home: "Does it cover…?", "Kidney dose", "How to give", "Reaches the site?", "Interactions".

Search understands ward language and short forms (urosepsis, DFU, LRTI, AGE, pip-taz, mero, vanco).

---

## 6. Conditions: what the guidelines recommend

This part stays a reference: the regimen as the guideline writes it, linked to bedside cards. No patient builder.

**Already in (ICMR AMRTG 2025, 19 chapters):** fever and sepsis, CNS, eye, ENT and dental, lungs, heart, gut and liver, urine, genital and STI, skin, bone and joint, bites, burns, toxins, immunocompromised, hospital-acquired, neonatal.

**Gaps to add, from the next source in the order above:**
- **Fevers:** sepsis with unknown source, scrub typhus, leptospirosis, malaria, melioidosis, brucellosis, dengue (no-antibiotic card).
- **CNS:** cryptococcal meningitis, TB meningitis (pointer), neurocysticercosis, toxoplasmosis, meningococcal contacts.
- **Eye:** fungal keratitis.
- **ENT:** mucormycosis, epiglottitis, mastoiditis, malignant otitis externa, Ludwig's angina.
- **Lungs:** influenza, PJP, aspergillosis, aspiration, TB (pointer).
- **Heart:** pacemaker/ICD infection, rheumatic fever secondary prophylaxis, dental endocarditis prophylaxis.
- **Gut:** cholangitis by severity, SBP treatment and prophylaxis, variceal bleed prophylaxis, *C. difficile*, *H. pylori*, cholera, amoebic liver abscess.
- **Urine:** asymptomatic bacteriuria (no-antibiotic card), urine candida, emphysematous pyelonephritis.
- **Genital:** syphilis by stage, Fournier's gangrene, mastitis.
- **Skin:** drained abscess (often no antibiotic), MRSA skin infection, infected pressure sore.
- **Bone:** open fractures by grade, spondylodiscitis.
- **Bites:** rabies post-exposure, tetanus-prone wounds, snake bite (no routine antibiotic).
- **Immunocompromised:** HIV opportunistic infections and prophylaxis.
- **Dialysis:** PD peritonitis, dialysis catheter infection.
- **Medical prophylaxis** (non-surgical).

**"Usually no antibiotic" cards** (stewardship, and educational): viral URTI, asymptomatic bacteriuria, dengue, mild pancreatitis, candida in urine or sputum, colonised catheter tips, small drained abscess.

**Guard against gaps:** the condition list lives in `data/ward-catalogue.json`; a test fails if any condition has neither a card nor a "not covered" message. Searches that find nothing are counted anonymously and reviewed monthly.

---

## 7. Built for the bedside (agreed)

- Opens fast and works offline; shows the data version.
- One-hand use, big tap targets, night theme.
- Favourites and recent drugs.
- Generic name first, Indian brands second (avoids look-alike brand mistakes).
- Share a drug's bedside card as an image (no patient details).

---

## 8. Trust (agreed)

- Source and "checked on" date on every line; cards older than 12 months get a "due for review" badge.
- **Report an error** button on every card.
- Monthly source checks (existing `npm run amrtg:check`, plus one per new source).
- Behind-the-scenes reviewer (physician or microbiologist) checks new content; not named on the site.
- Tests:
  - Every drug has all nine bedside fields filled, or an explicit "no data".
  - Every penetration cell has a source.
  - The existing test that stops regimens being typed into the code.
  - The catalogue test.
- Legal: as a reference that does not calculate for a patient, Ward mode stays an educational tool; the terms popup stays. A lawyer's opinion is needed only when Clinician Pro adds patient-specific calculations.

---

## 9. Later: Clinician Pro (not now)

Kept here so nothing is lost, but **not** part of Ward mode:
- Patient questions (age, weight, CrCl from creatinine, allergy type, pregnancy, MDR risk) and doses worked out for that patient.
- Culture report → narrowest drug; MDR playbook.
- Admission timeline: 48-hour review, IV-to-oral switch, stop date, not-improving checklist.
- Plan card to share with the consultant.
- Hospital antibiogram and formulary (college edition).
- Needs a legal opinion first (Medical Devices Rules 2017, DPDP Act 2023).

---

## 10. Order to build

| Phase | What | Size |
|---|---|---|
| A | Bedside card for all 96 drugs from existing data · "doesn't cover" line · Ward home with the doubt shortcuts and drug/bug/condition search · Report-an-error | 1–2 weeks |
| B | Penetration table (sites × 96 drugs, sourced) · "site first" search · penetration line on cards | 2–3 weeks |
| C | Complete administration and dialysis lines · indications lists · common vs serious side effects · re-source Sanford doses | 2–3 weeks |
| D | Condition gaps from section 6, system by system, and the no-antibiotic cards | ongoing |

## 11. Decisions for the owner
1. Sources India first, with a "differs" box. **Agreed.**
2. Reviewer behind the scenes. **Agreed.**
3. Bedside and trust features (sections 7 and 8). **Agreed.**
4. Bedside card layout (section 3): fine as drafted? *Open.*
5. Free or paid: suggested free = bedside card for every drug and guideline regimens; paid = site-first search, compare two cards, the full matrix (as today). *Open.*

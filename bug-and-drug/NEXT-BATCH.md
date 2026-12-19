# Next batch (owner's list, do all at once, one push)

1. "DNB General Medicine resident" → "MBBS, DNB Medicine Resident" (keep "Founder of MedWise"). Found in: app/about/page.tsx (line under the name, and the page description), app/page.tsx (home "Written by" line).

2. Research, then build a surgeons' section: antibiotic prophylaxis before and after surgery (pre-op dose, redosing, post-op duration and when to stop), by site and type of operation, for general surgery, obstetrics, gynaecology, orthopaedics, ENT and ophthalmology, with stewardship front and centre. Each row must come from that specialty's own standard guideline, cited. Sources to read (need network access for most; owner may need to upload PDFs):
   - Already have: NCDC–ICMR 2025 surgical prophylaxis chapter (current /reference/surgical-prophylaxis page).
   - General: ASHP/IDSA/SIS/SHEA 2013 surgical prophylaxis guideline; WHO SSI prevention guidelines (2018); NICE NG125 (SSI).
   - Obstetrics/gynaecology: ACOG Practice Bulletin 199 (prophylaxis for gynaecologic procedures) and ACOG guidance on caesarean; FOGSI / Indian guidance if available.
   - Orthopaedics: AAOS guidance and the International Consensus Meeting on periprosthetic joint infection; open fractures (BOA/BAPRAS, EAST).
   - ENT: AAO-HNS clinical practice guidelines (e.g. tonsillectomy: no routine antibiotics).
   - Ophthalmology: ESCRS guidance on intracameral antibiotics for cataract surgery; AAO preferred practice patterns.

3. Research, then build a separate Paediatrics section: antibiotic choice and weight-based doses (mg/kg, maximums, frequency) by condition for children, with neonates separately (dose by gestational/postnatal age). Every dose cited from paediatric guidelines, nothing from memory. Sources to read: NCDC–ICMR 2025 paediatric rows (already uploaded guideline), IAP (Indian Academy of Pediatrics) guidelines, WHO Pocket Book of Hospital Care for Children and the WHO AWaRe antibiotic book (paediatric doses), NNF (National Neonatology Forum India) guidance for neonates, BNF for Children / Harriet Lane as reference checks.

4. Main MedWise home page (public/index.html): next to the "Learn ECG" button in the top bar (and the phone menu), add a matching "Learn antibiotics" button that opens /bug-and-drug. Front and centre, same style.

5. Bug & Drug header: beside "Unlock", add a visible "Sign in" button (phones too), so free users sign in, stay signed in and install the app; once signed in it shows their account instead. Free features keep working signed in without paying.

6. About me lanyard: the MedWise logo on the back of the card is hard to see (navy half of the mark on dark violet). Redo `public/brand/founder-card-back.webp` on a white background with the logo in its original colours, so it reads clearly.

7. Drug interaction checker: pick two or more drugs and see whether they interact (what happens, how serious, what to do). Needs a citable interaction source, nothing from memory: check the drug-label/guideline data we have, and candidates such as the NLM/RxNav or openFDA label "drug interactions" sections (owner to approve the source).

8. Ward mode (components/ward/WardMode.tsx, e.g. enteric fever): stop asking age, weight and creatinine every time. First ask one question, "Kidney problem (renal failure / CKD)? Yes / No". Only on "Yes" show the age, weight and creatinine boxes for the dose adjustment; on "No" go straight to the regimen with standard doses.

9. Drug page layout, in this order of headings: Adult dose · Paediatric dose · Dose adjustment (renal/hepatic) · Pregnancy and lactation · Mechanism of action · Adverse drug reactions · Interactions · Contraindications and warnings · General considerations · Monitoring · Coverage. Coverage grouped practically (Gram-positive cocci, Gram-negative bacilli, anaerobes, atypicals, etc.), with what the drug mainly covers first; do NOT list every organism on the drug page (that lives in the Spectrum Matrix; link to it instead). Fill missing sections only from cited sources (label, NCDC–ICMR, WHO AWaRe, BNF); show "not yet added" rather than invent. Paediatric dose ties in with item 3, interactions with item 7.

10. Source list for the drug database (owner's list, from a drug-reference app's sources page). Use these for items 3, 7 and 9; every fact cited, written in our own words, never copied wholesale:
   - US FDA labels (openFDA / Drugs@FDA): public domain, free API (api.fda.gov). Best for doses, ADRs, interactions, contraindications, pregnancy.
   - NLM: DailyMed labels and RxNav (dailymed.nlm.nih.gov, rxnav.nlm.nih.gov): free.
   - CDSCO (India): approved drugs and Indian label info (cdsco.gov.in).
   - EMA medicines database (EPAR/SmPC): reuse allowed with attribution.
   - National Portal of India drug information; Health Canada Drug Product Database ("Clinical Information Canada").
   - Guidelines to cite, not copy: ACOG (obs/gyn), NICE, CDC (public domain), WHO publications (mostly CC BY-NC-SA; WHO AWaRe book).
   - AIOCD AWACS: Indian brand and market data; a paid commercial database, needs a licence before use.
   This session's network blocks most of these hosts; allow them (or upload PDFs) when we start.

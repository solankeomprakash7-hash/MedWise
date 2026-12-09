# MedWise Bug & Drug

A phone-first learning game on organisms, antibiotics, resistance and stewardship.
**Pick the narrowest drug that works, for the shortest time that works.**

This folder is self-contained. It has its own packages and doesn't touch the rest of the MedWise site.

## Run it on your computer

1. Install Node.js (version 20 or newer) from nodejs.org, if you haven't already.
2. Open a terminal in this `bug-and-drug` folder.
3. The first time only, install the packages:

   ```bash
   npm install
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open http://localhost:5173 in Chrome. To see it at phone size, press F12, click the phone
   icon, and pick a phone about 390 × 844.

## How to see it (what to tap)

The first screen asks "Who are you?". Pick MBBS (2nd–3rd year) or Final year for the **student track**,
or Intern or Resident for the **clinician track**. You can switch any time in Settings.

**Five tabs, the same for everyone:** Learn, Decide, Practice, Library and Hospital.
Everyone opens on Decide, which starts with the body map.

- **Learn:** a course in 5 levels and 43 chapters. 1 Foundations (Gram stain to last-line drugs),
  2 Prescribing basics (do they need one, dose, allergy, talking to patients), 3 Hospital practice
  (sepsis, cultures, day-3 review, duration, surgery, PK/PD, C. diff), 4 Resistant infections
  (MDR lab tests, rapid tests, fungi), 5 Running a programme (the team, the antibiogram, metrics,
  changing behaviour, One Health). Each chapter mixes a five-minute lesson, a real decision guide,
  cases, cards and exam questions. Finish a level to get a shareable certificate (not yet accredited).
- **Practice:** Cases (the missions) and Exam prep (MCQs, drug-of-choice deck, viva questions).
- **Library:** Cards, the Coverage map and Mechanisms (the theatre animations).
- **Dotted words:** tap any underlined term for a one-line meaning.

**For clinicians**

- **Harder cases** (marked Hard): patient factors such as allergy, pregnancy and kidney disease, and
  "don't treat" cases (bacteria in the urine, a contaminant, a colonised tube) where holding is right.
- **Open decisions:** options are shuffled and unlabelled, and "Build my own regimen" lets you pick any drugs.
- **After each case:** "Why not the others", "The evidence" (with the strength of each source) and
  "How the score works".
- **Ward Round** (Hospital tab): six inpatients on day 2 to 6. Switch to oral, narrow, stop or dose by level.
- **My antibiogram** (Hospital tab): type or paste your own hospital's percent-susceptible numbers.
  Under 60% turns a drug red on the map and the cards. It stays on your phone only.
- **MDR depth:** reserve drugs (aztreonam, tigecycline, daptomycin, teicoplanin), a KPC vs NDM animation,
  and vancomycin TDM and colistin notes on the drug cards.

**It starts with the body**

- The app opens on Decide with a human figure. Tap where the infection is (brain, throat and sinus,
  lungs, heart, abdomen and liver, gut, kidney and bladder, skin, blood and fever). The site lights up,
  then a panel shows the usual bugs there and the problems to choose from. Tap a problem for the
  ICMR answer. Site, then bug, then drug. The site data lives in `src/data/sites.json`.

**Sources: ICMR first**

- The Decide answers follow the **ICMR Treatment Guidelines for Antimicrobial Use in Common Syndromes
  (2nd ed., 2019)**. Every answer shows the ICMR table and page number, a one-line "Why this drug",
  and a "Where WHO differs" box when WHO AWaRe 2022 recommends something else.
- Stewardship lessons follow the **ICMR Antimicrobial Stewardship Program Guideline (2018)**.
- Sanford Guide content is copyrighted, so it is not copied into the app.

**Recall (making it stick)**

- Every lesson ends with 2–3 questions answered from memory. Those cards, plus the exam flashcards,
  come back on a spaced schedule in **Today's recall** at the top of Learn.

**Decide tab (both tracks)**

- **By problem:** 25 problems in three groups (clinic, fever and tropical, in hospital), from sore throat to
  malaria, scrub typhus, meningitis, febrile neutropenia and ventilator pneumonia. Answer 1 to 3 yes/no
  questions and get "no antibiotic", "act now", or the drug, dose, length and the date to stop.
- **No antibiotic:** 10 situations where antibiotics are given for nothing, with words for the patient
  in English and Hindi.
- **Tools:** a kidney-function calculator and the day-3 antibiotic review checklist.

**Both tracks**

- **Launch:** a petri dish blooms and the colonies fly onto the map. Tap to skip.
- **Map:** tap any antibiotic at the bottom to fire its wave. Covered bugs glow; resistant ones raise a
  shield and name the mechanism. "Compare" fires two drugs at once. In "Guess first" you tap the bugs you
  think a drug covers, then fire it to be scored.
- **Cards:** tap a card to open it, tilt your phone (or move the mouse) for the holographic sheen,
  and tap it to flip. "Drill" runs ten quick "does it cover it?" pairs, spaced by memory.
- **Missions:** the daily case (under 2 minutes) keeps your colony-flame streak alive. "Take the case"
  runs a full mission: triage, choose drugs, fast-forward 48 hours, read the culture, decide, pick a
  duration, then watch the Stewardship Score roll in. "Share" makes an Instagram-sized image.
  Pull the list down to swap the case of the shift.
- **Hospital:** your prescribing changes resistance in Casualty, Ward and ICU. Red auras grow where
  resistance rises. Every 3 missions a new weekly antibiogram arrives.
- **Theatre:** five short animations of how drugs kill and how bugs fight back. Drag the bar to
  scrub through time. Cards link here through "Watch how".
- **Settings (gear, top right):** light or dark theme, reduced motion, low-power mode, sound and haptics.

## Review Mode (for the clinical lead)

Open Settings and tap the version number 7 times. Review Mode lists every fact in `src/data` that still
has `"reviewed": false` or a `TODO_VERIFY` mark. Once you've checked a fact, change it to
`"reviewed": true` in its file. New content files are picked up automatically.

Still to check by hand: everything added for the two tracks is `"reviewed": false`. The pregnancy
pyelonephritis and NDM case durations and the CRAB ward-round partner drug carry `TODO_VERIFY`.
The MCQ `cbme` codes are left empty for the reviewer to fill in. The bedside guide and its Hindi
scripts need an infectious-disease doctor and a native Hindi speaker to sign them off before real use.

## Where things live

- Colours and fonts: `src/design/tokens.ts` and `src/styles/index.css`
- Every animation number: `src/design/motion.ts`
- All the facts you can edit: `src/data/*.json` (bugs, drugs, cases, daily cases, hospital model, theatre captions,
  glossary, MCQs, revision decks, learning path and levels `path.json`, lessons `lessons.json`, evidence, ward round, bedside guide `syndromes.json`,
  no-antibiotic cards `noabx.json`)
- How the Stewardship Score is worked out: `src/missions/model.ts`

## Put it online with Vercel

1. Push this repository to GitHub (it's already there).
2. Go to vercel.com, sign in with GitHub, and click **Add New → Project**.
3. Pick the MedWise repository and click **Import**.
4. Next to **Root Directory**, click **Edit** and choose `bug-and-drug`.
5. Vercel picks Vite on its own: build command `npm run build`, output folder `dist`. Click **Deploy**.
6. When it finishes, open the link on your phone and use "Add to Home Screen" to install it.

Educational use only, not a prescribing tool. Follow local antibiogram and institutional policy.

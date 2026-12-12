# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Indian medical students (MBBS Phase II–III, NEET PG / NExT aspirants), interns, residents and practising doctors. Most arrive on a phone from Instagram (Reels, carousels, bio link), often between ward work, on 4G and mid-range or budget Android phones. They need to know which antibiotic covers which organism, why, and how to prescribe like a steward, both for exams and at the bedside.

## Product Purpose
MedWise Bug & Drug teaches antibiotics properly: drug–organism coverage, how drugs work and fail, reading cultures and antibiograms, and stewardship. Success: a visitor from Instagram explores the Spectrum Matrix within 10 seconds without signing in, takes free lessons, plays the Daily Challenge, and pays through UPI to unlock everything.

## Positioning
- India first: Indian resistance context (high ESBL and carbapenem resistance), tropical infections (scrub typhus, enteric fever, leptospirosis, melioidosis), ICMR guidance and WHO AWaRe tags on every drug.
- The Spectrum Matrix: 96 antibiotics × 71 organisms = 6,816 coverage cells, every one with a rating, reason, India note and source, all approved by a consultant microbiologist and an infectious-disease specialist.
- Redundancy Detector: pick two or more drugs and overlapping coverage lights up, followed by "What does the second drug add?"
- Written by a practising physician (Dr. Omprakash Solanke, DNB General Medicine resident), with an "Author's note from the ward" in lessons.

## Operating Context
Three sections: Learn (11 modules, 84 lessons with quizzes, 6 learning paths), Practice (6 case simulations, quiz bank, flashcards, Daily Bug Challenge, Gram Stain Lab, Mechanism Theatre, Build-a-Regimen) and Reference (Spectrum Matrix, 96 drug pages, 71 organism pages). Next.js app served at `/bug-and-drug`; private on its own Netlify address until launch on the main MedWise site, which ECG course users already visit.

## Capabilities and Constraints
- Free plan: full matrix and reference pages, 2 lessons per module, 1 case, Daily Challenge, labs. Paid: Founding Member ₹499 for the first 500, then ₹999 a year; one payment = one year, no auto-renewal. Prices live in `content/settings.json`.
- One MedWise account shared with the ECG course (Firebase); Razorpay payments.
- All medical content lives in editable JSON/MDX files, never in code.
- Mobile first: tested at 390 px; first screen under 2 s on 4G; respect "reduce motion".
- Every page carries: "For education only. Follow your local antibiogram, hospital policy and treating consultant."

## Brand Commitments
- Name: MedWise Bug & Drug. Part of the MedWise family (Instagram brand; MedWise ECG course).
- Voice: a calm, precise physician-teacher; India-specific; no hype.
- The previous Bug & Drug look (cream/ink/red/gold, Playfair Display, EB Garamond, DM Mono) is released for replacement at Dr. Solanke's request (11 Dec 2026).

## Evidence on Hand
- Real data: `data/drugs.json`, `data/organisms.json`, `data/coverage.json` (6,816 reviewed cells), lessons in `content/`, cases, quizzes, flashcards.
- Specialist review completed for all coverage cells (reviewer names not yet approved for display).
- No testimonials, user numbers, press or institutional partners yet. Never invent any.

## Product Principles
1. Show the matrix, don't describe it: the real data is the most persuasive thing we have.
2. Stewardship over breadth: narrowest effective drug first, Access before Watch before Reserve.
3. Truth is sourced: every claim traces to ICMR, WHO AWaRe, Harrison's, Sanford or IDSA.
4. Fast and calm on a budget phone beats spectacle that stalls.

## Accessibility & Inclusion
WCAG 2.1 AA; matrix ratings never rely on colour alone (symbols + colour-blind-safe palette); large tap targets; honour prefers-reduced-motion.

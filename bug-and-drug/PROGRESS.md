# MedWise Bug & Drug: progress log

Read this first in any new session. It records what is done, what is next, and every decision.

## Status

| Phase | What | Status |
|---|---|---|
| 1 | Foundation: setup, design system, navigation, landing shell, content structures with samples | Done |
| 2 | Spectrum Matrix v1 (full drug and organism lists, coverage, REVIEW-SHEET.csv) | Done. All 6,816 cells approved by the specialists (11 Dec 2026) |
| 3 | Compare mode, Redundancy Detector, drug and organism pages | Done (checked) |
| 4 | Reel Mode | **Skipped at Dr. Solanke's request** (the header placeholder icon was removed in Phase 7) |
| 5 | Learn engine; write Modules 0, 1, 2 in full | Done (checked) |
| 6 | Remaining modules (3–4, 5–7, 8–10) | Done: all 11 modules, 84 lessons, 84 quizzes written |
| 7 | Practice: cases, quiz bank, flashcards, Daily Challenge, labs | Done: 6 cases, 459-question bank, 396 flashcards, Daily Challenge, Gram Stain Lab, Mechanism Theatre, Build-a-Regimen |
| 8 | Accounts, plans, Razorpay (test), learning paths | Done in code. Goes live once the hosting settings in `SETUP.md` are filled in |
| 9 | Growth: /links, share images, OG images, UTM, admin | Done in code (admin figures appear once Firebase is connected) |
| 10 | Launch checklist | Done in code: policy pages, accessibility, speed, launch settings, hosting config. Remaining steps are Dr. Solanke's, in `SETUP.md` |

## Decisions

1. **Separate app in `bug-and-drug/` inside the MedWise repository.** The repository already holds the live site (Vite + React, Firebase, Netlify, Razorpay; ECG course at /ecg, sepsis tool at /app, the older antibiotics explorer at /antibiotics). Bug & Drug is built alongside it and does not touch it. How it replaces /antibiotics is decided at launch (Phase 10).
2. **Next.js 16 (App Router) + TypeScript + Tailwind CSS 4 + Framer Motion + MDX** (via next-mdx-remote), as suggested in the brief.
3. **Fonts are self-hosted from npm (@fontsource)** rather than loaded from Google at runtime: faster on 4G and works with no outside request.
4. **All content lives in JSON/MDX files and is checked by `npm run validate`** (zod schemas in `lib/schema.ts`, cross-checks in `lib/validate.ts`). The build stops if a file is wrong.
5. **Catalogue numbers (modules, lessons, hours, tools) are calculated** in `lib/stats.ts` from `content/modules/*.json` and `content/tools.json`.
6. **Prices and the free-lesson count live in `content/settings.json`.**
7. **Draft ratings:** `showDraftRatings: true` in settings while building, so the matrix shows unreviewed cells with a small "draft" dot. **Must be set to `false` before launch**; unreviewed cells then show the grey "Not yet reviewed" state as the brief requires.
8. **Matrix legend colours** use the Okabe–Ito colour-blind-safe palette, and every rating also has a symbol (★ ● U + ~ – ?).
9. **Mobile navigation** is a bottom tab bar (thumb-reachable); desktop uses the top bar.
10. **The MedWise logo image (navy/teal)** is used only as the browser icon; the page header uses a typographic wordmark to match the cream/red/gold identity. Open question for Dr. Solanke.
11. **NCDC–ICMR National Treatment Guidelines 2025 (v2.0)** is listed as the main Indian source alongside ICMR 2019, because the existing MedWise antibiotics app already cites it.
12. **NMC CBME competency codes** are kept in `content/competencies.json` with `verified: false` until checked against the current NMC document.
13. Lesson files reference sources as plain text: `<SourceLine ids="harrison-22, ncdc-icmr-2025" />` (next-mdx-remote blocks code expressions in MDX for safety).
14. Auth/payments (Supabase vs. the existing Firebase login) and hosting (Vercel vs. the existing Netlify) are deferred to Phases 8 and 10.

15. **The master sheet is generated from a seed knowledge base** in `scripts/seed/` (`drugs.py`, `organisms.py`, `spectrum.py`, `build_master_sheet.py`; run `npm run seed:matrix`). Each drug's spectrum is written once, in clinical shorthand with its source. Every cell not written explicitly becomes "Not active" with a reason. Re-running never overwrites a cell, drug or organism already marked reviewed.
16. **Intrinsic resistance is enforced** (EUCAST expected resistant phenotypes): rules such as "Enterococci × all cephalosporins" fill in the not-active reason and source automatically, and the seed stops with an error if any drug is rated active against an organism intrinsically resistant to it.
17. **"Not active" means "not a reliable or recommended treatment"**, not only strict in-vitro inactivity. This is stated in REVIEWERS.md.
18. **Scope of the master sheet (96 antibacterials):** every systemic antibacterial in Harrison's, the Sanford Guide and the WHO AWaRe list that is in clinical use, plus Indian-market agents (faropenem, cefoperazone-sulbactam, levonadifloxacin, prulifloxacin, ornidazole, netilmicin, roxithromycin) and the newest β-lactamase-inhibitor combinations. Close relatives share a column through "also known as" (e.g. cloxacillin covers flucloxacillin, nafcillin and oxacillin). **Not included, deliberately:** topical-only agents (mupirocin, bacitracin, neomycin), withdrawn agents (ticarcillin-clavulanate, telithromycin), TB-specific drugs (isoniazid, pyrazinamide, ethambutol, bedaquiline and others: TB module, phase 2 of content), leprosy drugs dapsone and clofazimine, and antifungals.
19. **71 organisms in 9 groups**, including resistance phenotypes as their own rows (MRSA, VRE, penicillin-resistant pneumococcus, ESBL *E. coli* and *K. pneumoniae*, KPC, OXA-48 and NDM CRE, DTR *Pseudomonas*, CRAB) and the Indian tropical organisms (scrub typhus, leptospirosis, melioidosis, enteric fever, rickettsiae).
20. **The full matrix is sent to the browser in a packed form** (`lib/compact.ts`: one letter per cell, each repeated reason stored once). The page is about 66 KB compressed. Tapping a cell redraws only the highlight, not the 6,816-cell grid, so it stays smooth on budget phones.
21. **Review workflow:** `npm run review:export` writes `REVIEW-SHEET.csv` (Excel-friendly, UTF-8 with BOM). Reviewers fill in APPROVE/CHANGE (see `REVIEWERS.md`). `npm run review:import -- <file.csv>` checks the file and reports problems (dry run), and `npm run review:import -- <file.csv> --write` saves it to `data/coverage.json`.

22. **Compare mode** lives inside the matrix: tap Compare, then 2–3 drug names. The picked columns turn gold, the cells both drugs cover pulse red, and a tray at the bottom answers "What does the second drug add?" (`lib/redundancy.ts`). "Covers" counts only Preferred and Active. The tray starts folded on phones so the grid stays visible. Deep links: `/reference?compare=a,b`, `/reference?drug=x`, `/reference?organism=y`.
23. **Redundancy pearls** (`data/redundancy-pearls.json`, 13 pairs, all `reviewed: false`) add the teaching verdict: redundant, complementary, synergy or "it depends". Each pearl was checked against the matrix so the tray never contradicts it (ampicillin-sulbactam + metronidazole was dropped because the matrix does not rate ampicillin-sulbactam as reliable for *B. fragilis*).
24. **Drug pages** (`/reference/drugs/[id]`, 96 pages): class, AWaRe, routes, summary, the spectrum grouped by organism family, usual adult doses (new `doses` field from `scripts/seed/doses.py`, with a source), kidney adjustment, toxicities, interactions, quirks and traps, India notes, an animated mechanism sketch (`components/MechanismDiagram.tsx`), the pearls that involve the drug, same-class drugs and sources.
25. **Organism pages** (`/reference/organisms/[id]`, 71 pages): Gram stain, shape, oxygen, related resistant forms, India resistance, habitat, infections, intrinsic resistance, drugs of choice, then every other drug that covers it.
26. **Stewardship ordering:** drug lists for an organism run Preferred → Active → conditional; within each, **Access → Watch → Reserve, then narrowest first**. (Narrowest alone put polymyxin B at the top for ESBL *Klebsiella*.)
27. **Doses are for learning,** with normal kidney function, and every page says to check the formulary, weight, kidney function and levels. They are part of the specialist review.

28. **Specialist review import (11 Dec 2026):** the returned workbook used "APPROVED" for every row, so the importer now also accepts APPROVED and CHANGED. All 6,816 rows were approved with no changed ratings; about 300 "reason" cells only differed because Excel had garbled characters such as β and ≤, which were ignored. No reviewer names were given, so `reviewed_by` is empty. An audit copy is kept in `data/reviews/2026-12-11-specialist-review.csv`. **Tip for next time:** send the sheet back as .xlsx or "CSV UTF-8" to avoid the garbled characters.
29. **Not yet reviewed (not in the sheet):** drug-level fields: AWaRe groups for the 19 drugs listed below, the adult doses, the 13 redundancy pearls, and all quiz questions (`reviewed: false`). A second, smaller review sheet for these is planned.
30. **Learn engine (Phase 5):** progress is saved on the device (`lib/progress.ts`, localStorage) and will sync to accounts in Phase 8. The quiz (`components/learn/Quiz.tsx`, scoring in `lib/quiz.ts`) gives instant feedback, why the right answer is right and why every other option is wrong, keeps the best score, and offers "Retry the ones I missed". "Mark complete" plus a progress bar on module cards, the module page and a "Continue where you left off" card.
31. **Export for Instagram** (`components/learn/shareImage.ts`) draws the key-takeaways card as a 1080×1350 PNG in the browser (no server needed); on phones it opens the share sheet, elsewhere it downloads.
32. **Lesson building blocks** (plain-string props in MDX): `<Sorter>` (tap-to-sort; items separated by " ; "), `<BedsideChecklist current="N">`, `<GramSteps>`, `<MiniSpectrum drugs="…" orgs="…">` (live from the matrix data), `<Mechanism target="…">`, `<RevealGrid>`/`<RevealCard>`, `<WardNote>`, `<IndiaNote>`, `<SourceLine ids="…">`. Tables in lessons are supported (remark-gfm) and scroll sideways on phones.
33. **The content check now reads inside lessons:** unknown drug, organism, source or mechanism ids, bad Sorter bin numbers, and any written lesson without an interactive element, an Author's note or a quiz stop the build.
34. **`previewAllLessons: true`** in `content/settings.json` opens premium lessons for checking (they show a small "open to you for checking before launch" note). **Must be `false` at launch**, together with `showDraftRatings`.

35. **NMC competency tags dropped (Dr. Solanke, 11 Dec 2026):** new lessons carry no NMC codes, lesson pages no longer show them, and the homepage tile "Mapped to the Indian curriculum" was replaced by "One routine for every decision". The codes already written in Modules 0–2 and `content/competencies.json` are left in the files, unused, in case a college edition needs them later.
36. **Lesson tables vs the mini matrix:** lesson-table styles apply only inside `.table-wrap` (an earlier, wider rule stretched the mini matrix columns to 7rem). The mini matrix fixes each drug column at 2.75rem and shows "Swipe sideways for all N drugs →" on phones when it has more than 4 drugs.

37. **Working style (Dr. Solanke, 11 Dec 2026): "Go ahead, don't ask step by step."** Build continuously through the remaining phases and report at the end, instead of stopping for "go" after each phase.
38. **Quizzes for Modules 5–10 have 5 questions each** (Modules 0–4 have 6–8); all within the 5–8 rule.
39. **Extended infusion evidence:** cited as BLING III (Dulhunty et al., JAMA 2024), not BALANCE (BALANCE was the 7- vs 14-day bacteraemia trial). Fixed in Module 2, Lesson 7 quiz and Module 9, Lesson 1.

40. **Practice routes** use the tool ids: `/practice/case-simulator`, `/quiz-bank`, `/flashcards`, `/daily-challenge`, `/gram-stain-lab`, `/mechanism-theatre`, `/build-a-regimen`. Scores, streaks, missed questions and flashcard boxes are saved on the device (`lib/store.ts`) until accounts arrive in Phase 8.
41. **Case scoring** (`lib/practice.ts`): the five meters are the average of the choices so far; the steward score is half Outcome and half restraint (100 minus the average of the four harm meters). A test checks that, at every step of every case, the ideal choice scores best.
42. **Redundancy Detector in cases:** any multi-drug choice whose drugs overlap on at least one organism (Preferred or Active) opens the detector, listing what each extra drug adds and any matching pearl; the learner keeps the regimen or thinks again. It also fires for justified pairs such as ceftriaxone + azithromycin, where it shows what azithromycin adds (the atypicals).
43. **Flashcards are built from the data files** (`lib/flashcards.ts`): a spectrum card per drug (organisms it is Preferred for), toxicity, dose and mechanism cards per drug, and an intrinsic-resistance card per organism, plus the hand-written cards in `data/flashcards.json`. Editing a drug updates its cards. Intervals: 1, 3, 7, 14 days; 20 new cards per session.
44. **Daily Challenge** draws from the hand-written challenges plus every lesson question, in a fixed shuffled order that changes at midnight India time and does not repeat until the whole pool has been used (about 15 months).
45. **Build-a-Regimen syndromes** live in `data/syndromes.json` (must-cover and consider organisms, an example regimen, note and source). In a urinary syndrome, "Urinary only" counts as cover. A test checks every example regimen covers every must-cover organism; this caught that *Proteus* resists nitrofurantoin (now "consider" in cystitis) and that, with the reviewed ratings, no single drug covers Pseudomonas and Acinetobacter in an Indian ICU (HAP/VAP example is now meropenem + amikacin, Acinetobacter "consider").
46. **Mechanism Theatre** content lives in `data/mechanism-theatre.json` (10 drug classes, each with its attack and 1–4 counter-moves). **Gram Stain Lab** uses every Gram-stainable base organism (no resistance variants, acid-fast, intracellular-only or spirochaete organisms) and teaches over- and under-decolourising artefacts.
47. **New sources:** ATS/IDSA CAP 2019, STOP-IT (NEJM 2015), IDSA SSTI 2014, INTREST (NEJM 2023), IDSA febrile neutropenia 2010/2011.
48. **Premium cases** show a "Premium" badge; access control comes with accounts in Phase 8. The ESBL urosepsis case stays the free one.
49. **One MedWise account:** Bug & Drug reuses the ECG course's Firebase project (`medwise-ecg`) and Razorpay account, so the same Google or email login works for both. The Bug & Drug plan is stored separately at `users/{uid}.bugDrug` ({plan, since, until}), so buying one product never unlocks the other.
50. **Separate payment records:** Bug & Drug orders go in Firestore `bdPayments` and carry the note `product: bug-drug`; the founding counter is `bdStats/founding.sold`. Payment is confirmed twice (the browser's signed reply and Razorpay's webhook); whichever arrives first unlocks, and the second does nothing.
51. **Sign-in session:** the server checks the Firebase token once (verified email, signed in within 5 minutes) and sets a 14-day httpOnly `__session` cookie. Locked pages are decided on the server, so a paid lesson's text is never sent to a free visitor.
52. **Free plan:** full matrix and drug/organism pages; first 2 lessons in every module; the ESBL urosepsis case; quiz bank questions from the free lessons; the Spectrum flashcard deck; 3 Build-a-Regimen syndromes; Daily Challenge, Gram Stain Lab, Mechanism Theatre; progress synced to the account.
53. **Prices** come from `content/settings.json` (₹499 for the first 500 Founding Members, then ₹999/year). One payment buys one year; there is **no auto-renewal** (Indian RBI e-mandate rules make card auto-debit fragile; a reminder is simpler). Paying again extends from the current end date.
54. **Progress sync:** progress stays in the browser and is merged with the account copy at sign-in (the furthest progress wins), then saved to `users/{uid}/bugdrug/state` through the server only.
55. **firestore.rules** (shared with the ECG course) now also protects `bugDrug`, `bugDrugUtm`, `bugDrugJoined`, `users/{uid}/bugdrug/*`, `bdPayments` and `bdStats` from browser writes. It must be published in the Firebase console (SETUP.md step 2d).
56. **Learning paths** live in `content/paths.json`; each path page lists its modules in order with progress, and the NEET PG/NExT path links to the quiz bank and flashcards.

57. **Link previews:** every page, module, lesson, drug and organism has its own 1200×630 preview image, drawn at build time from the content files (`lib/og.tsx`, `lib/ogCards.ts`). Drug cards show the drug's spectrum as a strip of matrix colours. Fonts for them live in `assets/og-fonts/` (open-licence copies of the site fonts). The live address must be set as `NEXT_PUBLIC_SITE_URL` so previews use full links.
58. **Link-in-bio page** at `/links`: matrix, today's challenge, free lessons, offer. Use `/links?utm_source=instagram&utm_medium=bio` as the Instagram bio link; for a Reel's caption link add `&utm_campaign=<reel-name>`.
59. **Anonymous counters** (`/api/track`, stored in `bdDaily/{day}` and `bdStats/lessons`, `bdStats/answers`): one visit per browser session with its source, each "Mark complete", and each quiz, bank and challenge answer (right or wrong). No names, emails or device ids. Unknown lessons or questions are ignored.
60. **Admin page** `/admin`: only emails listed in the hosting setting `ADMIN_EMAILS` can open it; anyone else sees "page not found". Shows sign-ups per day, visits/sign-ups/payments/revenue by source and by Reel (utm_campaign), paid vs free accounts, revenue, Founding places sold, completion of every lesson, College edition enquiries and the 15 most-missed questions. `ADMIN_DEMO=1` shows made-up figures, only on a copy with no database connected.
61. **College edition** enquiries are saved in `bdLeads` (server only) and listed on the admin page.
62. **Business details** for the policy pages (legal name, support email, phone, address, WhatsApp and Instagram links) are read from hosting settings, not stored in the code.
63. **Launch settings are on:** `previewAllLessons` and `showDraftRatings` are false. Owners listed in `ADMIN_EMAILS` see every lesson when signed in, so content can still be checked on the live site.
64. **Policy pages** (Razorpay requires them): `/contact`, `/terms`, `/privacy` (written for the DPDP Act 2023), `/refunds` (7-day full refund, no auto-renewal), `/shipping` (online delivery). Linked from every page's footer and from the pricing card.
65. **Hosting:** Bug & Drug is its own Netlify site (`medwise-bug-and-drug`, Base directory `bug-and-drug`) because it needs a server (sign-in, payments, admin). Its pages live under `/bug-and-drug` (`basePath`, `lib/base.ts`; browser `fetch` calls use `withBase()`), and its bare address redirects there. **For now it is private, at its own netlify.app address only, deployed from the work branch:** Dr. Solanke shared the main MedWise site with ECG users and does not want Bug & Drug on it yet. The main site has no tab or forwarding rule. **At launch:** add the tab (`public/index.html` menu and footer) and two forwarding rules to the root `netlify.toml` (`/bug-and-drug` and `/bug-and-drug/*` → `https://medwise-bug-and-drug.netlify.app/bug-and-drug/:splat`, status 200, force), merge to `main`, and set `NEXT_PUBLIC_SITE_URL` to the main address. This was built and tested once on 11 Dec 2026 (commit 819c92e), then removed.
66. **Checks before launch (11 Dec 2026):** accessibility scan (axe, WCAG 2.1 AA) of 25 pages at 390 px: no issues. Speed on a 390 px phone: first screen in 0.3–0.5 s on 4G, under 1.4 s on slow 4G with a 4× slower processor; about 0.5 MB per page, mostly fonts. robots.txt, sitemap.xml and security headers added.

67. **Redesign, 12 Dec 2026 ("Agar Plate"):** Dr. Solanke asked for a full redesign using Lenis, GSAP, Vanta and React Bits, and chose "fully new look", "landing + chrome + motion" scope, Vanta on every device and the Agar Plate direction. Fonts are now Archivo (display/UI), Source Serif 4 (reading), Martian Mono (codes and figures) and Kalam (marker notes). Colours are a charcoal bench, amber agar, cream lawn and marker blue; the matrix legend colours are unchanged. The home page is a working Kirby-Bauer plate (`components/plate/AgarPlate.tsx`): a Vanta CELLS lawn clipped to the dish; tapping a disc grows a cleared zone sized by its reviewed matrix rating (not CLSI millimetres, and the plate says so); two discs that both cover the lawn ring red (Redundancy Detector). Only organisms that grow on an ordinary plate are offered (no scrub typhus or anaerobes). Header, offer bar, phone tab bar and footer use the bench style; inner pages kept their layouts. Lenis smooth scroll is driven by GSAP's ticker (`components/motion/SmoothScroll.tsx`), and inner scrollers carry `data-lenis-prevent`. Reduced motion turns off Lenis, Vanta, zone growth and the marquee. Content is never hidden waiting for a scroll animation. The design system is recorded in `DESIGN.md`.
68. **React Bits source:** `@reactbits-starter/skill` does not exist in any shadcn registry, so components come from the official `@react-bits` registry (`components.json`): SplitText, CountUp, ScrollVelocity, ScrollReveal and DecryptedText are in `components/reactbits/` (GlareHover was tried and removed).
69. **Design review:** an independent Impeccable finish review asked for 7 fixes. They were all applied: cleared-agar zones, a lab-report "bench report", no hidden-by-default fades, a readable checklist, no hero line texture, no glare, and tighter spacing. The final verdict was "ship". Known leftovers: inner pages still show the older red mono labels above headings (left alone because of the agreed scope), and the lawn could become a photographic image if image generation becomes available.

## Phase 6, batches 2–3 numbers

- Module 5 Syndrome Playbooks 9 lessons · Module 6 Reading the Micro Report 7 · Module 7 Tropical and Indian Infections 6 · Module 8 Stewardship in Practice 7 · Module 9 Dosing Smart 8 · Module 10 Multidrug-Resistant Organisms 6
- 43 lessons, 215 new quiz questions (5 per lesson, all `reviewed: false`)
- All 43 lessons checked on a 390px phone screen: no sideways overflow, no raw markup, no console errors

## Phase 6, batch 1 numbers

- Module 3 (Drug Class Deep Dives): 12 lessons, 142 min · Module 4 (How Bugs Fight Back): 8 lessons, 88 min
- 120 new quiz questions (6 per lesson, all `reviewed: false`, level Core)
- Every lesson statement about coverage was checked against the reviewed matrix before writing

## Phase 5 numbers

- Modules 0, 1 and 2 written in full: **21 lessons**, each with a hook, at least two interactive elements, an Author's note from the ward, an India note where relevant, sources, 4 takeaways and a **6-question quiz** (126 questions, all `reviewed: false`)
- NMC codes used: PH1.42, PH1.43, MI1.1, MI1.2, MI1.6, IM4.1, IM4.3 (still `verified: false`)

## Phase 2 numbers

- 96 drugs × 71 organisms = **6,816 cells, all with a reason and a source; all approved by the specialists on 11 Dec 2026**
- Draft ratings: Preferred 89 · Active 899 · Variable 464 · Combination only 86 · Urinary only 43 · Not active 5,235
- 51 cells carry a note for the reviewer (mostly Indian-market drugs with limited international data: faropenem, prulifloxacin, levonadifloxacin, ornidazole, secnidazole)
- AWaRe group to be confirmed for 19 drugs: cefoxitin, faropenem, aztreonam-avibactam, sulbactam-durlobactam, cefepime-enmetazobactam, tobramycin, streptomycin, netilmicin, nalidixic acid, prulifloxacin, gemifloxacin, levonadifloxacin (not in the WHO list), roxithromycin, minocycline, ornidazole, tinidazole, secnidazole, methenamine, oral fosfomycin

## File map

- `content/settings.json`: prices, offer text, free lessons per module, footer disclaimer, draft switch
- `content/modules/NN-*.json`: 11 live modules + antifungals and TB (`visibility: later`)
- `content/lessons/<module>/<lesson>.mdx`: lesson text. Components: `RevealGrid`, `RevealCard`, `WardNote`, `IndiaNote`, `SourceLine`
- `content/paths.json`, `content/tools.json`, `content/competencies.json`
- `data/drugs.json`, `data/organisms.json`, `data/coverage.json`, `data/sources.json`, `data/drug-classes.json`, `data/organism-groups.json`
- `data/quizzes/*.json`, `data/cases/*.json`, `data/challenges.json`, `data/flashcards.json`
- `scripts/seed/`: the master-sheet knowledge base (Python) · `REVIEW-SHEET.csv`, `REVIEWERS.md`: the review pack
- `app/reference/drugs/`, `app/reference/organisms/`: index and detail pages · `lib/reference.ts`: their data · `lib/redundancy.ts`: the Redundancy Detector · `data/redundancy-pearls.json`: teaching pairs · `scripts/seed/doses.py`: adult doses
- `components/SpectrumMatrix.tsx`: the full matrix · `lib/compact.ts`: packed matrix helpers · `lib/review.ts`: review CSV export/import
- `tests/`: Vitest (`npm test`)

## Sample content in Phase 1 (all `reviewed: false`)

- 8 drugs × 10 organisms = 80 coverage cells, each with a reason and a source
- Module 0, lesson 1 written in full, with a 5-question quiz
- 1 case (ESBL urosepsis, days 0/2/5), 3 daily challenges, 5 flashcards
- Lesson outlines (titles only) for Modules 0–10: drafts for Dr. Solanke to change

## Commands (run inside `bug-and-drug/`)

- `npm install`, then `npm run dev` (http://localhost:3100/bug-and-drug)
- `npm run validate`: check content · `npm test`: tests · `npm run build`: production build
- `npm run seed:matrix`: rebuild drugs/organisms/coverage from `scripts/seed/` · `npm run review:export` / `npm run review:import -- file.csv [--write]`

## Open questions for Dr. Solanke

- Is ₹499 a one-time payment or the first-year price? (Currently shown as "for your first year"; one payment = one year, no auto-renewal.)
- Old `/antibiotics` pages on the main site: keep, or point them to Bug & Drug once it is live?
- Approve or edit the draft lesson outlines.
- Keep the typographic wordmark, or use the navy/teal logo?
- Who are the reviewers (microbiologist, ID specialist)? Their names can appear as "Reviewed by" on the site if they agree (the returned sheet had no names).
- Check the Modules 0–2 "statements to double-check" list (given in chat at the end of Phase 5).
- Should topical agents (mupirocin, fusidic acid cream, silver sulfadiazine) get their own small table later?

70. **Help for new visitors (12 Dec 2026).** Added `/guide` (How to use Bug & Drug: where to start, reading the matrix and its legend, compare mode, the plate, lessons, practice tools, progress, install, FAQ), `/about` (the author's page with the founder photo reused from the ECG course, `public/brand/founder.webp`), a "New here? Start with one of these" strip on the home page under the plate, a one-time welcome note (replaced by the Cocci tour, decision 73), and a help (?) icon in the header. Footer links to both pages.
71. **Installable app (12 Dec 2026).** `app/manifest.ts` (name, icons `public/brand/app-*.png`, shortcuts to the matrix, today's challenge and Learn) plus `public/sw.js`: network-first for pages with an offline copy of pages already opened, cache-first for build files; never touches the API, account or admin. The header's Install button uses the browser's own install prompt where it exists and shows step-by-step help on iPhone (Safari → Share → Add to Home Screen) and elsewhere. Installed launches are tagged `utm_source=app`.
72. **Type, spacing and motion polish (12 Dec 2026),** following the rules of unslop by Damir Sokolovsky (@heydamir), CC BY 4.0. Font sizes now come from one fixed scale with a 12px minimum (11px only inside the dense matrix and plate); the uppercase mono labels stay (user's choice) but are 12px with 0.05em tracking. The repeated red kicker above every page title is gone. One corner style: badges 4px, buttons and inputs 8px, cards 12px. Headlines lose trailing periods, the lesson hook and module promise are no longer italic, and banner copy no longer says "unlocked". Motion (user chose "richer"): pages rise in on navigation (`app/template.tsx`), sections and cards rise in as they scroll into view (`.reveal`, CSS scroll timelines, no JS), card links lift on hover (`.lift`), buttons press at 0.97, stat numbers count up. All of it is off under "reduce motion". The Practice page lost its empty filler block. Drug pages now say "the broadest of all the drugs listed" instead of "broader than 100%".
73. **Cocci and the first-visit tour (12 Dec 2026).** The author's photo no longer greets new visitors (it stays on About and the home page byline). Instead Cocci, a round friendly coccus with a lab badge (`components/help/Cocci.tsx`, inline SVG, gentle bob and blink), walks first-time visitors through six short steps (`components/help/Tour.tsx`): hello, the four tabs, the matrix, the plate, Install, and the ? help icon. Each step dims the page and rings the element (targets carry `data-tour="…"`; missing ones are skipped). Skippable with ×, Esc or "Got it"; seen once per browser (`bd-tour-seen`); "Take the tour with Cocci" on the guide page replays it (`/?tour=1`).
74. **v3 Phase 1 undone, demo mode (14 Dec 2026).** Dr. Solanke asked to go one design step back, so the v3 Phase 1 commit (four tabs with "Look up", search bar, Cocci welcome page, new Home) was reverted with `git revert` (it stays in history as commit 72e0600 and can be brought back). For demos: (a) every lesson, case and practice tool is open to everyone and the Free/Premium badges are hidden (`content/settings.json` → `previewAllLessons: true`); **before launch set it back to false** (run `LAUNCH_CHECK=1 npx vitest run` to confirm); (b) the site no longer says ratings were reviewed by a microbiologist and an ID specialist (badges, footer, home page, matrix, guide, about, terms). The review data itself is unchanged in `data/coverage.json`.
75. **Demo: pricing hidden, clearer matrix symbols (14 Dec 2026).** `content/settings.json` → `showPricing: false` hides the gold offer bar, the home-page offer and comparison, the Pricing link in the footer, guide, account and link-in-bio page, and makes `/pricing` a "not found" page. **Set it back to true before launch** (with `previewAllLessons: false`). Matrix symbols are now everyday marks, drawn larger and bold: ★ first choice, ✓ covers, U urine only, + only with another drug, ? maybe (depends on local resistance), ✕ doesn't cover, … still being checked. Rating names and colours are unchanged.

76. **Guided lessons and Ward mode (14 Dec 2026).**
    - **Guided lesson format**, trialled on the CAP lesson: 7 steps (patient and first decision, one rule, why, see it, write the order, use it on day 3, ward pearls). It has a Ward/Exam/Deep dive depth switch, "Got it / Not sure yet" marks per step, and a "Decide again" recall.
      - Components: `Guided`, `Step`, `Depth`, `OneRule`, `Commit` (answer is 1-based) and `WriteOrder`, registered in `lib/lesson.tsx`.
      - Order exercises live in `data/orders/*.json`.
    - **Ward mode** (`/ward`, the fifth tab) for CAP, urine infection and intra-abdominal infection.
      - The flow: syndrome → severity → patient (Cockcroft–Gault, dialysis, allergy, pregnancy, ESBL/MRSA/Pseudomonas risk) → regimen with kidney-adjusted doses, why, alternative, cultures, duration, a review date, a copy-order button and "Teach me why".
      - Content is in `data/ward/doses.json` and `data/ward/pathways.json`; the logic is in `lib/ward.ts`.
      - Variants are checked in order, so the most specific comes first and the last is the default (the validator enforces this).
      - A test checks that no penicillin is ever offered to a patient with a penicillin allergy.
      - Nothing is stored or sent. Pathways are `reviewed: false` and must be specialist-checked before launch.

77. **NCDC–ICMR 2025 guideline check (14 Dec 2026).** Ward mode rebuilt on the national guideline (11 pathways, 43 situations, 44 doses); lessons, two quizzes, the peritonitis case and two Build-a-Regimen examples aligned to it, keeping trial evidence alongside. Full list in GUIDELINE-CHECK.md. All new regimens are `reviewed: false`.
78. **Peritonitis case kept as is (15 Dec 2026).** Ceftriaxone + metronidazole stays the ideal choice for the stable patient with early surgery; the feedback names the NCDC–ICMR first line.
79. **Remaining guideline chapters added to Ward mode (15 Dec 2026).** 9 new sections (ENT, eye, bone and joint, obstetric, brain, chest, line and fungal, bites and burns, dental): 20 sections, 92 situations, 60 doses. Antivirals and antifungals are allowed in Ward mode without a drug page. New test: no cephalosporin or carbapenem after a severe penicillin allergy (fixed necrotising fasciitis). Newborn sepsis not added: Ward mode is for adults.
80. **Waitlist (16 Dec 2026).** New `/waitlist` page for the launch carousel's "Join the waitlist · link in bio". Once deployed with Firebase it saves to `bdWaitlist` (email, optional name and stage, UTM) and the admin page lists them with a count. Where it cannot save (the claude.ai preview, or before Firebase), it sends people to the Google Form in `content/settings.json → waitlistFormUrl`. Bio link for now: the preview address ending `#waitlist`, which opens the waitlist page. The welcome tour stays off `/waitlist` and `/links`. Privacy page updated.
81. **Homepage search and full drug pages (17 Dec 2026).** A search box in the homepage hero finds any antibiotic by generic name, other name or Indian brand (e.g. "Monocef" → ceftriaxone), and any organism, and opens its page. Every drug page now has: doses by condition (269 lines), kidney and liver adjustment, how to give it, side effects, look out for (monitoring), major interactions, pregnancy and breastfeeding, and brands in India (76 brand names for 51 drugs; the rest say "not marketed" or "check locally" rather than guess). Brands are shown as examples in alphabetical order, never as recommendations. New schema fields: `hepatic_adjustment`, `pregnancy`, `administration`, `monitoring`, `brands`, `brands_note`. Source batches: `scripts/seed/drug-details-1..4.py`, merged by `merge-drug-details.py`. All of it is draft (`reviewed: false`) until checked: `DRUG-DETAILS-REVIEW.xlsx` (1,527 rows, one per line, with Yes/No/Unsure and a comment column; brand rows shaded) is the sheet for the clinical reviewer.
82. **Synergy, intrinsic resistance and coloured dose blocks (17 Dec 2026).** Drug pages gain a "Combinations: synergy and what to avoid" section (101 pairings for 53 drugs, in `scripts/seed/drug-combos.py`, merged into a new `combos` field): green = synergy, blue = used together to cover each other's gaps, red = avoid (antagonism or added harm). Pairings with non-antibiotics stay in Major interactions. A new "Intrinsic resistance: never covers" section is read straight from the reviewed matrix (cells rated not active whose reason says intrinsic), grouped by the reason, so it can never disagree with the matrix. Doses are now colour blocks: the usual dose in a dark block, conditions in blue blocks, kidney and liver adjustment in amber. The review sheet now has 1,628 rows including the pairings.
83. **GSAP motion on drug pages (17 Dec 2026).** `components/DrugMotion.tsx` animates each drug page with GSAP + ScrollTrigger, once per part as it scrolls in: the drug name rises letter by letter (SplitText), badges and buttons follow; section labels wipe in; dose blocks slide and wipe in, then a marker-pen highlight sweeps across the numbers in each dose; combination cards settle from a tilt with their tag popping; intrinsic-resistance organisms are stamped in; the coverage count runs up beside a new breadth bar and the organism chips ripple in. Cards lift on hover (mouse only). Reduced motion gets quick fades and no movement. A tiny head script hides the hero until GSAP takes over, with a 4-second safety net so nothing can stay hidden.
84. **Sticky section bar on drug pages (17 Dec 2026).** The jump links under the drug title became a bar (`components/DrugSectionNav.tsx`) that sticks under the site header while you scroll: Doses, How to give, Side effects, Look out for, Interactions, Synergy, Pregnancy, Brands, Traps, India, Intrinsic resistance, Coverage, Pairings, Sources (only those the drug has). The section you are reading is filled in, and on phones the bar slides sideways to keep it in view. Once the big title scrolls away the drug's name appears (on its own line on phones, at the start of the bar on larger screens) with "back to top". A thin red line shows how far down the page you are. Tapping a chip lands the heading just under the bar. Motion stays on drug pages only, as the user asked.

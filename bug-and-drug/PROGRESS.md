# MedWise Bug & Drug: progress log

Read this first in any new session. It records what is done, what is next, and every decision.

## Status

| Phase | What | Status |
|---|---|---|
| 1 | Foundation: setup, design system, navigation, landing shell, content structures with samples | **Done, awaiting Dr. Solanke's check** |
| 2 | Spectrum Matrix v1 (full drug and organism lists, coverage, REVIEW-SHEET.csv) | Next |
| 3 | Compare mode, Redundancy Detector, drug and organism pages | |
| 4 | Reel Mode | |
| 5 | Learn engine; write Modules 0, 1, 2 in full | |
| 6 | Remaining modules (3–4, 5–7, 8–10) | |
| 7 | Practice: cases, quiz bank, flashcards, Daily Challenge, labs | |
| 8 | Accounts, plans, Razorpay (test), learning paths | |
| 9 | Growth: /links, share images, OG images, UTM, admin | |
| 10 | Launch checklist | |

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

## File map

- `content/settings.json`: prices, offer text, free lessons per module, footer disclaimer, draft switch
- `content/modules/NN-*.json`: 11 live modules + antifungals and TB (`visibility: later`)
- `content/lessons/<module>/<lesson>.mdx`: lesson text. Components: `RevealGrid`, `RevealCard`, `WardNote`, `IndiaNote`, `SourceLine`
- `content/paths.json`, `content/tools.json`, `content/competencies.json`
- `data/drugs.json`, `data/organisms.json`, `data/coverage.json`, `data/sources.json`, `data/drug-classes.json`, `data/organism-groups.json`
- `data/quizzes/*.json`, `data/cases/*.json`, `data/challenges.json`, `data/flashcards.json`
- `tests/`: Vitest (`npm test`)

## Sample content in Phase 1 (all `reviewed: false`)

- 8 drugs × 10 organisms = 80 coverage cells, each with a reason and a source
- Module 0, lesson 1 written in full, with a 5-question quiz
- 1 case (ESBL urosepsis, days 0/2/5), 3 daily challenges, 5 flashcards
- Lesson outlines (titles only) for Modules 0–10: drafts for Dr. Solanke to change

## Commands (run inside `bug-and-drug/`)

- `npm install`, then `npm run dev` (http://localhost:3100)
- `npm run validate`: check content · `npm test`: tests · `npm run build`: production build

## Open questions for Dr. Solanke

- Is ₹499 a one-time payment or the first-year price? (Currently shown as "for your first year".)
- Approve or edit the draft lesson outlines.
- Keep the typographic wordmark, or use the navy/teal logo?

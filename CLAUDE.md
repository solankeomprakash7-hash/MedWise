# MedWise — notes for Claude

The owner is a physician, not a coder. Make technical calls yourself and explain each in one plain sentence. Never ask them to edit code. Give click-by-click steps for anything outside the code.

## Save tokens
- Use the `ponytail` skill (full level) on every coding task: smallest complete change, short replies.
- Replies: lead with the result, a few lines, no recap of earlier work.
- Read only the file parts you need (grep, then `sed -n`). Don't re-read files you just edited.
- Screenshot only what changed, at deviceScaleFactor 1, and look at one or two, not every width.
- Don't ask step-by-step questions; decide and proceed. Ask only for real product or medical choices.
- Current state and every past decision live in `bug-and-drug/PROGRESS.md` (read its last ~40 lines, not all of it).

## Bug & Drug app (`bug-and-drug/`)
- Next.js app, `basePath: '/bug-and-drug'`. Since 18 Dec 2026 it is wired into the main MedWise site (root `netlify.toml` forwards /bug-and-drug, tab in `public/index.html`); it goes live when the branch is merged to main. Otherwise don't touch the main site without the owner's go-ahead.
- Checks: `npx tsc --noEmit`, `npm run validate`, `npx vitest run`, `npm run build`.
- Medical content lives in JSON/MDX under `data/` and `content/`. Never invent facts, testimonials or anecdotes. Don't mention specialist review on the site. No NMC competency codes. No Reel Mode.
- Footer line: "For education only. Follow your local antibiogram, hospital policy and treating consultant."
- Look: dark bench, crystal violet accent (#a796ff / #5b47d6), titles in Bricolage Grotesque, drug pages as a bento tile grid.
- `previewAllLessons` is off (18 Dec 2026): free users get Pick a bug, drug/organism pages and the free lessons; the full matrix grid and compare mode are paid. `showPricing` is on.
- Mobile first; most visitors come from Instagram on phones.

## Privacy and safety
- Never put the owner's email, phone or address in repo files; business details come from env vars (`lib/business.ts`), admin access from `ADMIN_EMAILS`, access codes from `BD_ACCESS_CODES`.
- The repo is public: no secrets, no paid/licensed template code (React Bits components are fine).

## Git
- Work on branch `claude/blissful-fermi-eh5haq` (fetch it first in a new session), push there. No PR unless asked; nothing goes to main.
- Record each decision as a numbered entry in `bug-and-drug/PROGRESS.md`.

## Preview link
- Public preview artifact: slug `380c0c32-3356-4e9c-be4b-4af5ae00edcd` (title "MedWise Bug & Drug: site preview", shared public). It is a static snapshot of the built site; republish only changed files, at most 256 per call.

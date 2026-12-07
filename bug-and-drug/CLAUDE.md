# MASTER PROMPT — MedWise "Bug & Drug" (working title)

> Paste this whole file into Claude Code as your first message, or save it in an empty project folder as `CLAUDE.md` and say: **"Read CLAUDE.md and start Phase 0."**

---

## 0. Who you are building for

I am Dr. Omprakash Solanke, a General Medicine resident (DNB) in Maharashtra, India. I run **MedWise**, a medical-education brand. **I am not a coder.** So:

- Explain every step I need to take in plain language: what to type, where, and what I should see.
- Never leave me with an error you haven't fixed. Run it, test it, fix it, then hand over.
- After each phase, give me (a) a one-paragraph summary, (b) the exact command to run it, (c) what to tap to see the new features. Then **stop and wait for my go-ahead**.

## 1. The product

A mobile-first web app (installable PWA) that teaches **organisms, antibiotics, resistance and antibiotic stewardship**. It should feel like a premium game, not a textbook. **There are no tables, no bullet-list screens and no walls of text anywhere in the app.** Every fact is learned by tapping, choosing, dragging or watching something happen.

The target users are MBBS students, interns and residents in India. Indian clinical context comes first: ICMR Treatment Guidelines for Antimicrobial Use, ICMR-AMRSN resistance patterns, and real casualty presentations (scrub typhus, leptospirosis, enteric fever, melioidosis, urosepsis, CAP, cellulitis, SBP, meningitis).

The whole app teaches one message: **pick the narrowest drug that works, for the shortest time that works.** The player wins by being a good steward.

## 2. Tech stack (fixed, so don't ask me)

- **React 18 + Vite + TypeScript**
- **Tailwind CSS** for layout
- **Framer Motion** for all UI motion, layout transitions, gestures and shared-element transitions
- **GSAP** (with its free plugins) for timeline-driven mechanism animations that the learner scrubs through
- **HTML Canvas** (or PixiJS if canvas performance isn't enough) for particle systems: antibiotic "waves", colony growth, bacterial swarms
- **Zustand** for state, persisted to `localStorage` (game progress, hospital state, spaced-repetition data)
- **vite-plugin-pwa** so it installs on a phone home screen and works offline
- All content lives in **JSON files under `/src/data/`**, never hard-coded in components, so I can edit facts without touching code
- Deploy target: **Vercel** (give me click-by-click steps when we get there)

## 3. Visual identity (MedWise)

> **Update from the owner:** the whole app uses the **MedWise homepage glass theme** instead of the
> editorial look below: soft aurora sky, frosted glass panes, Chivo / Chivo Mono, teal-to-blue "lit"
> buttons, light and dark modes. Tokens live in `src/design/tokens.ts` and `src/styles/index.css`.
> AWaRe colours, the ruler motif and the original characters below still apply.

Editorial "NEJM × The Economist" base, with a game layer on top.

- **Light editorial mode** (reading, cards, summaries): cream background `#F7F3EA`, ink `#141414`, MedWise red `#D32F2F` as the sole brand accent, gold `#B8902F` for rewards and achievements, hairline 1px rules
- **Dark "Lab" mode** (the map, missions, animations): deep ink `#0E0F12` with soft glows, so the motion and light effects pop
- **Fonts:** Playfair Display (headlines), Inter (body), IBM Plex Mono (labels, timers, lab values, eyebrows)
- **Signature motif:** a five-segment ruler bar running pink → deep red. Use it as the progress bar, the resistance meter and the loading indicator.
- **Semantic colours: WHO AWaRe.** Access = green `#2E9E6A`, Watch = amber `#E0A526`, Reserve = deep crimson `#8E1B2C` (kept darker than the brand red so they never get confused). Every antibiotic everywhere carries its AWaRe colour as a ring, chip or glow.
- **Characters:** every organism gets an **original** illustrated character drawn as SVG. They're stylised and recognisable by real morphology: cocci in clusters or chains, rods, curved rods, spirochetes, capsule, flagella. **Do not imitate any existing game, cartoon or brand character.**

## 4. MOTION BIBLE (most important section)

The motion is what makes this app memorable. Hold every screen to these rules.

### 4.1 Principles
1. **Motion explains.** Every animation shows a relationship: what covers what, what breaks what, what grows when. Nothing moves just for decoration.
2. **Physical, not linear.** Use springs for anything the user touches (default `stiffness: 380, damping: 30`; playful `stiffness: 260, damping: 18`). Use custom easing for choreography: enter `cubic-bezier(0.16, 1, 0.3, 1)`, exit `cubic-bezier(0.7, 0, 0.84, 0)`.
3. **Stagger everything that appears as a group** (30–60 ms per item) so screens build like a reveal and never just pop in.
4. **Every tap responds within 100 ms**: scale to 0.96 on press, spring back on release, plus a short haptic (`navigator.vibrate(10)` where supported).
5. **Shared-element transitions.** When a bug or drug card is tapped, it morphs into its detail screen (Framer `layoutId`). Nothing jump-cuts.
6. **60 fps on a mid-range Android phone** is a hard requirement. Animate only `transform` and `opacity`, put particles on canvas, and add an automatic low-power mode that halves particle counts.
7. **Respect `prefers-reduced-motion`**: replace motion with crossfades, and provide a settings toggle.
8. **Optional sound design**, off by default: soft UI ticks, a deep "thrum" when a wave fires, a glassy chime on a correct de-escalation. Use the Web Audio API with tiny synthesised sounds so no audio files are needed.

### 4.2 Signature moments (build these to a very high standard)

**A. App launch: "Petri dish bloom"** (≈1.8 s, skippable on tap)
A dark agar plate fades in. Colonies bloom outward from random points as organic canvas circles with soft edges. They drift and resolve into the coverage map's districts, and the MedWise wordmark writes itself in with a hairline stroke draw.

**B. Coverage Map: "Antibiotic wave"** (the hero interaction)
The player taps an antibiotic from the bottom drawer. The drug icon lifts and glows in its AWaRe colour, and a **shockwave ripple** expands across the map from the drug's position. As the wavefront reaches each organism:
- **Covered bugs** flash their outline, emit a burst of 20–40 particles and settle into a steady glow. The character "wilts" in a small squash animation.
- **Resistant bugs** raise a **translucent hex-shield** (ESBL / AmpC / carbapenemase / MRSA, etc.). The particles deflect off it with a spark, and a small mono label types out the mechanism.
- **Intrinsically not covered** bugs stay dim. The wave passes straight through them as a "ghost" effect.

A **coverage meter** (the five-segment ruler) fills to show the breadth of spectrum. A second tap on another drug enters **Compare mode**: the two coverages overlay in two colours, and the bugs only one drug covers pulse. This is how "pip-taz vs meropenem adds little for most patients" gets learned at a glance.

**C. Bug Cards: collectible feel**
- 3D tilt that follows the finger or gyroscope (max 12°), with a **holographic sheen** gradient sliding across the card.
- Flip with a spring to reveal the back: habitat, key infections, resistance "powers" as animated ability icons, and the drugs that counter them.
- Unlocking a new card: it drops in from above, lands with a squash-and-stretch, and gold particles burst from it.

**D. Casualty Missions: "48-hour fast-forward"**
After the player picks empiric therapy:
- A mono clock spins up and the hours blur past (0 → 48 h in ~2.5 s). Patient vitals tick in real time: temperature curve, MAP, lactate.
- In parallel, the **culture plate** grows colonies on canvas, then a **sensitivity panel** reveals itself disc by disc. Each antibiotic disc gets a zone of inhibition that expands as an animated ring (big ring = sensitive, no ring = resistant).
- The player now chooses: de-escalate / continue / escalate / stop. Their choice triggers an outcome scene, and the **Stewardship Score** counts up with a slot-machine number roll.

**E. Mechanism Theatre (GSAP, scrubbable)**
Each is a 10–15 s timeline with a scrub bar and play/pause, and the learner can drag through it frame by frame. Start with:
1. β-lactam binding to PBP → cell wall collapses → the bacterium lyses (a satisfying pop)
2. β-lactamase approaches → hydrolyses the ring (the ring visibly breaks) → clavulanate/tazobactam arrives as a decoy and gets eaten instead
3. Efflux pump: drug molecules enter and get pumped back out rhythmically
4. Porin loss: the door literally closes in carbapenem-resistant *Pseudomonas*
5. Vancomycin binding D-Ala-D-Ala, then VRE swapping in D-Ala-D-Lac so vancomycin slides off

**F. Evolving Hospital: "Resistance creep"**
An isometric mini-hospital (Casualty, Ward, ICU) drawn in SVG. Each department shows a live resistance aura: the more Watch/Reserve drugs the player has used in missions, the more red the aura spreads (a slow animated noise shader or canvas gradient). Weekly, a **"Hospital Antibiogram"** report animates in, with bars growing and red arrows ticking up for organisms whose resistance rose because of the player's prescribing.

**G. Micro-delights**
- A correct answer gives a confetti burst in AWaRe green plus a tiny character "cheer".
- A wrong answer gives a gentle shake (not punishing) and the correct path highlighted with a glow trail.
- Streaks: a flame made of bacteria colonies that grows each day.
- Pull-to-refresh on the home screen shows a petri dish swirl.

## 5. Modules and build phases

Build in this order. ~~Stop after each phase for my review.~~ **Update from the owner: build all phases straight through without stopping.**

### Phase 0 — Foundation
Project setup, design tokens (colours, fonts, spacing, motion constants in one `motion.ts` file), the PWA shell, bottom tab navigation (Map · Cards · Missions · Hospital · Theatre), launch animation A, and the reduced-motion and low-power systems.

### Phase 1 — Coverage Map (moment B)
- Around 30 organisms in districts: GPC (Staph incl. MRSA, CoNS, Strep pyogenes/pneumoniae/viridans, Enterococcus incl. VRE), Enterobacterales (E. coli, Klebsiella, Enterobacter, Proteus, Salmonella Typhi), non-fermenters (Pseudomonas, Acinetobacter, Burkholderia pseudomallei, Stenotrophomonas), anaerobes (B. fragilis, C. difficile, oral anaerobes), atypicals and others (Mycoplasma, Legionella, Chlamydia, Leptospira, Orientia tsutsugamushi, Rickettsia), plus H. influenzae, N. meningitidis and Listeria.
- Around 25 antibiotics across classes, each tagged with AWaRe, class and mechanism.
- Coverage is stored as a matrix in JSON, with values `covered` / `variable` / `resistant_mechanism:<name>` / `not_covered`.
- Compare mode, plus a "Guess first" mode: the player predicts which bugs will light up before the wave fires.

### Phase 2 — Bug Cards and Drug Cards (moment C)
A collectible card for every organism and drug. Cards unlock through play. Drug cards show the AWaRe ring, class, mechanism (linked to Theatre), key adverse effects shown as icons, and a "Stewardship note" in one line.

### Phase 3 — Casualty Missions (moment D)
- Start with 10 handcrafted cases set in an Indian casualty, written like a real duty: brief history, vitals, one or two key exam findings, initial labs.
- Flow: triage → empiric choice (pick drugs from a tray by dragging them onto the patient) → 48 h fast-forward → culture/sensitivity reveal → de-escalation decision → duration choice → outcome.
- **Stewardship Score:** points for an effective regimen, the narrowest spectrum, the correct duration, de-escalation and IV-to-oral switch. Deductions for unnecessary Reserve drugs, double anaerobic cover, missing an atypical when indicated, and adverse events (C. difficile, AKI). Show the breakdown as animated chips, not as a list.

### Phase 4 — Mechanism Theatre (moment E)
The five timelines listed above, each linked from the relevant drug and bug cards.

### Phase 5 — Evolving Hospital (moment F)
Mission choices feed a simple resistance model per department and organism. Overuse raises prevalence and appropriate use slowly lowers it. Later missions draw organisms from this changed ecology, so the player feels the consequences of their own prescribing.

### Phase 6 — Daily habit loop
- A **daily case** of 2 minutes or less, plus streaks.
- Spaced repetition (SM-2 style) running silently behind cards and "Guess first" challenges, so weak items come back more often.
- A shareable result card (1080×1350, MedWise style) that exports as an image, made for Instagram stories (@medwisee).

## 6. Clinical accuracy rules (non-negotiable)

- Every coverage value, dose, duration and case answer carries a `source` field (e.g., "ICMR Treatment Guidelines 2022", "Sanford", "IDSA 2024") and a `reviewed: false` flag.
- Add a hidden **Review Mode** (unlocked by tapping the version number 7 times) that lists every item with `reviewed: false`, so I can verify each fact myself and flip it to `true`.
- Where coverage depends on local susceptibility, mark it `variable` and teach that explicitly. Never present it as fixed.
- Include doses only for adults with normal renal function, labelled as such, plus a renal-adjustment flag where relevant.
- Put an "Educational use only, not a prescribing tool. Follow local antibiogram and institutional policy." line in the About screen and on the mission results screen.
- If you're unsure of a fact, put `TODO_VERIFY` in the data rather than guessing.

## 7. Banned patterns

- No tables, no bulleted text screens, no paragraphs longer than two lines inside the app
- No static diagrams where an animation would teach better
- No stock illustrations, no emoji as primary icons, and no copied characters from games or cartoons
- No feature that needs a login or backend in these phases; everything runs offline on the device

## 8. Definition of done (every phase)

- Runs with `npm run dev` with no console errors
- Tested at a 390×844 mobile viewport, with animations checked at 60 fps in Chrome DevTools performance
- Reduced-motion mode works
- A short "How to see it" note written for a non-coder

**Start with Phase 0 now.** Before writing code, show me a 5-line plan for Phase 0, then build it.

---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Landing page: /bug-and-drug (app/page.tsx)

Scope: Persuade. Replacement visual world for the whole app (tokens, chrome, motion); working screens keep their layouts. Audience: Indian medical students, interns, residents and doctors, mostly arriving on phones from Instagram. Action: try the Spectrum Matrix free (working lookup in the first viewport), then free lessons, then the Founding Member offer. Proof: the real reviewed matrix data, nothing invented. Constraints: 3D (Vanta) on every device per Dr. Solanke, but static fallback for reduce-motion; first screen readable before WebGL loads; footer disclaimer on every page.

Degraded roll: impeccable.style unreachable, no challengers; user chose IMPECCABLE'S PICK over the assigned direction (The Red Line) and the canon.

## Direction contract

THESIS: The landing page is a Kirby-Bauer susceptibility plate you can operate. It refuses the category default of a hero headline over feature cards: the product's answer (does this drug cover this bug?) is shown as a zone of inhibition growing on a live lawn.

OWN-WORLD: Read like a plate on the bench: matte charcoal reading background, translucent Mueller-Hinton amber agar, cream bacterial lawn (Vanta CELLS clipped to the dish), white paper discs printed with lab codes, Sharpie-blue marker labels in an Indian hand (Kalam), mm-ruler hairlines. Archivo (wide/condensed widths) for display and UI, Martian Mono for codes and figures, Source Serif 4 for long reading. Inner pages sit on lab-report paper with the same ink, marker blue and amber.

STORY: The visitor learns that Bug & Drug answers coverage questions with reasons and India context, believes it because they watch the real reviewed matrix answer on the plate, and opens the matrix or a free lesson.

FIRST VIEWPORT: Charcoal bench. Left (top on phones): marker label, H1 "Which antibiotic clears this bug?", one line of proof, primary action "Open the Spectrum Matrix" and secondary "Start free lessons". Right (below on phones, at least half visible): a large dish with an organism picker on its marker label and a rack of drug discs; tapping a disc drops it and its zone grows to the matrix rating, with the reason underneath.

FORM: Agar Plate (Kirby-Bauer), position 1 on my ordered list; seed:c36f28434f6064d6 (degraded roll, assigned index 3 declined by the user in favour of the pick).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Signature interaction: disc drop → zone grows (GSAP) masking the Vanta lawn; two overlapping active discs pulse red (Redundancy Detector). Motion grammar: slow, diffusive growth (ease out over ~1.2s), Lenis smooth scroll, GSAP ScrollTrigger reveals; nothing bounces.

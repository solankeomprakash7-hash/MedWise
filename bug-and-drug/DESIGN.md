---
name: MedWise Bug & Drug
description: Antibiotics taught on the bench, read off a Kirby-Bauer plate and a lab report.
colors:
  bench: "#121315"
  bench-raised: "#1c1e21"
  bench-rule: "#2e3136"
  bench-ink: "#ece8de"
  bench-muted: "#a9a59b"
  agar: "#e2a23a"
  agar-deep: "#8a5a12"
  lawn: "#efe6cf"
  marker: "#2347c5"
  marker-deep: "#19358f"
  marker-wash: "#e3e8f9"
  marker-light: "#8fa8ff"
  red: "#b0202e"
  red-deep: "#8a1622"
  red-wash: "#f6dfe0"
  gold: "#c48716"
  gold-wash: "#f7e8c6"
  gold-ink: "#664306"
  green: "#26684a"
  cream: "#f3f1ec"
  cream-raised: "#fbfaf7"
  paper: "#e7e3d9"
  ink: "#16181b"
  ink-soft: "#3d424a"
  muted: "#5a6068"
  rule: "#d5d1c7"
  rule-strong: "#a7a296"
  r-preferred: "#0072b2"
  r-active: "#56b4e9"
  r-urinary: "#cc79a7"
  r-combination: "#009e73"
  r-variable: "#e69f00"
  r-none: "#e9e1d1"
  r-unreviewed: "#c4beb3"
typography:
  display:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.55rem, 1.4rem + 4.6vw, 5.1rem)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 82"
  headline:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 1.7rem + 1.6vw, 3rem)"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 88"
  title:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 90"
  body:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  reading:
    fontFamily: "Source Serif 4 Variable, Source Serif 4, Georgia, serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.7
  figure:
    fontFamily: "Martian Mono Variable, Martian Mono, ui-monospace, Menlo, monospace"
    fontSize: "0.7rem"
    fontWeight: 500
    lineHeight: 1.3
    fontFeature: "'tnum'"
  label:
    fontFamily: "Martian Mono Variable, Martian Mono, ui-monospace, Menlo, monospace"
    fontSize: "0.66rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.08em"
    fontVariation: "'wdth' 87.5"
  hand:
    fontFamily: "Kalam, Segoe Print, cursive"
    fontSize: "1.2rem"
    fontWeight: 400
    lineHeight: 1
rounded:
  cell: "2px"
  label: "3px"
  card: "6px"
  disc: "9999px"
spacing:
  gutter: "20px"
  gutter-sm: "32px"
  tap: "44px"
  section: "64px"
  section-sm: "96px"
  container: "72rem"
  container-narrow: "48rem"
components:
  button-primary:
    backgroundColor: "{colors.marker}"
    textColor: "#ffffff"
    typography: "{typography.body}"
    rounded: "{rounded.card}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.marker-deep}"
    textColor: "#ffffff"
  button-primary-lg:
    backgroundColor: "{colors.marker}"
    textColor: "#ffffff"
    rounded: "{rounded.card}"
    padding: "0 28px"
    height: "52px"
  button-bench:
    backgroundColor: "transparent"
    textColor: "{colors.bench-ink}"
    rounded: "{rounded.card}"
    padding: "0 28px"
    height: "52px"
  button-bench-hover:
    backgroundColor: "{colors.bench-raised}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "0 20px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cream}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    height: "44px"
  offer-banner:
    backgroundColor: "{colors.agar}"
    textColor: "{colors.ink}"
    padding: "8px 20px"
  site-header:
    backgroundColor: "{colors.bench}"
    textColor: "{colors.bench-ink}"
    height: "56px"
  tab-bar:
    backgroundColor: "{colors.bench}"
    textColor: "{colors.bench-muted}"
    height: "56px"
  disc-rack-button:
    backgroundColor: "{colors.bench-raised}"
    textColor: "{colors.bench-ink}"
    rounded: "{rounded.card}"
    height: "56px"
  disc-rack-button-active:
    backgroundColor: "{colors.lawn}"
    textColor: "{colors.ink}"
  report-card:
    backgroundColor: "{colors.cream-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px 28px 20px"
  offer-card:
    backgroundColor: "{colors.gold-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "24px"
  badge:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.cell}"
    padding: "0 8px"
    height: "24px"
  matrix-cell:
    rounded: "{rounded.cell}"
    size: "24px"
    typography: "{typography.figure}"
---

# Design System: MedWise Bug & Drug

## Overview

**Creative North Star: "The Plate on the Bench"**

Every surface reads like something a microbiologist handles: a Kirby-Bauer plate read against a dark bench, and a lab report filed beside it. The landing page and all chrome (offer bar, header, phone tab bar, footer) sit on matte charcoal bench; working pages sit on lab-report paper in graphite ink. The same few materials cross both: Mueller-Hinton amber, a cream bacterial lawn, white paper discs printed with lab codes, Sharpie-blue marker in an Indian hand, mm-ruler hairlines and ruled result fields.

Density is that of a report, not a brochure: ruled rows, tabular figures, hairline dividers, one clear action per block. Persuasion comes from the real reviewed data operating in front of the reader, so the signature component is a working instrument (the agar plate) rather than an illustration. Motion is diffusive and slow, the way a zone of inhibition grows: long exponential ease-outs, nothing bounces.

The previous Bug & Drug look (cream/ink/red/gold with Playfair Display, EB Garamond and DM Mono) is retired; its leftovers on inner pages are drift, not reference.

**Key Characteristics:**
- Two grounds, one world: charcoal bench for the landing hero, India band and all chrome; report paper for reading and working pages.
- Marker blue is the only action colour; amber belongs to the plate and the offer; crimson is for warnings and redundancy.
- Archivo at condensed widths for display and UI, Martian Mono only for codes, figures and data headers, Source Serif 4 for long reading, Kalam only as handwritten marker annotation.
- Ruled, tabular structure (lab-report rows, dashed result lines, hairline grids) instead of cards.
- One authored motion moment per view, growing like diffusion; full static fallback for reduced motion.

## Colors

A dark bench and pale report paper share three lab pigments: Sharpie blue, agar amber and blood-agar crimson, plus a colour-blind-safe matrix scale kept apart from the brand.

### Primary
- **Sharpie Marker Blue** (marker): every primary action, link underline on hover, focus ring, caret, the checklist's measuring rule, and all Kalam handwriting. Deepens to **Marker Ink** (marker-deep) on hover; **Marker Wash** (marker-wash) tints selected states on paper; **Marker Light** (marker-light) is the blue that stays legible on bench.

### Secondary
- **Mueller-Hinton Amber** (agar): the plate's agar, the offer bar, active-nav underline and active tab, the wordmark's disc ring, text selection. **Agar Deep** (agar-deep) is its shadowed edge.
- **Founding Gold** (gold, gold-wash, gold-ink): the paid offer on paper only: the offer card's border and wash, the paid column of the plan table, gold badges.

### Tertiary
- **Blood-Agar Crimson** (red): warnings, the Redundancy Detector's pulsing overlap ring and its callout, red badges. **Crimson Deep** and **Crimson Wash** carry pressed and tinted states.
- **Lab Green** (green): "included" ticks and Foundation-level badges.

### Neutral
- **Bench Charcoal** (bench): the reading background for the hero, India band, header, tab bar and footer; also the theme colour. **Bench Raised** for controls on bench; **Bench Rule** for hairlines on bench.
- **Bench Ink** (bench-ink) and **Bench Muted** (bench-muted): primary and secondary text on bench.
- **Cream Lawn** (lawn): the bacterial lawn, active disc in the rack, marker label on the plate, India marquee text.
- **Report Paper** (cream) is the page; **Fresh Sheet** (cream-raised) lifts reports and tables; **Manila** (paper, used at 60%) bands alternate sections.
- **Graphite Ink** (ink), **Soft Ink** (ink-soft), **Pencil** (muted): text tiers on paper. **Rule** and **Strong Rule** draw hairlines and dashed result lines.

### Matrix scale
The Spectrum Matrix ratings (r-preferred, r-active, r-urinary, r-combination, r-variable, r-none, r-unreviewed) are Okabe-Ito based and colour-blind safe. Each always travels with its symbol (★ ● U + ~ – ?), and unreviewed cells add fine diagonal hatching. These colours never appear outside matrix data, legends and the plate's readings.

### Named Rules
**The One Marker Rule.** Marker blue means "you can act here". If it isn't a button, link, focus ring or handwritten note, it isn't blue.

**The Amber Is the Plate Rule.** Amber belongs to the agar and the offer. It is never a text colour on paper and never a second action colour.

**The Symbol Travels Rule.** A matrix rating is never shown by colour alone; swatch, cell and plate reading all carry the symbol or label.

## Typography

**Display Font:** Archivo Variable, width axis (with Archivo, system-ui)
**Body Font:** Archivo Variable (UI and short copy); Source Serif 4 Variable for lessons (with Georgia)
**Label/Mono Font:** Martian Mono Variable, width axis (with ui-monospace, Menlo)
**Hand:** Kalam 400 (with Segoe Print, cursive)

**Character:** A condensed grotesque with a lab-instrument bluntness, a precise mono for anything you'd read off a reagent or a report, a warm serif for reading at length, and a ballpoint hand that annotates like a resident labelling a plate.

### Hierarchy
- **Display** (700, 2.55rem phone / 4.2rem tablet / 5.1rem desktop, 0.98, width 82%, -0.03em): the landing H1 only, revealed word by word under a mask on load.
- **Headline** (700, 2.1rem to 3rem, 1.04, width 88%, -0.02em, balanced): section headings on the landing; inner-page h2 at 1.875–2.25rem.
- **Title** (600–700, 1.35–1.875rem, width 88–90%): h3 blocks and checklist questions.
- **Body** (400, 1.0625rem, 1.55): UI copy; lead paragraphs at 1.125–1.25rem in soft ink or bench muted, max-width about 28–36rem.
- **Reading** (Source Serif 4, 1.125rem, 1.7): lesson prose; headings inside it switch back to Archivo.
- **Figure** (Martian Mono 500, 0.68–0.72rem, tabular): disc codes, report figures, step numbers, specimen lines, the copyright line. Large numerals (prices, report results) use the same face at 1.125–3rem.
- **Label** (Martian Mono 500, 0.66rem, 0.08em, uppercase, width 87.5%): matrix headers, table headers in lesson tables, badges and legend names. Data labelling only.
- **Hand** (Kalam 400, 1.15–1.35rem, line-height 1, rotated -2° to -3°, marker blue): short annotations beside data or an action ("all checked", "one case is free", "first 500 only"), and the organism picker on the plate.

### Named Rules
**The Width Not Weight Rule.** Display hierarchy is set by the width axis (82% hero, 88% headings, 90–92% UI) and size, with weight held at 600–700. Don't reach for 800–900.

**The Mono Means Data Rule.** Martian Mono is for codes, figures, measurements and matrix headers. It never labels a section.

**The Marker Annotates Rule.** Kalam is a margin note: one short phrase beside the thing it annotates, in marker blue, slightly rotated. Never a heading, never a paragraph, never a button label.

## Layout

A single 72rem container (48rem narrow for forms and single-column reading) with 20px gutters on phones and 32px from 640px. Landing sections breathe at 64px vertical padding on phones and 96px from 640px; bands alternate report paper, manila at 60% (with a top/bottom hairline) and bench.

Composition is asymmetric two-column from 1024px, ratios between 0.8:1.2 and 0.95:1.05, with the text column often sticky at 7rem from the top while its partner scrolls (the hero beside the plate, the checklist heading beside its list). Below 1024px everything stacks, text first, and the hero is tuned so the plate is at least half visible in a 390px first viewport.

Phones get a fixed bottom tab bar (four 56px targets, safe-area padded) and the footer adds 96px bottom padding to clear it; from 768px the tab bar is replaced by header navigation. Tap targets are 44px minimum, 52px for large buttons and 56px for rack discs and tabs.

## Elevation & Depth

Flat by default. Depth comes from the ground change (bench vs paper), hairline rules and tonal layering (cream under cream-raised, bench under bench-raised). Real shadows are reserved for physical objects on the bench: the Petri dish, the paper discs, the marker label, and the primary button's soft marker-tinted underglow. Every shadow has an offset and a blur.

### Shadow Vocabulary
- **Dish** (`0 30px 60px -20px rgb(0 0 0 / 0.7), inset 0 1px 0 rgb(255 255 255 / 0.12)`): the Petri dish lifting off the bench.
- **Agar well** (`inset 0 0 0 1px rgb(0 0 0 / 0.35), inset 0 6px 18px rgb(0 0 0 / 0.35)`): the agar sitting inside the dish.
- **Paper disc** (`0 1px 2px rgb(0 0 0 / 0.35)`): an antibiotic disc on agar.
- **Marker label** (`0 1px 0 rgb(0 0 0 / 0.25)`): the lawn label stuck on the lid.
- **Primary button** (`0 1px 0 rgb(255 255 255 / 0.18) inset, 0 6px 16px -8px rgb(35 71 197 / 0.8)`): the one action that should feel pressable.
- **Report sheet** (`0 1px 0 rgb(0 0 0 / 0.04)`): a sheet resting on paper, paired with its strong-rule border.

### Named Rules
**The Objects Cast Shadows Rule.** Only things that would physically sit on a bench (dish, disc, label) and the primary button cast shadows. Panels, cards and sections never do.

## Shapes

Small, practical corners: 6px on buttons, reports, tables, the offer card and the rack; 2px on matrix cells, swatches and badges; 3px on the plate's marker label. Circles are reserved for real round objects: the dish, the agar, discs, the wordmark mark, checklist dots. Structure is drawn with lines: 2px ink header rules, 1px ink rules, dashed strong-rule result lines, hairline grids (gap-px over a rule-coloured ground), and the dish's 72-tick mm ruler.

## Components

### Buttons
Blunt and pressable, set in Archivo semibold at 92% width.
- **Shape:** gently squared (6px).
- **Primary:** marker blue with white text, 44px tall with 20px sides (52px and 28px at large), carrying the marker underglow. Hover deepens to marker ink; press nudges down 1px.
- **Bench:** on charcoal, a bench-rule outline with bench-ink text; hover brightens the outline and fills bench-raised.
- **Secondary:** graphite outline on paper; hover inverts to ink with cream text.
- **Ghost:** underlined text link with a strong-rule underline that turns marker blue on hover.
- **Gold:** offer contexts only; gold-wash fill, gold border, gold-ink text, filling gold on hover.

### Chips / Badges
- **Style:** Martian Mono label caps at 0.65rem, 24px tall, 2px corners, 1px border in tone (ink, crimson filled, gold wash, green, muted).
- **Use:** level and status tags on cards and lists, not section labels.

### Cards / Containers
- **Lab report:** fresh-sheet ground, strong-rule border, 6px corners, a 2px ink header rule with a mono specimen line, a 1px ink column-header rule, dashed strong-rule result rows, a sign-off line with a handwritten note.
- **Offer card:** gold border, gold wash at 70%, 24px padding, mono price numerals.
- **Plan table:** ink border, ink header row with the paid column in amber, paid cells on gold wash at 40%.
- **Link panels:** hairline grid (1px rule gaps between cream cells, ink rules top and bottom), cells lift to cream-raised on hover. No card shadows.

### Inputs / Fields
- **Style:** the plate's organism picker is a native select styled as Kalam marker on a cream-lawn label with a drawn chevron. Elsewhere fields follow the base: marker caret, 2px marker focus outline at 2px offset.
- **Focus:** global 2px marker outline with 2px offset.

### Navigation
- **Offer bar:** full-width amber strip, ink text at 0.8–0.85rem, underlined "View offer" link; a short text variant on phones.
- **Header:** sticky, 56px, bench ground with a bench-rule bottom hairline; wordmark (amber disc with lawn centre, "MedWise" in condensed Archivo, "Bug & Drug" in amber mono); links in bench muted, active link bench ink with a 2px amber underline sitting on the hairline; account icon at 44px.
- **Phone tab bar:** fixed bottom, bench ground, four icon-over-label tabs (Lucide, 1.6 stroke, 2 when active), active in amber.
- **Footer:** bench ground; the education disclaimer set large as the footer's headline, two link columns (main in bench ink, legal in bench muted, both turning amber or ink on hover), mono copyright under a bench-rule hairline.

### Agar Plate (signature)
A working Kirby-Bauer plate. A charcoal dish with a 72-tick mm ruler round its rim holds translucent amber agar under a cream lawn (a live Vanta CELLS texture clipped to the dish, started only while on screen; a drawn dotted lawn underneath for no-WebGL and reduced motion). Up to three white paper discs printed with lab codes sit in fixed slots. Tapping a disc in the rack drops it in (0.42s, power3 out) and its zone of inhibition grows as a mask hole in the lawn to the matrix rating's radius (1.5s, expo out, 0.28s delay); variable results get a hazy edge and a dashed ring. When two placed discs both cover the lawn, their rings turn crimson and pulse, and a crimson callout asks what the second drug adds, linking to compare mode. Beneath, each reading shows code, drug, rating symbol and label, the matrix reason and a ruled zone gauge. The plate states that zone size shows the rating, not CLSI millimetres.

### Bedside Checklist (signature)
An ordered list of numbered questions (the numbers carry the routine's order) on a vertical rule. From 1024px the heading pins while a 3px marker-blue rule fills with scroll and each step's dot fills marker blue as it passes mid-screen. Text is always fully visible; phones get a plain list.

### Spectrum Matrix cells
24px squares with 2px corners, rating colour plus centred mono symbol; hover outlines in ink; overlapping cover in compare mode pulses a crimson ring. Unreviewed cells are hatched grey.

### Motion
Lenis smooth scroll on the GSAP ticker (1.05s, quartic out) for pointer devices, native on touch and off for reduced motion. Eases: calm `cubic-bezier(0.22, 1, 0.36, 1)` and diffuse `cubic-bezier(0.16, 1, 0.3, 1)`. One authored moment per view (the plate on the landing; the checklist's measuring rule as the scroll beat); count-ups on report figures run once on view. Under reduced motion all transitions collapse and the plate shows its final state.

## Do's and Don'ts

### Do:
- **Do** put the landing hero, India band and all chrome on bench (#121315) and working pages on report paper (#f3f1ec).
- **Do** use marker blue for every action and focus ring, and nothing else that isn't an action or a handwritten note.
- **Do** set display type in Archivo by width (82% hero, 88% headings) at 700, tracking no tighter than -0.03em.
- **Do** lay data out as a lab report: ruled header, column rules, dashed result rows, mono tabular figures.
- **Do** annotate with one short Kalam phrase in marker blue, rotated -2° to -3°, beside the thing it describes.
- **Do** carry every matrix rating's symbol with its colour, and hatch unreviewed cells.
- **Do** grow things diffusively (expo or quartic ease-out, 0.9–1.5s) and give every animated element a finished static state for reduced motion.
- **Do** keep tap targets at 44px or more (56px for tabs and rack discs) and clear the phone tab bar at the page foot.

### Don't:
- **Don't** put a label, kicker or eyebrow above a heading, in mono, red or otherwise. The heading speaks for itself.
- **Don't** use amber as text on paper or as a second action colour.
- **Don't** use matrix-scale colours for anything but rating data.
- **Don't** give panels or cards shadows; only bench objects and the primary button cast one.
- **Don't** use Martian Mono for prose or section labels, or Kalam for headings, paragraphs or buttons.
- **Don't** bring back the retired look: Playfair Display, EB Garamond, DM Mono, or the red-segment ruler divider.

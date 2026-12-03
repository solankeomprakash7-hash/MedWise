# MedWise reel brand kit

Tokens come from `DESIGN.md`. If they change there, they change here.

## Colour

| Use | Token | Hex |
| --- | --- | --- |
| Background base (darken toward edges with a radial vignette to `#0d0f2a`) | ward-navy | `#1a1c49` |
| Raised cards (monitor, pills) | ward-navy-raised | `#262a55` |
| Normal / ready state, normal glow | monitor-teal | `#18ab97` |
| Late / warning state, lab tag border | chart-gold | `#e2a946` |
| Danger, abnormal strip, R-on-T | wrong-red | `#c03d2b` (glow at 40 % alpha) |
| Recovered / correct | correct-green | `#1d7f55` |
| Real-ECG paper reveal | ecg-paper | `#fff6f2` |
| Body text on dark | white / `#c7cbdb` for secondary | |
| Cardiac-arrest flood only | electric blue | `#2f5bff` at 85 % |

## Type

- Headlines and labels: **Chivo** 600-700 (add `@font-face` from `assets/fonts/`, see hyperframes `references/format.md`). Hook 76-88 px, takeaway 72 px, labels 44-52 px.
- Numbers, lead names, lab tags, monitor text, handle: **Chivo Mono** 500.
- Sentence case. Units always: "K⁺ 2.9 mmol/L", "QTc 540 ms".

## Layout (1080×1920)

- Safe zone: keep text out of the top 220 px, bottom 400 px and right 140 px (platform UI).
- Top third: hook / title / legend chip. Middle: heart or zoom subject. Lower middle (y ≈ 1050-1400): ECG strip anchor. Question or takeaway line just above the bottom safe edge.
- Handle `@medwise` (confirm the real handle with the user) in Chivo Mono 28 px, 50 % white, bottom centre above the safe edge, every frame.

## Components (build once in `compositions/components/`, reuse)

- **Monitor card**: rounded 24 px navy-raised card, lead label "II" top left, "HR" + big mono number top right (count up/down with the rhythm), ECG trace drawn left to right with a glowing dot at the write head, pleth/pulse trace below in teal (flat when pulseless).
- **State legend chip**: pill at top with dots: ● ready (teal) ● late (gold) ● firing (red). Only the states in use.
- **Lab tag sticker**: small white card, gold border, mono "K⁺ 2.9" with a tiny unit; animates in with a slap (scale 1.3 → 1, 120 ms) and counts when treated.
- **Label pill**: navy-raised pill, white Chivo 600, optional coloured text for the state it names. Pops in with 8 px rise + fade, 180 ms.
- **Strip band**: translucent coloured band over a segment of the ECG strip (QT, PR, "danger window"), with a label above.
- **Compare strip**: two strips stacked, "most people" / "this patient", same scale, the difference bracketed with a number ("+6 ms" vs "+60 ms").
- **Code flood**: full-frame blue wash, banner "CODE BLUE" in mono, alarm SFX, "CHARGING" bar, white flash on shock.
- **Teaching-model tag**: tiny mono "teaching model" under any lab-generated ECG. **Dataset credit** under real ECGs.
- **CTA card**: "Save it." (bookmark icon) / "Send it to someone learning ECG." (send icon) / MedWise logo-word / "Practise this ECG free → MedWise ECG lab".

## Motion

- Ease: `power3.out` for entries, `power2.inOut` for camera pushes (0.8-1.4 s), springy `back.out(1.6)` only for the lab tag and pills.
- Camera pushes scale the whole scene group; never jump-cut between zoom levels.
- Background glow cross-fades colour over 0.6 s when the state changes.

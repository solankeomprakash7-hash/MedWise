# The MedWise "Why?" reel format

Seven acts. Each act is a HyperFrames sub-composition (`compositions/01-hook.html` …). Timings are for the 60 s default; the long cut multiplies roughly by 2.5.

| # | Act | 60 s cut | Must contain |
| --- | --- | --- | --- |
| 1 | Hook | 0-6 s | Two-line case card (trigger + ordinary reason), monitor card going wrong, the question. Something alarming must happen by 2 s. |
| 2 | Zoom in | 6-12 s | One continuous push from monitor/heart to the level where the mechanism lives (heart, conduction system, cell or channel). Introduce the metaphor and the state legend. |
| 3 | Normal | 12-20 s | How it should work, with the ECG strip under the heart and a playhead band synced to the heart state. |
| 4 | Hidden factor | 20-30 s | The lab-tag sticker or history detail (K⁺ 2.9, age 78, on dialysis, "on day 3 of azithromycin"). Split-screen normal vs abnormal if the mechanism allows. |
| 5 | Breakdown | 30-42 s | Trigger hits, the abnormal state spreads, the ECG changes into the named pattern; name the pattern on screen. |
| 6 | Fix + payoff | 42-54 s | What the team does (from the guideline), rhythm recovers; then the two-strip comparison "most people vs this patient" and the one-sentence takeaway with a short source line. |
| 7 | CTA | 54-60 s | "Save it. Send it to someone who…" + MedWise logo + "Practise this ECG free: MedWise ECG lab" + module name. |

## Rules

- **Continuous camera.** Prefer push/pull zooms and morphs between acts over cuts. A cut is fine only on the code-blue flash.
- **One metaphor per video.** Pick one and keep it from act 2 to act 6. MedWise options (do not use the reference's lock):
  - *Battery*: cells "charged / recharging / flat" (repolarisation, refractory period, QT).
  - *Traffic*: conduction as cars on roads, the AV node as a toll gate (blocks, WPW bypass road, re-entry roundabout).
  - *Doors and crowd*: ions as a crowd moving through doors (channelopathies, K⁺/Ca²⁺/Na⁺ effects).
  - *Relay race*: impulse passed hand to hand (bundle branch blocks, pacing).
- **One anchor.** Lead II strip in a fixed lower-middle position from act 3 to act 6.
- **Colour means state, consistently**: teal = normal/ready, gold = late/warning, red = danger/abnormal, navy = resting, electric blue flood only for cardiac arrest.
- **Text economy.** Hook ≤ 12 words total. Labels ≤ 4 words. Takeaway ≤ 10 words. Never a paragraph.
- **Reveal cadence.** Log every on-screen change in `beats.md` with its time; no gap longer than 3 s.
- **Loop ending.** The last frame should cut back cleanly to the first (same monitor card position), so replays look seamless.

## Hook formulas that fit this format

- "<Common drug>. For <common problem>." → monitor fails → "Why her?"
- "Normal ECG yesterday." → today's ECG → "What changed?"
- "The machine said 'normal'." → real ECG → "It wasn't."
- "<Vital signs all normal>." → ECG → "Look again."
- "Same dose. Two patients." → one is fine, one arrests → "Why him?"

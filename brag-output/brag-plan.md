# /brag plan: MedWise ECG

- **Format:** vertical 1080×1920, 30 fps, **60 s** (asked for explicitly; overrides the 15–25 s default).
- **Tone:** `polished` with app-store feature cards: calm, exact, clinical voice (PRODUCT.md: "plain, clinical and exact … without hype").
- **What it is:** a phone-first ECG course that takes medical students, interns and residents from the first P wave to reading emergency ECGs.
- **For whom:** medical students, interns and residents (mainly India), studying in short sessions between duties and before exams.
- **What sets it apart:** an animated heart model that draws its own ECG; 242 real, reviewed 12-lead ECGs graded step by step; a 30-second emergency mode.
- **Most impressive claim (from the app's own copy):** "Watch the heart write its own ECG."
- **Visual hook:** a real anterior STEMI 12-lead (PTB-XL, CC BY 4.0) and a 30-second countdown: "Can you read it?"
- **Real UI shown:** home with its own opening animation, placement test answering, learning path, live ECG lab, real-ECG drill (typing the rate, choosing rhythm), emergency mode countdown. Recorded from the running app (`npm run dev`) as a guest; no personal data appears.
- **Share caption:** see `share-copy.txt`.
- **Identity:** ward-navy background (#1a1c49 → #0d0f2a), monitor-teal #18ab97, chart-gold #e2a946, white; Chivo / Chivo Mono (DESIGN.md). App UI stays light inside a dark phone.
- **Music:** "Happy Beats / Business Moves Vol. 10" by Sascha Ende (ende.app, CC BY 4.0), bundled with /brag. Exactly 60.0 s, 110 BPM: bars at 0.267 + 2.1825·n s. Every cut lands on a bar line. Credit in the share copy.
- **SFX:** Kenney (CC0), soft impacts on cuts, a tick on each countdown second, one bong on the logo.

## Storyboard (cuts on bars)

| # | Time (s) | Scene | On screen |
|---|---|---|---|
| 1 | 0.00–4.63 | Hook | "You have 30 seconds." · real 12-lead pushes in · mono countdown 0:30→0:26 · "Can you read it?" · small dataset credit |
| 2 | 4.63–9.00 | Reveal | Phone rises with the app's own splash (logo halves join) into Home · "Meet MedWise ECG." / "From the first P wave to the bedside." |
| 3 | 9.00–15.55 | Placement | Placement test, an answer tapped and graded · "Find your level." / "12 questions · about 10 minutes" |
| 4 | 15.55–22.09 | Learn | Learning path scrolls · "Four levels. 24 short units." / "10–15 minutes each" |
| 5 | 22.09–30.82 | Lab | Live heart model + monitor (anterior STEMI) · "Watch the heart write its own ECG." / "12 lab modules · live heart model" |
| 6 | 30.82–37.37 | Drill | Real 12-lead; rate typed, rhythm chosen · "Read real 12-leads." / "242 reviewed ECGs · graded step by step" |
| 7 | 37.37–43.92 | Emergency | Start tapped, countdown running · "30 seconds per ECG." / "Emergency mode" |
| 8 | 43.92–50.47 | Why it works | Four checks, one per beat, from the app's home page: Answer keys reviewed by a doctor · Works on your phone, even offline · No account needed to start · Student plan from ₹199 a month |
| 9 | 50.47–60.00 | Outro | Logo card · "MedWise ECG" · "Read ECGs calmly and confidently." · "Start free · link in bio" · @medwisee; music ends |

Durations sum to 60.0 s.

# /brag plan: MedWise ECG, 60 s vertical (v4: "watch the heart write the ECG", zoomed, no prices)

- **Audience:** medical students, interns, residents and doctors.
- **Job of the video:** make them want to try it. No prices and no payment ask: the CTA is to open the app and try the lab.
- **Hook to the product:** Show the one thing textbooks can't: the heart and the ECG forming at the same moment, so normal makes sense, and then abnormal explains itself.
- **Authenticity rules:** all footage is the real ECG Lab, recorded live on an iPad-portrait viewport (820×1180); captions are timed to the lab's own phase log; numbers and prices come from the app's data files.
- **Format:** 1080×1920, 30 fps, 60 s, music bed (Sascha Ende, ende.app, CC BY 4.0, 110 BPM; cuts on bar lines t = 0.267 + 2.1825·n).

## Storyboard

| Time (s) | Scene | On screen | Source |
| --- | --- | --- | --- |
| 0–4.6 | Hook (the pain) | "Memorised the ECG?" / "Still freeze at a real one?" over a dimming real 12-lead | `ptbxl-11944` |
| 4.6–9.3 | Tablet arrives, then zooms in | "Nobody showed you where the waves come from." Lab scrolls to the wave studio; at 8.75 s the tablet dissolves into two magnified, synced panels: heart (front view + cross-section) above, lead trace below | `ecg-lab.html#wave-P` |
| 9.3–20.3 | Normal beat, lead II, 0.05× (20× slower) | Zoomed heart and trace, same moment. Pills P · PR · QRS · ST · T light as each forms; captions: atria depolarise, AV delay, ventricles depolarise, plateau: no current flows, ventricles recover | Wave studio, phase log in `work/rec-tab/lab.json` |
| 20.3–26.5 | Bridge | "Understand normal once…" / "…and abnormal explains itself." The tablet switches to Anterior STEMI, lead V2 | Wave studio `stemi` demo |
| 26.5–35.2 | STEMI beat, V2, 0.05× | "ST rises: current of injury", "T: hyperacute"; "dashed = normal beat" | Wave studio card: "V2 records ST elevation" |
| 35.2–39.6 | Real patient | "Then you spot it on a real patient." V1–V4 boxed; "Anterior STEMI · Reperfuse now" | `realEcgs.json` reviewed key |
| 39.6–46.1 | What you get | "From your first P wave to the bedside." Levels 1–4 with outcomes; 242 real ECGs · 12 lab modules · 18 clinical cases | `curriculum.ts`, `labModules.ts`, `plans.ts` |
| 46.1–52.6 | Try it | "See it for yourself." No account needed to start · Watch the heart write every wave · Find your level in about 10 minutes · Read a real ECG today · Works on your phone, even offline | `plans.ts` free tier, Home page |
| 52.6–60 | Outro | Logo, "Watch the heart write the ECG.", "Try the ECG Lab · link in bio", @medwisee, "Built by Dr Omprakash, DNB Medicine resident" | |

Poster (frame 0): 31.8 s, the STEMI beat with "ST Rises: current of injury".

## Build

1. With `npm run dev` running: `node scripts/record-tablet.cjs work/rec-tab` records `lab.webm` and its phase log `lab.json`. The lab's phase card and lead note are held at their tallest height (layout only) so the trace never moves.
2. From `brag-output/`: `python3 scripts/timing.py` writes `composition/assets/lab-timing.json` (offsets, the hidden cut, crop rectangles, phase times); then `python3 scripts/build-tablet.py` and `python3 scripts/build-zoom.py` write `tablet.webm` (whole iPad) and `zoom.webm` (heart + trace).
3. `cd composition && python3 gen.py && npx hyperframes check && npx hyperframes render -o ../work/render.mp4`. Captions follow the timing file, so a re-record needs no hand edits.

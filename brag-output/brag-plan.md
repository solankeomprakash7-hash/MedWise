# /brag plan: MedWise ECG, 60 s vertical (v3: "watch the heart write the ECG")

- **Audience:** medical students, interns, residents and doctors.
- **Job of the video:** make them want it. Show the one thing textbooks can't: the heart and the ECG forming at the same moment, so normal makes sense, and then abnormal explains itself.
- **Authenticity rules:** all footage is the real ECG Lab, recorded live on an iPad-portrait viewport (820×1180); captions are timed to the lab's own phase log; numbers and prices come from the app's data files.
- **Format:** 1080×1920, 30 fps, 60 s, music bed (Sascha Ende, ende.app, CC BY 4.0, 110 BPM; cuts on bar lines t = 0.267 + 2.1825·n).

## Storyboard

| Time (s) | Scene | On screen | Source |
| --- | --- | --- | --- |
| 0–4.6 | Hook (the pain) | "Memorised the ECG?" / "Still freeze at a real one?" over a dimming real 12-lead | `ptbxl-11944` |
| 4.6–9.3 | Tablet arrives | "Nobody showed you where the waves come from." Lab scrolls to the wave studio | `ecg-lab.html#wave-P` |
| 9.3–20.3 | Normal beat, lead II, 0.05× (20× slower) | Heart, phase card and trace together. Pills P · PR · QRS · ST · T light as each forms; captions: atria depolarise, AV delay, ventricles depolarise, plateau: no current flows, ventricles recover | Wave studio, phase log in `work/rec-tab/lab.json` |
| 20.3–26.5 | Bridge | "Understand normal once…" / "…and abnormal explains itself." The tablet switches to Anterior STEMI, lead V2 | Wave studio `stemi` demo |
| 26.5–35.2 | STEMI beat, V2, 0.05× | "ST rises: current of injury", "T: hyperacute"; "dashed = normal beat" | Wave studio card: "V2 records ST elevation" |
| 35.2–39.6 | Real patient | "Then you spot it on a real patient." V1–V4 boxed; "Anterior STEMI · Reperfuse now" | `realEcgs.json` reviewed key |
| 39.6–46.1 | What you get | "From your first P wave to the bedside." Levels 1–4 with outcomes; 242 real ECGs · 12 lab modules · 18 clinical cases | `curriculum.ts`, `labModules.ts`, `plans.ts` |
| 46.1–52.6 | Offer | "Start free. Pay when it clicks." Free ₹0 (animated heart, lab modules 1–2, placement test); Student ₹199/mo (all of Levels 1–2, unlimited real ECGs); Pro ₹299/mo (Levels 3–4, all 12 modules, 18 cases); yearly ₹1,499 / ₹1,999 | `plans.ts` |
| 52.6–60 | Outro | Logo, "Watch the heart write the ECG.", "Try the heart free · link in bio", @medwisee, "Built by Dr Omprakash, DNB Medicine resident" | |

Poster (frame 0): 31.8 s, the STEMI beat with "ST Rises: current of injury".

## Build

1. `node scripts/record-tablet.cjs work/rec-tab` with `npm run dev` running: records `lab.webm` and the phase log `lab.json`.
2. `python3 scripts/build-tablet.py` (from `brag-output/`): cuts it into the transparent full-frame `composition/assets/clips/tablet.webm`. If you re-record, update the two offsets there and the phase times in `gen.py` from the new `lab.json`.
3. `cd composition && python3 gen.py && npx hyperframes check && npx hyperframes render -o ../work/render.mp4`.

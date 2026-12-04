# /brag plan: MedWise ECG, 60 s vertical (v2: "from basics to the bedside")

- **Audience:** medical students, interns, residents and doctors.
- **Message:** you can start with zero ECG knowledge and reach bedside reading, in one app.
- **Authenticity rules:** every claim, number and line comes from the app itself; footage is the real app, recorded live; ECGs are the lab's own model or a real, reviewed record.
- **Format:** 1080×1920, 30 fps, 60 s, music bed (Sascha Ende, ende.app, CC BY 4.0, 110 BPM; cuts on bar lines t = 0.267 + 2.1825·n).

## Storyboard

| Time (s) | Scene | On screen | Source |
| --- | --- | --- | --- |
| 0–6.8 | Hook | "Never read an ECG?" / "Start with one heartbeat." Two beats draw at real speed on paper scaled to 25 mm/s, 10 mm/mV; P, QRS, T labelled. "MedWise ECG takes you from here…" | Lab engine, normal lead II (`ECG.build`, 70/min) |
| 6.8–11.2 | Promise | "…to reading this / at the bedside." Real 12-lead, tags "Anterior STEMI" · "Reperfuse now" | `ptbxl-11944`, reviewed key and teaching line in `realEcgs.json` |
| 11.2–15.5 | Who it's for | "Tell it who you are." Home role picker scrolls: MBBS student, Intern, Resident, Physician, Other | `roles.ts`, Home page |
| 15.5–26.5 | Level 1 · Foundations | "Name every wave. Measure every interval." / "For students and anyone starting from zero". Lab: P wave text → heart depolarising → lead II drawn step by step | `LEVELS[0]`, `ecg-lab.html#wave-P` |
| 26.5–33.0 | Level 2 · Reading | "Read an unknown ECG in order, unaided." / "For final-year students and interns". Practice: rate, rhythm, axis on a real 12-lead | `LEVELS[1]`, `#/practice` |
| 33.0–39.6 | Level 3 · Emergencies | "The right action in 30 seconds." / "The ECGs that kill · for interns and residents". Emergency mode with timer | `LEVELS[2]`, `#/emergency` |
| 39.6–43.9 | Level 4 · Advanced | "Mimics, pacing and pre-excitation." / "For residents and exam aspirants". Level 4 unit list | `LEVELS[3]`, `#/learn` |
| 43.9–50.5 | Founder | "I built MedWise ECG because I wished I'd had it when ECGs scared me." Dr Omprakash, DNB Medicine resident, founder of MedWise (text only) | `Founder.tsx`, `About.tsx` |
| 50.5–54.8 | Inside the app | 4 levels · 24 units · 12 lab modules; 242 real ECGs, doctor-reviewed answer keys; free to start, works offline | `curriculum.ts`, `labModules.ts`, `realEcgs.json`, Home |
| 54.8–60 | Outro | Logo, "MedWise ECG", "From basics to the bedside.", "Start free · link in bio", @medwisee | Splash tagline |

Poster (frame 0): the finished hook at 6.3 s, labelled heartbeat with "Never read an ECG?".

## Build

- `scripts/record-app.cjs` (run with the dev server up; writes `rec2/*.webm`, copy them to `work/rec2/`) records the app at 472×1022 (the phone screen size, so no scaling); `scripts/build-screen.py` (run from `brag-output/`) cuts the recordings into one transparent full-frame `composition/assets/clips/screen.webm`. (HyperFrames draws a `<video>` best at full-frame size.)
- `composition/gen.py` writes `index.html` and `compositions/*.html`.

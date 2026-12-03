# Review: Wellens reel (60 s, 1080×1920)

Render: `renders/medwise-wellens-reel.mp4` (not committed; regenerate with `npx hyperframes render -o renders/medwise-wellens-reel.mp4`). Cover: `renders/cover.jpg` (1 s).
Edit the scenes in `src/*.html`, then run `./build.sh` (inlines `src/shared.css` into `compositions/`).

## Creative calls
- Metaphor: the LAD as a road with traffic (open / narrowed / shut), one per video, as the skill requires.
- All strips are drawn from the MedWise lab engine's own waveforms (`assets/waves.js`, exported from `ecg-lab.html` `ECG.build` at 70/min) and morph from one pattern to another (normal → STEMI → normal → Wellens). Every strip carries "teaching model".
- The lab's heart diagram was not used: it is a cream-paper schematic with no coronaries; the reel draws its own front-view heart and LAD.
- Changes from beats.md: "Antiplatelet + anticoagulant" became "DAPT + anticoagulant" (fits the safe area); the separate "T waves recover" strip was cut so the real ECG and the takeaway hold long enough to read; "No stress test" joins the plan pills (41–47 s); the real ECG runs 47.3–50.4 s; takeaway 50.7–53.8 s.
- Stress test → occlusion is shown as a possible outcome (the reason stress testing is avoided), not as a certainty.

## Measured
- `hyperframes check`: 0 errors. Kept warnings: the burned-in handle sits in the platform UI band on purpose (it travels with downloads/reposts); the source line is on screen 2.8 s for 12 words (it is a citation to pause on, and goes in the caption too); the last frame "Chest pain yesterday." is a loop-back to frame 0, not a line to read.
- Loudness −15.4 LUFS integrated, true peak −5.6 dBFS. Sound measured, not heard.
- Safe area: all text inside 288–1248 px down, 120–888 px across (120–780 below 840 px).

## Not done / open
- **No music bed.** HeyGen's catalog needs a sign-in and the network blocks free music sites from this session. Sound is effects only (Pixabay licence, `assets/sfx/CREDITS.md`). Add a track as `<audio id="music" src="assets/music.mp3" data-start="0" data-duration="60" data-volume="0.5">` in `index.html`.
- **Real ECG rights unconfirmed.** `assets/real-wellens.jpg` is supplied by the user, kept out of git; do not post until its source and commercial-use permission are confirmed, and put the source in the credit line.
- "12 of 16 … within weeks" (de Zwaan 1982) kept at the user's request; not re-checked against the full text from here.

## Weakest shot
The heart is a flat stylised shape; with more time it would get a front-view illustration with the LAD in the groove and the anterior wall shaded by territory.

# Reference reel breakdown, and how to make the MedWise ECG version

Reference: 720×1280 (9:16), 30 fps, 47.9 s, Hinglish voiceover + music. Measured from the file itself
(frames read every 0.5 s around each change, caption bands timed at 0.1 s, audio waveform).

## 1. How the reference was made

There is no live footage. It has three kinds of layer:

| Layer | What it is | How it was made |
| --- | --- | --- |
| Character | Low-poly 3D man (cap, round sunglasses, beard), seated, barely moving: slow push-ins, light changes, eye glints | A 3D render (Blender / Spline / an AI 3D-character tool), exported as short clips. The "acting" is camera moves and lighting, not animation. |
| Text | Condensed bold caps (DIN Condensed / Bebas-style), white, one short line at a time; key words in red (`SIKHAYEGA KAUN?`, `TAIYAAR?`) or glowing cyan (`BERI`, `9 PM`) | Code (HTML/CSS or After Effects): fade/slide in, hold ~1.5–2 s, fade out |
| UI cards | Dark "terminal" cards with a coloured topic tag + `EP 03`: SQL prompt, pandas code, Excel pivot, slider, array with two pointers, tag chips | Code: plain HTML cards with typing/highlight animations |
| Backdrop | Near-black navy with a soft vignette; faint vertical light streaks in the intro | A CSS/radial gradient |
| Sound | 0–36.7 s: quiet ambient pad under a voiceover. 36.7 s: silence and riser, then a hard beat drop with rhythmic music to the end | VO recorded (or AI voice) + stock track; the drop is where the edit switches from slow to fast |

### Structure (problem, guide, proof, call to action)

| Time | Beat | On screen |
| --- | --- | --- |
| 0.0–13.2 | **Pain hook** (dark, no character, captions only, top of frame) | `ROADMAP SABKE PAAS HAI` → `SAVE BHI KAR LIYA` → `…PAR WAHIN PADA REH GAYA` → `3 GHANTE KA TUTORIAL KHOLA` → `…15 MINUTE MEIN BAND` |
| 13.2 | **Flash cut + question** | Grey flash, `SIKHAYEGA KAUN?` in red; the character fades up in silhouette |
| 15.5–30 | **The guide**, slow reveal | Captions lower-centre: `EK BANDA HAI` → `ROZ 9 PM` → `EK CONCEPT · EK MINUTE` → `HINDI MEIN` → `BINA 3 GHANTE KE LECTURE` |
| 30–36.7 | **Face lights up**, push-in | `TAIYAAR?` in red, then silence |
| 36.7 | **Drop + name** | Beat drop, extreme close-up, glowing `BERI` |
| 37.5–44 | **Proof montage**, cut on the beat (~0.7 s each) | Episode cards (SQL, AI, Python, Excel, System design, Agents, DSA) intercut with the character; a "bhai maza aa gaya" comment bubble |
| 44–45.5 | **Volume** | Topic chips, `60+ REELS` |
| 45.5–47 | **Habit** | `NAYA EPISODE` / `9 PM` (glow) |
| 47–47.9 | **End card** | `beri.tech` / `AI · SYSTEM DESIGN · HINDI` |

What makes it work: a relatable pain in 13 s with no product shown; the product arrives as an answer
to a question; one idea per caption; and a tempo switch (slow and dark, then fast and bright) at the drop.

## 2. The MedWise ECG version (same skeleton)

Same 9:16, ~45 s, same two halves. Swap the character for an ECG trace on a monitor (MedWise's own lab
already draws one), or for the app's screens. Colours from `DESIGN.md`: ward-navy background, monitor-teal
glow in place of cyan, a red for the question words, Chivo / Chivo Mono in place of the condensed font.

| Time | Caption (Hinglish, edit freely) | Visual |
| --- | --- | --- |
| 0–2.5 | `ECG KI BOOK SABKE PAAS HAI` | Dark, faint grid lines |
| 2.5–5 | `NOTES BHI BANA LIYE` | |
| 5–8 | `…PAR WARD MEIN ECG DEKHA, BLANK` | One flat-line beep |
| 8–10.5 | `3 GHANTE KA LECTURE KHOLA` | |
| 10.5–13 | `…15 MINUTE MEIN BAND` | |
| 13 | `PADHAYEGA KAUN?` (red) | Flash; a monitor trace fades up |
| 15–30 | `EK APP HAI` → `216 REAL ECGs` → `ROZ EK ECG` → `30 SECOND, EMERGENCY MODE` → `BINA 3 GHANTE KE LECTURE` | Trace draws across; heart beat sound on each QRS |
| 30–36.5 | `TAIYAAR?` (red), then silence | Trace speeds up, then a pause |
| 36.5 | Drop: `MEDWISE ECG` (teal glow) | |
| 37–44 | Cards on the beat (~0.7 s each), each with a tag and a level: **Emergency mode** 30 s timer, VT strip; **Calipers drill**, PR measured; **Placement test**, 12 Qs; **Lab module**, "Wellens"; **Exam mode**, score; **Streak**, "Today's ECG 🔥 7 days"; a learner comment "finally STEMI samajh aaya" | Real screens from `/ecg`, recorded, or rebuilt as HTML cards |
| 44–45.5 | Chips `VT · VF · STEMI · AV BLOCK · K⁺ · TORSADES`, then `24 UNITS · 4 LEVELS` | |
| 45.5–47 | `ROZ EK ECG` / `FREE SE SHURU` (glow) | |
| 47–48 | End card: MedWise logo, site URL, `ECG · EMERGENCY · EXAM` | |

Claims must stay true: 216 reviewed real ECGs, 24 units, 4 levels, 30 s emergency mode and a 12-question
placement test are all in `ECG-APP.md`. Only use a learner comment you actually received.

## 3. How to produce it

1. **Script and voice.** Write the captions above as the VO script. Record it yourself on a phone in a quiet
   room (sounds most authentic for Indian med students), or use an AI voice. Keep each line under 2 s.
2. **Music.** A dark ambient pad for 0–36 s, and a track with a hard drop at ~36.5 s (royalty-free libraries:
   Epidemic Sound, Artlist, YouTube Audio Library). Cut the VO and the drop to line up.
3. **Visuals.** Pick one:
   - **No-code (fastest):** CapCut or Canva video. Dark background, condensed bold text, text animation
     "fade in / slide up". Screen-record the app (`/ecg` on a phone) for the montage cards. Cut the montage
     on the beat (CapCut has auto beat markers).
   - **Code (closest to the reference, editable):** HTML + CSS + GSAP rendered to MP4 with HyperFrames or
     Remotion. Captions, glowing title, cards and the ECG trace are all just HTML, so the brand fonts and
     colours from this repo can be reused directly. I can build this for you.
   - **A 3D mascot like the reference:** make one character in Spline/Blender (or an AI 3D-character
     generator), render 4–5 short clips (silhouette, half-lit, lit face, close-up). Optional: the ECG
     monitor works as the "character".
4. **Export** 1080×1920, 30 fps, H.264, under 60 s, captions inside the 9:16 safe area (keep text away from the
   bottom 20 % where Instagram/YouTube put their buttons).
5. **Post** as a Reel / Short with the first caption line also in the post text, and a pinned comment with the link.

`rea-video` (github.com/JuneYaooo/rea-video) gives a similar shot-by-shot breakdown report automatically
if you want one for other reference videos; it is not needed to make this one.

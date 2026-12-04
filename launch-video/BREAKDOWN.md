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

## 2. The MedWise ECG version: step by step, wave by wave

Same 9:16, ~45 s, same two halves. The one big idea: **an ECG stops being scary when you read it one wave
at a time.** The "character" is a single ECG beat on a dark monitor. In the first half it is a blur of
squiggles; in the second half each wave lights up in teal as it is named, until the whole beat is read.
The montage is the app's own 9-step read (Rate, Rhythm, Axis, PR, QRS, QT, ST/T, Diagnosis, Next step:
`components/Drill.tsx`), one step per beat of the music.

Colours from `DESIGN.md`: ward-navy background, monitor-teal for the lit wave and the glow, red for the question
words, Chivo / Chivo Mono in place of the condensed font.

### Half 1, slow and dark: the pain (0–13 s)

| Time | Caption | Visual |
| --- | --- | --- |
| 0–2.5 | `12 LEADS. 1 PAGE.` | A full 12-lead ECG, dim, slightly out of focus |
| 2.5–5 | `SAB LINES EK JAISI LAGTI HAIN` | Slow push-in on the squiggles |
| 5–8 | `…AUR SEEDHA DIAGNOSIS PUCHH LIYA` | |
| 8–10.5 | `KITAB NE BOLA "PATTERN YAAD KARO"` | |
| 10.5–13 | `…EXAM MEIN SAB BHOOL GAYE` | Trace goes flat, one monitor beep |
| 13 | `WAVE BY WAVE SIKHAYA KISI NE?` (red) | Flash; one clean beat fades up, unlit |

### Half 1 continued: the method (15–36.5 s)

Each caption lights its own wave on the single beat; the earlier waves stay lit, so the beat builds up.

| Time | Caption | Wave that lights up |
| --- | --- | --- |
| 15–17.5 | `EK BEAT. EK WAVE. EK STEP.` | none, beat outline only |
| 17.5–20 | `P WAVE: ATRIA` | P |
| 20–22.5 | `PR: 120 SE 200 ms` | PR interval, with caliper ticks |
| 22.5–25 | `QRS: VENTRICLES, 120 ms SE KAM` | QRS |
| 25–27.5 | `ST: SEEDHA YA UPAR?` | ST segment |
| 27.5–30 | `T WAVE. PHIR QT.` | T, then a QT bracket |
| 30–33 | `AB POORA ECG PADHO` | Camera pulls out: the lit beat sits inside the 12-lead again, now readable |
| 33–36.5 | `TAIYAAR?` (red), then silence | |

(Check the numbers with your own curriculum wording before recording; they are the standard adult cut-offs.)

### Half 2, fast and bright: the product (36.5–48 s)

| Time | On screen |
| --- | --- |
| 36.5 | Drop: `MEDWISE ECG` (teal glow) |
| 37–43.5 | The 9 steps on the beat, ~0.7 s each, as cards with a tag `STEP 1` … `STEP 9`: **Rate** 75/min · **Rhythm** sinus · **Axis** normal · **PR** 160 ms · **QRS** 90 ms · **QT** 380 ms · **ST/T** elevation in II, III, aVF · **Diagnosis** inferior STEMI · **Next step** cath lab. Real screens from the read drill, or rebuilt as cards |
| 43.5–45 | `4 LEVELS · 24 UNITS · 216 REAL ECGs` |
| 45–46.5 | `ROZ EK ECG` / `WAVE BY WAVE` (glow) |
| 46.5–48 | End card: MedWise logo, site URL, `LEARN · DRILL · EXAM` |

Everything claimed is in the app (`ECG-APP.md`, `Drill.tsx`). If you use a learner comment as in the reference
("finally ST samajh aaya"), use a real one.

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

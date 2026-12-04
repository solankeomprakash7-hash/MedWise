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

## 2. The MedWise ECG script (line for line with the reference)

Same timings, same look, same music drop. Only the words change. The cartoon character can stay as a
MedWise mascot, or an ECG monitor can take its place.

| Time | Reference | MedWise ECG |
| --- | --- | --- |
| 0–2.5 | ROADMAP SABKE PAAS HAI | ECG KI BOOK SABKE PAAS HAI |
| 2.5–5 | SAVE BHI KAR LIYA | NOTES BHI BANA LIYE |
| 5–8 | …PAR WAHIN PADA REH GAYA | …PAR ECG SAMAJH NAHI AAYA |
| 8–10.5 | 3 GHANTE KA TUTORIAL KHOLA | 3 GHANTE KA LECTURE KHOLA |
| 10.5–13 | …15 MINUTE MEIN BAND | …15 MINUTE MEIN BAND |
| 13.2 | SIKHAYEGA KAUN? (red) | SAMJHAYEGA KAUN? (red) |
| 15.5–18 | EK BANDA HAI | EK APP HAI |
| 19.5–21.5 | ROZ 9 PM | STEP BY STEP |
| 22.5–25 | EK CONCEPT · EK MINUTE | EK WAVE · EK STEP |
| 25.5–27.5 | HINDI MEIN | REAL ECGs PE |
| 28–30.5 | BINA 3 GHANTE KE LECTURE | BINA 3 GHANTE KE LECTURE |
| 33–35 | TAIYAAR? (red) | TAIYAAR? (red) |
| 36.7 | BERI (drop, glow) | MEDWISE ECG (drop, glow) |
| 37.5–44 | Episode cards: SQL, Python, Excel, DSA… | Wave cards: P WAVE, PR, QRS, ST, T WAVE, QT, RHYTHM, AXIS |
| 44–45.5 | 60+ REELS | 216 REAL ECGs |
| 45.5–47 | NAYA EPISODE · 9 PM | ROZ EK ECG |
| 47–48 | beri.tech · AI · SYSTEM DESIGN · HINDI | MedWise · ECG · WAVE BY WAVE |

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

## 4. The built version (this folder)

- `index.html`: the whole reel as one page; `render(t)` draws any moment. Captions, cuts and app cards are timed to
  the reference (drop at 36.70 s, 1434 frames at 30 fps). Edit the `CAPS` and `SHOTS` tables to change words or screens.
- `man.js`: an original low-poly doctor sitting in the dark (Three.js), holding a phone.
  He is our own character, not the reference creator's.

### The reveal on the drop (man.js, `update`)

| Time | What happens |
| --- | --- |
| 13.2–34.9 | He looks down at the phone. We never see the screen, only its light: a soft cone from the glass that falls off with distance (bright chin, darker eyes and forehead), pulsing on every R wave of the ECG on the phone (72 bpm, rising to 118 under "TAIYAAR?"). Rim lights from behind outline his hair and shoulders; a warm key comes in for "TAIYAAR?". |
| 34.9–36.7 | Flatline. The room lights die, the phone light turns cold and steady, the beeps become one long tone, and he slowly lifts his eyes to the camera. Only his lower face and the eye glints remain. |
| 36.70 | The drop: the trace spikes, a short teal flash, and he snaps the phone round to face us. |
| 36.75–37.25 | The camera dives into the screen, which now shows the app's home screen. |
| 37.25–37.77 | The app fills the frame, matched to the dive's last frame, still pushing in. The beat cuts follow. |

`audio/monitor-sfx.wav` holds the monitor beeps (one per R wave from 15 s, louder from 28 s) and the flatline
(34.9 s to just before the drop), timed to the picture. Lay it under the voiceover and music.
- `screens/`: phone screenshots of `/ecg` (390×844 at 2×). Retake them after UI changes.
- `render.cjs`: renders to MP4 at 1080×1920.

```bash
cd launch-video && npm install && python3 -m http.server 8123 --bind 127.0.0.1 &
node render.cjs out/medwise-ecg-reel_no-audio.mp4
```

Sound: the reference's audio is the other creator's voiceover plus music, so it is only a timing guide.
For the post, record your own voiceover for 0–36.7 s and lay the same music track under it (find its name on
the reference reel's audio label and use it from the Instagram/YouTube library or a licence) with its drop at 36.70 s.

Rendering notes: `./render-all.sh` renders in 120-frame chunks with a fresh browser each (software WebGL slows down
over long sessions), about 45 minutes for the whole reel here. To preview a moment, call `render(t)` several times
before taking a screenshot: the first frame is drawn before every light's shader is ready and looks darker than the
real render. There is no bloom for the same reason (it fades in over several frames and caught the lit face).

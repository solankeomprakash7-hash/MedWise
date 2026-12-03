---
name: medwise-ecg-reel
description: Make a MedWise "Why did this happen?" ECG explainer reel - a vertical 1080x1920, music-only, motion-graphics video that opens on a patient whose monitor goes wrong, asks one question, explains the mechanism with one visual metaphor, shows the fix, lands one clinical takeaway, and ends on a save/send CTA and the MedWise ECG lab. Use when the user asks for an ECG reel, short, TikTok, Instagram or YouTube Shorts video for MedWise, says "make a video like the ondansetron one", "make a why-her video", "ECG explainer video", or names an ECG topic and wants content. Builds with HyperFrames; uses the MedWise lab heart model, real ECGs and brand tokens from this repo.
---

# MedWise ECG reel

One clinical mystery, one mechanism, one takeaway, in MedWise's own look. The format was reverse-engineered from a high-performing reference reel (breakdown in `references/reference-breakdown.md`). Copy its **structure and pacing**, never its look, characters, metaphors or wording: MedWise videos use MedWise colours, type, the in-house heart model and real ECGs.

## Before anything

1. Read `references/format.md` (the beat structure and timing rules) and `references/brand-kit.md` (colours, type, components, safe zones).
2. Read `PRODUCT.md` principles: **cite the source, no fake proof, label models as models, real ECGs first.** They apply to every frame.
3. If the user gave no topic, offer three from `references/topic-bank.md` with the hook line for each and let them pick.

## Work loop

1. **Script the mystery** (fill `references/beat-sheet-template.md`, save to `content/reels/<slug>/beats.md`):
   - The twist in one line: *"A common, harmless-sounding thing + a hidden factor = a dangerous ECG."*
   - The hook card (2 lines max, ≤ 6 words each) and the question (≤ 3 words: "Why him?", "Why now?", "What changed?").
   - The single metaphor that carries the whole video (one per video; see `format.md` → Metaphor).
   - Every on-screen label ≤ 4 words. No voiceover: the text and the motion carry it.
   - A sources list: every number and claim (doses, K⁺ cut-offs, QT limits, drug effects) with its guideline or paper. Put the short citation on the takeaway card.
2. **Clinical check.** Read the beats back as a doctor would. Cases are composites and say so in the caption ("teaching case, not a real patient"). Model ECGs carry a small "teaching model" tag; real ECGs carry their dataset credit (PTB-XL / Chapman-Shaoxing, CC BY 4.0). Get the user's sign-off on the script before building; they are the clinician.
3. **Gather visuals** (`references/assets.md`):
   - Heart model and live lead II from the lab: `npm run dev`, then record `http://localhost:3000/ecg-lab.html?embed=1#<pattern>` with Playwright (script in `assets.md`). Pattern ids: `longqt hypok hyperk vt af af_rvr svt chb brugada wellens dewinter stemi_ant stemi_inf pe pericarditis lvh hypothermia lead_rev`; waves: `#wave-P` … `#wave-U`.
   - Real 12-leads: `public/ecg/real/*.webp`, answer keys in `src/ecg/data/realEcgs.json` (use only `draft: false`).
   - Logo: `public/brand/logo-mark.png`, `logo-word.png`.
4. **Build in HyperFrames** - invoke the `hyperframes` skill and follow its contract. Project in `content/reels/<slug>/` (add `content/reels/*/renders/` outputs to `.gitignore` if large). Canvas 1080×1920, 30 fps. One sub-composition per act (see `format.md`). Reuse the components in `brand-kit.md` (Monitor card, State legend, Lab tag, Label pill, Compare strip, Code flood, CTA card). Search `hyperframes-registry` before hand-building a transition.
5. **Sound**: one royalty-free music bed (tense → resolve), plus SFX on visible actions only: monitor beep synced to each QRS, alarm on the code, charge whine, shock thump, a soft tick on each label. Music ducks −6 dB under the code-blue beat. Use `media-use` for sourcing.
6. **QA** (all must pass before render):
   - `npx hyperframes check --json` clean.
   - Every frame has something moving or appearing at least every 3 s (count the beats in `beats.md`).
   - All text inside safe zones, ≥ 44 px, readable on a muted phone at arm's length - take screenshots at 0 s, 3 s and every act start and look at them.
   - The question asked at 0-3 s is answered on screen before the CTA.
   - Sources appear; teaching-model tag appears on model ECGs.
7. **Render** 1080×1920 H.264, then hand over: the MP4, a cover frame (the hook card at ~1 s), and the caption from the `ig-caption` skill (hook line, 3 hashtags, "link in bio → MedWise ECG lab, module <n>").

## Length

- **Default 45-75 s** for a new account (finishes more often, loops). Acts compress; the structure does not change.
- **2-3 min long cut** only for big mechanisms (torsades, hyperkalaemia, WPW); the reference ran 2:53 and held because something new happens every 2-4 s.
- Make both from one project when asked: the short cut drops the deep zoom and keeps hook → mechanism in 3 frames → fix → takeaway → CTA.

## Don'ts

- No voiceover, no talking head, no stock-footage doctors.
- No invented numbers, testimonials, user counts or "doctors hate this".
- Never recreate the reference video's visuals, captions, handle or style; it is a pacing reference only.
- No fear-bait about real named patients or hospitals. Cases are composites.
- Don't put the app pitch before the takeaway; the CTA is the last 6-8 s.

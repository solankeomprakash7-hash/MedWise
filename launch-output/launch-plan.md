# MedWise ECG launch film: "3:07 AM"

16:9, 1920x1080, about 85 s. Made with OpenMontage's hybrid pipeline (project `medwise-ecg-launch`), rendered
with HyperFrames. Concept 5: "Night Shift" as the frame, "Inside the Beat" as the middle act.

Audience: medical students, residents and doctors. No prices and no payment asks anywhere.

## Story

| Scene | What happens | Source |
|---|---|---|
| A cold open | 03:07 AM, night shift. A real 12-lead you cannot read yet. | PTB-XL ptbxl-11944 (CC BY 4.0) |
| B rewind | The trace un-draws itself back to one flat line, then the first beat. | designed |
| C the lab | The tablet, then a zoom into the heart and the lead II trace. Each wave is drawn while its line is spoken: SA node, P, PR, QRS, ST, T. | ECG Lab wave studio, recorded with a time warp |
| bridge | "Once you know normal, abnormal makes sense." | designed card |
| D STEMI | Same heart, lead V2: the ST segment lifts (normal beat dashed). | ECG Lab, STEMI demo |
| E path | Level by level, on the phone: 242 real ECGs, 18 clinical cases, 12 lab modules. Works offline. | real phone recordings |
| F return | 03:07 AM, the same ECG. V1 to V4 highlighted: anterior STEMI, reperfuse now. Music climax. | PTB-XL ptbxl-11944 |
| G outro | MedWise ECG. From the basics to the bedside. Try the ECG Lab today. | logo |

## Narration

18 lines, voiced with VoiceStudio's VoxCPM2 engine (Apache-2.0) on CPU, cloned from the approved "voice A" sample
so every line is the same voice. VoiceStudio's default OmniVoice model is CC-BY-NC (non-commercial), so it is
not used. Each line was transcribed back with Whisper to check it says what the script says. Line text is in
`work/vo/lines.tsv`. "STEMI" is spelled "Stemmy" for the voice. "Anterior" alone came out as "interior", so
line 17 reads "It's an anterior STEMI."

## Music

"Inspiring Piano" by NastelBom, Pixabay Content License (free for commercial use, no credit required). About
80 BPM. Cut at bar lines so its climax (1:42 in the track) lands on the return to 03:07 AM, crossfaded into the
track's ending for the outro, ducked under the voice, normalised to -16 LUFS.

## Picture follows voice

`scripts/plan.py` reads each line's real duration and places every line and scene around it. The wave studio is
recorded with a time warp (`../brag-output/scripts/record-warp.cjs`): the page clock runs at a rate that changes on
a schedule, so each phase of the beat takes exactly as long as its line. Phases land within 0.05 s of plan.

## Rebuild (from launch-output/, dev server running on :3000)

1. Voice lines: `work/vo/L01.wav` to `L18.wav` (VoiceStudio, see above).
2. `python3 scripts/plan.py`: writes `work/timeline.json` and `work/sched.json`.
3. `node ../brag-output/scripts/record-warp.cjs work/sched.json work/rec`: the lab recording.
4. `python3 scripts/build-lab.py` and `python3 scripts/build-phones.py`: footage layers.
5. `python3 scripts/mix.py`: the soundtrack.
6. `cd composition && python3 gen.py && npx -y hyperframes@0.10.10 check && npx -y hyperframes@0.10.10 render -q delivery -o ../work/render.mp4`.
7. Poster: frame at 72 s as `launch.jpg`, baked as frame 0 of `launch.mp4`.

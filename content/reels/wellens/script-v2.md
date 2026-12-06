# Wellens reel v2: "Stop discharging this patient."

Retention rebuild of the 60 s Wellens reel: 47 s, voiceover (VoiceStudio voice A) plus burned-in captions, frame
changes every 1-3 s, open loop answered before the CTA, last line loops into the hook.

- Hook: #2 Negative Command, "Stop discharging this patient. Look at V2 first." Scored 85.8 STRONG (hookscore.py),
  2.8 s spoken. Beat the alternatives: quiz hook 54.0, "Nobody tells you" 48.1, statistic hook 43.5.
- Length: ~47 s across 18 beats at 170 wpm (voice A's measured rate).
- Humanizer: 39.2 FLAGGED on the first draft, 72.6 PASS on this one (local heuristics, not a third-party detector).
- One ask: save. Loop: "look at V2" closes the video and opens it again.

## Voiceover

```
Stop discharging this patient. Look at V2 first.
He's 52. Pain-free. Troponin normal.
But these T waves mean his LAD is almost shut.
At 2am yesterday a clot blocked it for 40 minutes, and he had chest pain with the ST up,
then it cleared.
His front wall's still stunned. It recovers backwards.
Deep, symmetrical T waves in V2 and V3.
Three checks.
Recent pain, now gone.
Deep or biphasic T in V2 and V3.
No Q waves, R waves kept, barely any ST rise.
That's Wellens.
In the 1982 series, of 16 treated with medicines alone,
12 had a big anterior MI within weeks.
No treadmill test. It can close the artery.
Admit. Antiplatelets, anticoagulant, angiogram early.
Save this for your next night shift.
And before you discharge anyone, look at V2.
```

## On-screen (frame 1 is never empty; every card 6 words or fewer, inside the safe zone)

| t (s) | Card | Picture |
| --- | --- | --- |
| 0.0 | **STOP. Look at V2.** | V2 strip already drawn, deep inverted T glowing; a "DISCHARGE" stamp sliding toward it |
| 1.2 | (stamp freezes, red ✗ over it) | |
| 2.8 | 52 · pain-free · troponin normal | vitals pills pop in one by one |
| 4.6 | LAD: almost shut | push from the strip into the heart; LAD lights gold, one-lane squeeze |
| 8.1 | 2am yesterday | "yesterday" pin, clot drops into the narrowing, road shuts red |
| 10.5 | 40 min pain · ST ↑ | strip under the heart: ST lifts, red band |
| 13.2 | Clot clears | blood flows again |
| 14.8 | Pain gone | ST settles to baseline |
| 15.9 | Wall stunned. T flips. | front wall shimmers; T slowly inverts |
| 18.7 | Deep · symmetrical · V2–V3 | split V2 \| V3, bracket on both T waves |
| 21.5 | 3 CHECKS | checklist card slams in |
| 22.2 | ✓ Pain, now gone | tick |
| 23.6 | ✓ Deep or biphasic T | tick, V2 biphasic and deep side by side |
| 26.5 | ✓ No Q · R kept · ST flat | tick |
| 30.0 | **WELLENS SYNDROME** | big name, teal |
| 30.7 | 1982: 12 of 16 | counter, 16 dots, 12 turn red one by one |
| 34.6 | Large anterior MI, within weeks | source line under it: de Zwaan et al, Am Heart J 1982 |
| 37.4 | ✗ Treadmill test | treadmill icon crossed; road shuts under "rush hour" |
| 40.2 | Admit · Antiplatelet + anticoag · Angio | three pills stack; stent opens the road green |
| 42.0 | Save for nights | bookmark icon |
| 44.5 | Look at V2. | cut back to the opening V2 strip (loop) |

Persistent: "teaching model" tag under every drawn strip; @medwisee small, inside the safe zone. Captions burned in
for every spoken line (most people start muted).

## Before it ships

- [ ] **Verify "12 of 16 treated with medicines alone, large anterior MI within weeks"** against the full text of
  de Zwaan, Bär, Wellens, Am Heart J 1982;103:730-6. If it doesn't hold word for word, use "most" instead.
- [ ] "52, 2am, 40 minutes" are teaching-composite details: the caption says "Teaching case, not a real patient."
- [ ] Clinical sign-off on the mechanism line ("stunned wall, recovers backwards") and the management line (ESC ACS 2023).
- [ ] Real ECG: only if `assets/real-wellens.jpg` rights are confirmed; otherwise model strips only.
- [ ] Voiceover is new for this format (the reel skill was music-only). Voice A from VoiceStudio, captions burned in.

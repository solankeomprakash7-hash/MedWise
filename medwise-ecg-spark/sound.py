"""MedWise ECG · Spark, a beat letter by letter — score, foley and mix (60 s). Two resolutions in the music: a hi-fi band (piano, electric bass,
tight kit, glockenspiel, CC0 samples) is the app; a chiptune square voice is Spark. Foley comes from events.json
(written by film.js through tools_events.cjs). 120 BPM, G major, bar = 2 s. No voice."""
import os, sys, json
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, click, whoosh, ding, pop, lp, hp, bp, brown
H = os.path.dirname(os.path.abspath(__file__))
DUR = 60.0; N = int(DUR * SR); B = .5
EV = json.load(open(os.path.join(H, 'events.json')))
M = lambda n: {'C': 0, 'C#': 1, 'D': 2, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'A': 9, 'B': 11}[n[:-1]] + 12 * (int(n[-1]) + 1)
CH = [['G2', 'D4', 'G4', 'B4'], ['D2', 'D4', 'F#4', 'A4'], ['E2', 'E4', 'G4', 'B4'], ['C2', 'C4', 'E4', 'G4']]
ch = lambda t: CH[int(t // 2) % 4]
BAND0, DROP0, DROP1, OUT, FIN = 4.0, 28.55, 29.15, 56.0, 59.0
CHAP = [5.0, 35.0, 41.8, 50.0]
SLOW = (9.0, 28.55)          # the beat is written in slow motion: half-time kit, no hats
ev = []
# piano: on-beat chord, off-beat stabs in the groove; lullaby arpeggio at the end
t = BAND0
while t < FIN:
    c = ch(t); k = int(round(t / .25))
    if DROP0 <= t < DROP1: t += .25; continue
    if t >= OUT: ev.append((t, 'piano', M(c[1 + (k // 2) % 3]) + 12, .9, .34, 0, .5)); t += .5; continue
    if k % 4 == 0: [ev.append((t, 'piano', M(n), .4, .42, 0, .45)) for n in c[1:]]
    elif k % 4 == 3: [ev.append((t, 'piano', M(n), .2, .3, .1, .35)) for n in c[2:]]
    t += .25
t = BAND0
while t < OUT:
    if not (DROP0 <= t < DROP1): ev.append(dict(t=t, inst='electric_bass', pitch=M(ch(t)[0]) + 12, dur=.4, vel=.55, pan=0, gain=.75))
    t += .5 if (t * 2) % 2 == 0 else .5
for i in range(int(BAND0 / B), int(OUT / B)):
    t = i * B
    if DROP0 - .01 <= t < DROP1: continue
    slow = SLOW[0] <= t < SLOW[1]
    if not slow or i % 4 == 0: ev.append(dict(t=t, inst='bass_drum', pitch=36, dur=.4, vel=.8 if i % 2 == 0 else .55, pan=0, gain=.8 if slow else .85))
    if (not slow and i % 2 == 1) or (slow and i % 4 == 2): ev.append(dict(t=t, inst='snare', pitch=38, dur=.25, vel=.4, pan=.05, gain=.4))
    if not slow:
        for h in (0, .25): ev.append(dict(t=t + h, inst='hihat', pitch=42, dur=.1, vel=.32 if h else .42, pan=.25, gain=.32))
for c0 in CHAP:      # tom fill into each chapter wipe, crash on it
    for k, p in enumerate([50, 47, 45, 43]): ev.append(dict(t=c0 - .5 + k * .125, inst='toms', pitch=p, dur=.2, vel=.5 + k * .06, pan=(k - 1.5) * .15, gain=.5))
    ev.append(dict(t=c0, inst='crash', pitch=49, dur=2.2, vel=.5, pan=0, gain=.45))
ev.append(dict(t=DROP1, inst='crash', pitch=49, dur=2.5, vel=.75, pan=0, gain=.6))
for n in ['G3', 'D4', 'B4', 'G5']: ev.append(dict(t=DROP1, inst='vibraphone_bowed', pitch=M(n), dur=1.6, vel=.5, pan=0, gain=.45))
for t0, n in zip([4.0] + CHAP, ['G5', 'B5', 'D6', 'E6', 'G6']): ev.append((t0, 'glockenspiel', M(n), 1.0, .4, 0, .4))
for n in ['G2', 'D3', 'B3', 'D4', 'G4']: ev.append(dict(t=FIN, inst='piano', pitch=M(n), dur=3.0, vel=.45, pan=0, gain=.55))
music = S.room(S.render(ev, dur=DUR + 3, master=False)[:N], size=.28, mix=.12)

# ───────── Spark's chip voice and 8-bit foley ─────────
chip = np.zeros((N, 2)); fx = np.zeros((N, 2)); rng = np.random.default_rng(7)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def sq(f0, d, v=.1, f1=None, duty=.5, dec=None):
    n = int(d * SR); tt = np.arange(n) / SR; f = np.full(n, f0) if f1 is None else np.geomspace(f0, f1, n)
    ph = np.cumsum(f) / SR; x = np.where((ph % 1) < duty, 1.0, -1.0)
    env = np.minimum(1, tt / .004) * (np.exp(-tt / dec) if dec else np.clip((d - tt) / .02, 0, 1)); return lp(x * env * v, 6000)
def note(t, m, d=.12, v=.07, pan=0, duty=.25): add(chip, sq(hz(m), d, v, duty=duty, dec=d * .8), t, 1.0, pan)
def noiseb(d, v, lo=800, hi=6000): n = int(d * SR); return bp(rng.standard_normal(n), lo, hi) * np.exp(-np.arange(n) / (d * .3 * SR)) * v
G = [M(n) for n in ['G5', 'A5', 'B5', 'D6', 'E6', 'G6', 'A6', 'B6', 'D7', 'E7']]
for e in EV:
    t, k = e['t'], e['type']
    if t >= DUR - .05: continue
    if k == 'step': add(fx, sq(hz(M('G3')) * (1.5 if rng.random() > .5 else 1), .04, .045, duty=.5, dec=.015), t, 1.0, 0)
    elif k == 'jump': add(fx, sq(330, .16, .05, f1=990, duty=.25), t, 1.0, 0)
    elif k in ('land', 'bigland'): v = 1.6 if k == 'bigland' else 1; add(fx, noiseb(.08, .09 * v, 200, 2500), t, 1.0, 0); add(fx, sq(110, .07, .06 * v, duty=.5, dec=.03), t, 1.0, 0)
    elif k == 'click': add(fx, hp(click(pitch=1.1, v=1), 1500) * .14, t - .004, 1.0, .1); add(fx, hp(click(pitch=1.35, v=.6), 1800) * .06, t + .055, 1.0, .1)
    elif k == 'key': j = rng.normal(0, .008); add(fx, lp(noiseb(.05, .1, 120, 900), 900), t + j, 1.0, -.1); add(fx, hp(click(pitch=1.6, v=.6), 2500) * .07, t + j + .004, 1.0, -.1)
    elif k == 'tick': note(t, G[e['i']], .14, .075, (e['i'] / 9 - .5) * .6)
    elif k == 'wave': note(t, [M('B5'), M('D6'), M('G6')][e['n']], .3, .08)
    elif k == 'wipe': add(fx, lp(whoosh(.5, .9), 6000) * .12, t, 1.0, 0); [note(t + i * .05, M(n), .06, .04) for i, n in enumerate(['G5', 'B5', 'D6', 'G6'])]
    elif k == 'whip': add(fx, lp(whoosh(.35, .9), 5000) * .16, t - .1, 1.0, 0)
    elif k == 'pop': add(fx, pop(.9) * .14, t, 1.0, 0)
    elif k == 'born': [note(t - .5 + i * .07, M(n), .08, .05) for i, n in enumerate(['G4', 'B4', 'D5', 'G5', 'B5', 'D6', 'G6'])]
    elif k == 'zap': add(chip, sq(1800, .22, .05, f1=300, duty=.125), t, 1.0, 0)
    elif k == 'hold': [note(t + i * .125, M('D5') + (i % 2) * 2, .1, .045) for i in range(8)]
    elif k == 'split': add(fx, noiseb(.15, .08), t, 1.0, 0); note(t, M('B5'), .2, .06, -.4); note(t, M('D6'), .2, .06, .4)
    elif k == 'correct': add(fx, ding(.9) * .12, t, 1.0, 0); [note(t + .05 + i * .07, M(n), .1, .06) for i, n in enumerate(['G5', 'B5', 'D6', 'G6'])]
    elif k == 'bang': note(t, M('E6'), .1, .06); note(t + .12, M('E6'), .1, .06)
    elif k == 'yawn': add(chip, sq(hz(M('D5')), .6, .05, f1=hz(M('G4')), duty=.5), t, 1.0, 0)
    elif k == 'snore': add(fx, lp(noiseb(.5, .05, 100, 900), 700), t, 1.0, 0); note(t + .2, M('G4'), .3, .035, 0, .5)
    elif k == 'merge': add(fx, noiseb(.2, .07), t, 1.0, 0); [note(t + i * .06, M(n), .1, .05) for i, n in enumerate(['D6', 'B5', 'G5'])]
    elif k == 'bonk': add(fx, sq(220, .18, .07, f1=110, duty=.5), t, 1.0, 0); add(fx, noiseb(.06, .08, 300, 2000), t, 1.0, 0)
    elif k == 'downbeat': [note(t + i * .125, M(n), .1, .06) for i, n in enumerate(['G5', 'D6', 'G6'])]
# Spark's melody on the steps (one note per hop) and a lullaby at the end
for i, n in enumerate(['B5', 'A5', 'G5', 'D5', 'E5', 'D5', 'B4', 'G4']): note(OUT + .5 + i * .5, M(n), .4, .045, 0, .5)
# room tone, caret ticks before the band
room = lp(brown(DUR), 400); room = room / np.abs(room).max() * .012
for t in np.arange(.3, 3.8, .45): add(fx, hp(click(pitch=1.8, v=.5), 3000) * .03, t, 1.0, 0)
mix = music * .55 + chip + fx; mix += room[:N, None]
tt = np.arange(N) / SR
mix *= np.where((tt >= DROP0 + .05) & (tt < DROP1), .35, 1)[:, None]   # the drop before the promise
mix *= np.clip((DUR - tt) / 1.0, 0, 1)[:, None]
mix /= max(1.0, np.abs(mix).max() / .93)
os.makedirs(os.path.join(H, 'out'), exist_ok=True); sf.write(os.path.join(H, 'out', 'mix.wav'), mix.astype(np.float32), SR); print('mix ok')

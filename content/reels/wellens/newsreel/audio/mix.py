#!/usr/bin/env python3
"""Score + foley + the doctor's voice -> out/mix.wav. Everything reads timeline.json.
Run:  "$LIB/.venv/bin/python" audio/mix.py   (LIB = the lemo-opuscar library)

Music (original, no quotation of existing tunes), 184 BPM, held back under the voice:
(1) brass stab on the headline slam; (2) the band in F (tuba, banjo, brushed snare, muted trumpet) under the 1982
story; dead stop with a stab on the frozen question; projector only; (3) the band in D minor, no snare, walking tuba,
under the mechanism; dead stop on "the test you order..."; projector only; (4) the band in F, brighter (open
trumpet + clarinet), under the treatment; "da - DA!" on the last words."""
import json, os, sys
from pathlib import Path
import numpy as np, soundfile as sf, soxr
from scipy.ndimage import maximum_filter1d, uniform_filter1d

HERE = Path(__file__).resolve().parent.parent
LIB = Path(os.environ.get('LIB', '/root/lemo-opuscar'))
sys.path.insert(0, str(LIB))
from core.audio import sampler as S, pluck as PL
from core.audio.sfx import SR, add, bp, lp, hp, noise, norm, env_exp, t_, whoosh, thump, click, compress, limit

TL = json.loads((HERE / 'timeline.json').read_text())
H, DUR = TL['hits'], TL['dur']
B, BAR = TL['beat'], TL['bar']
S.seed(7)
N = int((DUR + .3) * SR)
M = S.midi
ev, plucks = [], []
def n(t, inst, p, d, v, pan=0, g=1.0): ev.append((t, inst, p, d, v, pan, g))

CH = {'F': ['F', 'A', 'C'], 'C7': ['C', 'E', 'G', 'Bb'], 'D7': ['D', 'F#', 'A', 'C'], 'G7': ['G', 'B', 'D', 'F'], 'Bb': ['Bb', 'D', 'F'],
      'Dm': ['D', 'F', 'A'], 'Gm': ['G', 'Bb', 'D'], 'A7': ['A', 'C#', 'E', 'G'], 'Bb7': ['Bb', 'D', 'F', 'Ab']}
ROOT = {'F': 'F2', 'C7': 'C2', 'D7': 'D2', 'G7': 'G1', 'Bb': 'Bb1', 'Dm': 'D2', 'Gm': 'G1', 'A7': 'A1', 'Bb7': 'Bb1'}
FIFTH = {'F': 'C2', 'C7': 'G1', 'D7': 'A1', 'G7': 'D2', 'Bb': 'F2', 'Dm': 'A1', 'Gm': 'D2', 'A7': 'E2', 'Bb7': 'F2'}
voicing = lambda ch, o: [f"{x}{o}" for x in CH[ch]]

def band_bar(t0, ch, snare=True, walk=False, g=1.0, t_end=None):
    T = lambda k: t0 + k * B
    if walk:   # walking tuba, four to the bar
        r = M(ROOT[ch]); for_ = [r, r + 3 if 'm' in ch else r + 4, r + 7, r + 5]
        for k, p in enumerate(for_):
            if t_end is None or T(k) < t_end: n(T(k), 'tuba_stac', p, .26, .8, -.05, .7 * g)
    else:
        n(T(0), 'tuba_stac', ROOT[ch], .3, .85, -.05, .7 * g)
        if t_end is None or T(2) < t_end: n(T(2), 'tuba_stac', FIFTH[ch], .3, .78, -.05, .7 * g)
    for k in range(4):
        if t_end is None or T(k) < t_end:
            plucks.append((T(k), 'banjo', voicing(ch, 4)[:3], .26, .75 if k % 2 else .55, .28 * g, -.35))
    if snare:
        for k in (1, 3):
            if t_end is None or T(k) < t_end: n(T(k), 'snare', 'on', None, .22, .15, .35 * g)
def bars_between(t0, t1):
    k = 0
    while t0 + k * BAR < t1 - .05: yield k, t0 + k * BAR; k += 1

# 1. the slam
T0 = H['paper_slam']
for p in ['C5', 'F5', 'A5']: n(T0, 'trumpet', p, .5, .85, 0, .45)
for p in ['F3', 'A3', 'C4']: n(T0, 'trombone', p, .5, .8, 0, .5)
n(T0, 'tuba_stac', 'F2', .4, .9); n(T0, 'crash', None, None, .7, 0, .6); n(T0, 'timpani', 'F2', .8, .85)
for k in range(6): n(.05 + k * .08, 'timpani', 'C2', .06, .25 + k * .08, 0, .6)   # roll into the slam

# 2. band in F under the 1982 story, stop on the freeze
PA = ['F', 'F', 'C7', 'C7', 'F', 'F', 'D7', 'G7', 'C7', 'C7', 'F', 'D7', 'Gm', 'C7', 'F', 'F', 'Bb', 'Bb', 'F', 'D7', 'G7', 'C7']
A0, A1 = T0 + 2 * B, H['freeze']
for k, t in bars_between(A0, A1): band_bar(t, PA[k % len(PA)], snare=k >= 2, t_end=A1)
MEL = [(0, 'A4', .75), (1.5, 'C5', .75), (2.5, 'D5', .4), (3, 'C5', .4), (3.5, 'A4', .4)]
MEL2 = [(0, 'G4', .75), (1.5, 'Bb4', .75), (2.5, 'A4', .4), (3, 'G4', .4), (3.5, 'E4', .4)]
for k, t in bars_between(A0, A1):
    if k % 4 in (0, 2) and 4 <= k:   # muted trumpet answers between the lines
        for b_, p, d in (MEL if k % 8 < 4 else MEL2):
            if t + b_ * B < A1: n(t + b_ * B, 'trumpet_mute', p, d * B, .7, -.15, .65)
for k in range(16): n(H['deal0'] + k * B * .5, 'woodblock', None, None, .45, .25, .25)   # the deal
TF = H['freeze']
n(TF, 'tuba_stac', 'D2', .3, .95)
for p in ['F#4', 'C5', 'D5']: n(TF, 'trumpet', p, .25, .9, 0, .5)
for p in ['D3', 'F#3', 'C4']: n(TF, 'trombone_stac', p, .2, .85, 0, .5)
n(TF, 'crash', None, None, .5, 0, .45)

# 3. band in D minor under the mechanism, stop on the button
PB = ['Dm', 'Dm', 'Gm', 'A7', 'Dm', 'Bb7', 'A7', 'A7']
B0, B1 = H['band2'], H['stop2']
for k, t in bars_between(B0, B1): band_bar(t, PB[k % len(PB)], snare=False, walk=True, g=.9, t_end=B1)
MB = [(0, 'F4', 1), (1, 'E4', .5), (1.5, 'D4', 1.5), (3, 'A3', 1)]
for k, t in bars_between(B0, B1):
    if k % 2 == 1:
        for b_, p, d in MB:
            if t + b_ * B < B1 - .1: n(t + b_ * B, 'clarinet', p, d * B, .55, .3, .5)
for p in ['D3', 'A3', 'D4', 'F4']: n(B1, 'trombone_stac', p, .25, .9, 0, .45)
n(B1, 'tuba_stac', 'D2', .3, .95); n(B1, 'timpani', 'D2', 1.4, .8)

# 4. band in F, brighter, under the treatment and the sign-off; "da - DA!"
PC = ['F', 'F', 'Bb', 'Bb', 'F', 'D7', 'G7', 'C7']
C0, C1 = H['band3'], H['da1'] - .02
for k, t in bars_between(C0, C1): band_bar(t, PC[k % len(PC)], snare=True, g=1.0, t_end=C1)
MC = {0: [(0, 'C5', .75), (1.5, 'F5', .75), (2.5, 'A5', .4), (3, 'G5', .4), (3.5, 'F5', .4)],
      2: [(0, 'D5', .75), (1.5, 'F5', .75), (2.5, 'Bb5', .4), (3, 'A5', .4), (3.5, 'F5', .4)],
      5: [(0, 'F#5', .75), (1.5, 'A5', .75), (2.5, 'C6', 1.0)],
      6: [(0, 'B5', .75), (1.5, 'G5', .75), (2.5, 'F5', .4), (3, 'E5', .4), (3.5, 'D5', .4)]}
for k, t in bars_between(C0, C1):
    for b_, p, d in MC.get(k % 8, []):
        if t + b_ * B < C1:
            n(t + b_ * B, 'trumpet', p, d * B, .75, -.15, .55); n(t + b_ * B, 'clarinet', M(p) - 9, d * B, .55, .35, .4)
h1, h2 = H['da1'], H['da2']
for p in ['E4', 'Bb4', 'G5']: n(h1, 'trumpet', p, .16, .8, 0, .5)
for p in ['C3', 'Bb3', 'E4']: n(h1, 'trombone_stac', p, .2, .8, 0, .5)
n(h1, 'tuba_stac', 'C2', .2, .85); n(h1, 'snare', 'on', None, .6, 0, .5)
for p in ['A5', 'C6', 'F5']: n(h2, 'trumpet', p, .9, .9, 0, .5)
for p in ['F3', 'A3', 'C4', 'F4']: n(h2, 'trombone', p, .9, .8, 0, .45)
n(h2, 'tuba_stac', 'F2', .6, .9); n(h2, 'timpani', 'F2', 1.0, .9); n(h2, 'crash', None, None, .8, 0, .7)

music = S.render(ev, dur=N / SR)
for t, pre, ps, d, v, g, pan in plucks:
    x = PL.strum(pre, ps, d, vel=v, spread=.012) if len(ps) > 1 else PL.pluck(pre, ps[0], d, v)
    add(music, x, t, g, pan)
music = S.room(music, size=.28, mix=.12)
tt = t_(N / SR)
def silence(a, b):   # dead stop: let the stab ring .5 s, then nothing but the projector
    i0, i1, r = int((a + .5) * SR), int(b * SR), int(.08 * SR)
    music[i0:i0 + r] *= np.linspace(1, 0, r)[:, None]; music[i0 + r:i1] = 0
silence(TF, B0 - .02); silence(B1, C0 - .02)
end = int((DUR - .05) * SR); music[end:] *= 0

# foley
fx = np.zeros((N, 2), np.float32)
def long_whoosh(d, v=1.0):
    tq = t_(d); out = np.zeros(len(tq)); nz = noise(d)
    for i in range(0, len(tq), 480):
        f = 400 + 2600 * (i / len(tq)) ** 1.6; hi = min(len(tq), i + 480)
        out[i:hi] = bp(nz[max(0, i - 2000):hi], f * .7, f * 1.4)[-(hi - i):]
    flutter = .55 + .45 * np.abs(np.sin(2 * np.pi * np.cumsum(3 + 9 * tq / d) / SR))
    return norm(out * flutter * (tq / d) ** 1.4) * v
def paper_slap(v=1.0): d = .25; return norm(bp(noise(d), 500, 6000) * env_exp(d, .03)) * v
def flap(v=1.0): d = .3; tq = t_(d); return norm(bp(noise(d), 800, 5000) * (np.abs(np.sin(2 * np.pi * 14 * tq)) ** 2) * env_exp(d, .1)) * v
def shutter(v=1.0):
    a = click(1.4, 1); out = np.zeros(int(.09 * SR)); out[:len(a)] += a[:len(out)]; b_ = click(1.1, .7)
    j = int(.045 * SR); out[j:j + len(b_)] += b_[:len(out) - j]; return norm(out) * v
def lead(d, v=1.0):
    x = bp(noise(d), 2500, 9000) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 31 * t_(d))))
    return norm(x * np.minimum(1, np.minimum(t_(d) / .02, (d - t_(d)) / .02))) * v
def stamp_snd(v=1.0): return norm(thump(1, 120) * .8 + np.pad(paper_slap(.6), (0, max(0, len(thump(1, 120)) - len(paper_slap(.6))))) [:len(thump(1, 120))] * .5) * v
def ticker(d, v=1.0):
    out = np.zeros(int(d * SR)); r = np.random.default_rng(3); t = 0
    while t < d - .03:
        c = click(1.8 + r.random() * .3, 1); i = int(t * SR); out[i:i + len(c)] += c[:len(out) - i]; t += r.choice([.045, .045, .09, .135])
    return norm(bp(out, 900, 6000)) * v
for a_, b_ in ((H['paper_fly'], H['paper_slam']), (H['paper2_fly'], H['paper2_slam'])):
    add(fx, long_whoosh(b_ - a_, .8), a_, .6); add(fx, thump(1, 85), b_, .7); add(fx, paper_slap(.8), b_, .75)
for k in ('clip_pain', 'clip_trop'): add(fx, shutter(.8), H[k], .4); add(fx, paper_slap(.6), H[k], .4)
for k in ('stamp_stopped', 'stamp_normal', 'stamp'): add(fx, stamp_snd(.9), H[k], .55)
add(fx, lead(.5, .7), H['ring_v2'], .35, -.1); add(fx, lead(.5, .7), H['ring_v3'], .35, .1)
for i in range(16): add(fx, shutter(.6), H['deal0'] + i * B * .5, .22, (i % 4 - 1.5) * .2)
for i in range(12): add(fx, lead(.08, .6), H['cross0'] + i * .08, .25, (i % 4 - 1.5) * .2)
for k, d in (('doc1', .3), ('ecg', .3), ('item', .3), ('road', .4)): add(fx, whoosh(d, .6), H[k] if k in H else 0, .35)
add(fx, thump(.8, 80), H['freeze'] + .12, .5)
add(fx, ticker(.45, .7), H['clot_in'], .25, -.2); add(fx, thump(.7, 60), H['clot_in'] + .45, .45)
add(fx, flap(.7), H['split'], .4)
add(fx, thump(.9, 75), H['order'] + .25, .6); add(fx, paper_slap(.6), H['order'] + .25, .55)
for k in ('ul1', 'ul2', 'ul3'): add(fx, lead(.4, .7), H[k], .3)
claw = (np.abs(np.sin(np.pi * 24 * tt)) ** 18)   # projector: sprocket clatter, motor hum, optical hiss
bed = bp(noise(N / SR), 1500, 5000) * claw * .5 + hp(lp(noise(N / SR), 260), 110) * .12 + hp(noise(N / SR), 5000) * .08
bed = norm(bed) * .05 * np.minimum(1, tt / .3)
fx[:, 0] += bed; fx[:, 1] += bed * .95

# the doctor's voice: clean (agreed with the user), already cut to film time by tools/prep.py
x, sr = sf.read(HERE / 'out' / 'voice.wav', dtype='float32')
x = soxr.resample(x, sr, SR) if sr != SR else x
x = compress(norm(x), thr=.35, ratio=2.5)
vo = np.zeros((N, 2), np.float32); L = min(N, len(x)); vo[:L, 0] = x[:L]; vo[:L, 1] = x[:L]

env = (np.abs(vo[:, 0]) > .03).astype(np.float32)
env = uniform_filter1d(maximum_filter1d(env, int(.2 * SR)), int(.12 * SR))
mus = music * (1 - .55 * env)[:, None]
for c in range(2):   # band colour: a little narrow and saturated, like a period orchestra
    y = bp(mus[:, c], 95, 7500, 2); y = y - .5 * lp(y, 150, 2); mus[:, c] = np.tanh(y * 1.4) / 1.4
    fx[:, c] = hp(fx[:, c], 55, 2)
def rms(a): return np.sqrt(np.mean(a ** 2) + 1e-12)
vm = np.abs(vo[:, 0]) > .03
gm = rms(vo[vm, 0]) / (rms(mus[vm, 0]) + 1e-9) / 10 ** (12 / 20)   # voice about 12 dB over the band where he speaks
mix = mus * gm + fx * .7 + vo
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
(HERE / 'out').mkdir(exist_ok=True)
sf.write(HERE / 'out' / 'mix.wav', mix[:int(DUR * SR)], SR)
db = lambda a: round(20 * np.log10(rms(a)), 1)
print('voice', db(vo[vm, 0]), '| band under voice', db(mus[vm, 0] * gm), '| band alone', db(mus[~vm, 0] * gm))
print(S.credits(sorted({e[1] for e in ev})))

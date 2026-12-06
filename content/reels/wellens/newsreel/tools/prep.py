"""raw/take.mp4 -> frames/f_<film frame>.jpg for the on-camera shots (newsreel base grade, one level set for the
whole take, cropped to the 1040x1600 gate) and out/voice.wav (the kept segments, cleaned, on film time)."""
import json, subprocess, numpy as np, soundfile as sf
from pathlib import Path
HERE = Path(__file__).resolve().parent.parent
TL = json.loads((HERE / 'timeline.json').read_text())
SRC = HERE / 'raw' / 'take.mp4'; FPS = 24; GW, GH = 1040, 1600
from PIL import Image
def frames(t, n):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.4f}', '-i', str(SRC), '-frames:v', str(n), '-vf', f'fps={FPS},scale=1440:2560,format=gray',
                          '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, 2560, 1440).astype(np.float32)
samp = np.concatenate([frames(t, 1)[0][::8, ::8].ravel() for t in np.linspace(1, 80, 12)])
lo, hi = np.percentile(samp, .6), np.percentile(samp, 99.6)
def grade(a):
    x = np.clip((a - lo) / (hi - lo), 0, 1); x = x + .18 * (x - .5) * (1 - np.abs(2 * x - 1)); return 14 + x * 224
def src(t):
    for c in TL['clips']:
        if c['t'] - 1e-6 <= t < c['t'] + c['dur'] + 1e-6: return c['src'] + t - c['t'], c
    c = TL['clips'][-1]; return c['src_end'], c
out = HERE / 'frames'; out.mkdir(exist_ok=True)
s = max(GW / 1440, GH / 2560)
for sh in TL['shots']:
    if sh['scene'] != 'doctor': continue
    f0, f1 = int(sh['t0'] * FPS), int(np.ceil(sh['t1'] * FPS)) + 1
    f = f0
    while f < f1:   # one run per clip
        ts, c = src(f / FPS); end = min(f1, int(np.ceil((c['t'] + c['dur']) * FPS)))
        run = frames(ts, max(1, end - f))
        for k, a in enumerate(run):
            im = Image.fromarray(grade(a).astype(np.uint8)).resize((round(1440 * s), round(2560 * s)), Image.LANCZOS)
            y0 = int((im.height - GH) * .45); im.crop((0, y0, GW, y0 + GH)).save(out / f'f_{f + k:05d}.jpg', quality=88)
        f += max(1, len(run))
print('frames', len(list(out.glob('f_*.jpg'))))
# voice: 48 kHz mono from the take, light denoise and level, then the kept segments end to end (8 ms fades)
SR = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(SRC), '-ac', '1', '-ar', str(SR),
                      '-af', 'highpass=f=75,afftdn=nr=10:nf=-50,acompressor=threshold=-24dB:ratio=3:attack=8:release=120:makeup=4',
                      '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32)
v = np.zeros(int(TL['dur'] * SR) + SR, np.float32); fd = int(.008 * SR)
for c in TL['clips']:
    seg = x[int(c['src'] * SR):int(c['src_end'] * SR)].copy()
    seg[:fd] *= np.linspace(0, 1, fd); seg[-fd:] *= np.linspace(1, 0, fd)
    i = int(c['t'] * SR); v[i:i + len(seg)] += seg
(HERE / 'out').mkdir(exist_ok=True)
sf.write(HERE / 'out' / 'voice.wav', v[:int(TL['dur'] * SR)], SR)
print('voice', round(len(v) / SR, 2))

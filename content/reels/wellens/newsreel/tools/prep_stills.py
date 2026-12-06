"""Base grade for the user's take (newsreel STYLE.md section 2): greyscale, one percentile stretch for the whole clip,
mild S-curve, output 14-238. Cropped to cover the 1040x1600 vertical gate."""
import subprocess, sys, numpy as np
from PIL import Image
from pathlib import Path
HERE = Path(__file__).resolve().parent.parent
SRC = HERE / 'raw' / 'take.mp4'
GW, GH = 1040, 1600
def frame(t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', str(SRC), '-frames:v', '1', '-vf', 'scale=1440:2560,format=gray',
                          '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(2560, 1440).astype(np.float32)
# one level set from frames sampled across the whole take
samp = np.concatenate([frame(t)[::8, ::8].ravel() for t in np.linspace(1, 80, 12)])
lo, hi = np.percentile(samp, .6), np.percentile(samp, 99.6)
def grade(a):
    x = np.clip((a - lo) / (hi - lo), 0, 1)
    x = x + .18 * (x - .5) * (1 - np.abs(2 * x - 1))
    return 14 + x * (238 - 14)
s = max(GW / 1440, GH / 2560)
for t in map(float, sys.argv[1:]):
    im = Image.fromarray(grade(frame(t)).astype(np.uint8)).resize((round(1440 * s), round(2560 * s)), Image.LANCZOS)
    y0 = int((im.height - GH) * .45)
    im.crop((0, y0, GW, y0 + GH)).save(HERE / 'assets' / f'take_{t:.1f}.jpg', quality=92)
print('levels', lo, hi)

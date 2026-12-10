"""Adds burned-in captions to the finished Urban Sketch reel (sketch patches: caption bottom-left; face: centred on chest)."""
import sys, json, subprocess, numpy as np
from PIL import Image
sys.path.insert(0, '/home/user/MedWise/heart-score-collage/src')
import captions as K
SC = '/tmp/claude-0/s/314972740964/scratchpad/'
F = '/home/user/MedWise/heart-score-urban-sketch/film/'
IN, OUT = sys.argv[1], sys.argv[2]
P = json.load(open(F + 'patches.json'))
CAP = K.Captions(SC + 'subs/sketch.json', F + 'fonts/Caveat.ttf', 76, (40, 32, 26), (250, 245, 232, 245), (176, 58, 46))
def draw(img, t):
    sk = any(a <= t < b for a, b in P)
    return CAP.draw(img, t, 330 if sk else 540, 1460 if sk else 1290)
if sys.argv[3:] and sys.argv[3] == 'stills':
    for t in map(float, sys.argv[4:]):
        fr = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', IN, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        draw(Image.fromarray(np.frombuffer(fr, np.uint8).reshape(1920, 1080, 3)), t).save(OUT + f'_{t}.jpg', quality=88)
    sys.exit()
A = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', IN, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-', '-i', IN,
    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
N = 1080 * 1920 * 3; i = 0
while True:
    fa = A.stdout.read(N)
    if len(fa) < N: break
    enc.stdin.write(draw(Image.fromarray(np.frombuffer(fa, np.uint8).reshape(1920, 1080, 3)), i / 30).tobytes()); i += 1
    if i % 300 == 0: print(i, flush=True)
enc.stdin.close(); enc.wait(); print('frames', i)

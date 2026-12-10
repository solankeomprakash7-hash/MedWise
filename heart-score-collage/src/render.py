import sys, json, subprocess, numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, '/home/user/MedWise/heart-score-collage/src'); sys.path.insert(0, '/tmp/claude-0/s/314972740964/scratchpad')
SC = '/tmp/claude-0/s/314972740964/scratchpad/'
import collage as C, comp, captions as K
EDL = json.load(open('/home/user/MedWise/heart-score-collage/src/edl.json'))
FONT = '/root/lemo-opuscar/styles/vintage-collage/demo/fonts/CourierPrime-Bold.ttf'
CAP = K.Captions(SC + 'subs/cut.json', FONT, 54, (34, 28, 23), (246, 238, 219, 245), (198, 95, 58))
def to_orig(tout):
    te = tout * EDL['speed']
    for a, b, t0 in EDL['pieces']:
        if te < t0 + (b - a): return a + max(0, te - t0)
    a, b, t0 = EDL['pieces'][-1]; return b
SC = '/tmp/claude-0/s/314972740964/scratchpad/'
SCENES = C.build()
def scene_at(t):
    for a, b, bg, P in SCENES:
        if a <= t < b: return bg, P, a
def frame(t, face, tout=None):
    img = scene_frame(t, face)
    if tout is None: return img
    return CAP.draw(img, tout, 330 if scene_at(t) else 540, 1460 if scene_at(t) else 1290)
def scene_frame(t, face):
    s = scene_at(t)
    if not s: return Image.fromarray(face)
    bg, P, a = s; can = bg.copy()
    for p in P: p.draw(can, t)
    if a == 60.6: C.growing(can, t)
    im, al, border = comp.cutout(face, True); w, h = im.size
    x, y = 1080 - w + 40, 1920 - h + int(h * .07)
    sh = border.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .4))
    can.paste((40, 30, 20, 255), (x + 9, y + 12), sh)
    can.paste((246, 238, 219, 255), (x, y), border); can.paste(im, (x, y), al)
    return can.convert('RGB')
if __name__ == '__main__':
    if sys.argv[1] == 'vstills':
        for tout in map(float, sys.argv[2:]):
            fr = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(tout), '-i', SC + 'col/face_cut.mp4', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
            comp.prev[0] = None
            frame(to_orig(tout), np.frombuffer(fr, np.uint8).reshape(1920, 1080, 3), tout).save(SC + f'col/v_{tout}.jpg', quality=88)
    elif sys.argv[1] == 'stills':
        for to in map(float, sys.argv[2:]):
            fr = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(to), '-i', SC + 'drive/f.bin', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
            comp.prev[0] = None
            frame(to, np.frombuffer(fr, np.uint8).reshape(1920, 1080, 3)).save(SC + f'col/s_{to}.jpg', quality=88)
    else:
        OUT = sys.argv[2]
        A = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SC + 'col/face_cut.mp4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-', '-i', SC + 'col/face_cut.mp4',
            '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
        N = 1080 * 1920 * 3; i = 0; was = None
        while True:
            fa = A.stdout.read(N)
            if len(fa) < N: break
            tout = i / 30; t = to_orig(tout); s = scene_at(t)
            if s is not None and was is None: comp.prev[0] = None
            enc.stdin.write(frame(t, np.frombuffer(fa, np.uint8).reshape(1920, 1080, 3), tout).tobytes())
            was = s; i += 1
            if i % 300 == 0: print(i, flush=True)
        enc.stdin.close(); enc.wait(); print('frames', i)

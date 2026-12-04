# Builds composition/assets/clips/zoom.webm: the same tablet recording as build-tablet.py, with the same timing, but
# magnified onto the two things that matter: the heart (front view + cross-section) on top and the lead trace below.
# Run from brag-output/. Crops come from the lab's #stFigF/#stFigX and #stTrace rectangles logged during recording.
import subprocess, json
from PIL import Image, ImageDraw
TM = json.load(open('composition/assets/lab-timing.json'))
A, Z = TM['A'], TM['Z']
pieces = TM['pieces']                  # (recording in-point, duration)
HX, HY, HW, HH = TM['heart']           # heart panels
TX, TY, TW, TH = TM['trace']           # trace box
GH = (40, 540, 1000, round(1000 * HH / HW)); GT = (40, 1112, 1000, round(1000 * TH / TW))  # where they go in the 1080x1920 frame
f = []
for i, (s, d) in enumerate(pieces):
    f.append(f'[0:v]trim=start={s:.3f}:duration={d:.3f},setpts=PTS-STARTPTS,fps=30,split[a{i}][b{i}]')
    f.append(f'[a{i}]crop={HW}:{HH}:{HX}:{HY},scale={GH[2]}:{GH[3]}:flags=lanczos,format=yuva420p[h{i}]')
    f.append(f'[b{i}]crop={TW}:{TH}:{TX}:{TY},scale={GT[2]}:{GT[3]}:flags=lanczos,format=yuva420p[t{i}]')
    f.append(f'[h{i}][mh{i}]alphamerge[hm{i}]'); f.append(f'[t{i}][mt{i}]alphamerge[tm{i}]')
    f.append(f'color=black@0:s=1080x1920:r=30:d={d:.3f},format=yuva420p[c{i}]')
    f.append(f'[c{i}][hm{i}]overlay={GH[0]}:{GH[1]}:shortest=1[o{i}]'); f.append(f'[o{i}][tm{i}]overlay={GT[0]}:{GT[1]}:shortest=1,format=yuva420p[p{i}]')
    f.append(f'[1:v]format=gray,scale={GH[2]}:{GH[3]},split=1[mh{i}]' if False else '')
f = [x for x in f if x]
for n, (w, h) in (('heart', GH[2:]), ('trace', GT[2:])):
    mk = Image.new('L', (w, h), 0); ImageDraw.Draw(mk).rounded_rectangle([0, 0, w - 1, h - 1], radius=24, fill=255); mk.save(f'work/zoom-mask-{n}.png')
masks = []
for i in range(len(pieces)):
    masks += [f'[{1 + 2 * i}:v]format=gray[mh{i}]', f'[{2 + 2 * i}:v]format=gray[mt{i}]']
f = masks + f + ['[p0][p1]concat=n=2:v=1:a=0,format=yuva420p[out]']
inp = ['-i', 'work/rec-tab/lab.webm']
for i in range(len(pieces)): inp += ['-loop', '1', '-i', 'work/zoom-mask-heart.png', '-loop', '1', '-i', 'work/zoom-mask-trace.png']
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', ';'.join(f), '-map', '[out]', '-t', f'{Z - A:.3f}',
  '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '22', '-deadline', 'good', '-cpu-used', '5', '-row-mt', '1',
  '-auto-alt-ref', '0', '-metadata:s:v:0', 'alpha_mode=1', 'composition/assets/clips/zoom.webm'], check=True)

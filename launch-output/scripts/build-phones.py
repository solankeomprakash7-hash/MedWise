# Builds composition/assets/clips/phones.webm: three real phone recordings of MedWise ECG side by side on a
# transparent 1920x1080 frame - find your level (placement), read a real 12-lead step by step (drill), and the
# 30-second emergency drill. The app header is cropped off each screen. Source clips: ../brag-output/work/*.webm
# (app in the top-left 390x844 of a 780x1688 frame, recorded with ../brag-output/scripts/record-app.cjs). Length: the path scene. Run from launch-output/.
import subprocess, json
from PIL import Image, ImageDraw
T = json.load(open('work/timeline.json'))['T']; D = round(T['F'] - T['E'], 3)
SRC = '../brag-output/work'; CLIPS = [('placement', 2.2), ('drill', 5.0), ('emergency', 2.2)]   # past the splash; drill past the weekly-quota line
HEAD = 62                                     # app header height (logo, search, account buttons)
CW, CH = 390, 844                             # the app fills only the top-left 390x844 of each 780x1688 recording
SW, SH = 310, round(310 * (CH - HEAD) / CW / 2) * 2   # screen size in the frame
BZ = 14                                       # bezel thickness
X0, GAP, Y = 720, 40, (1080 - SH) // 2
xs = [X0 + i * (SW + 2 * BZ + GAP) for i in range(3)]
W, H = 1920, 1080
bez = Image.new('RGBA', (W, H), (0, 0, 0, 0)); g = ImageDraw.Draw(bez)
for x in xs:
    g.rounded_rectangle([x - BZ, Y - BZ, x + SW + BZ, Y + SH + BZ], radius=46, fill=(8, 9, 26, 255), outline=(255, 255, 255, 40), width=2)
bez.save('work/phones-bezel.png')
mk = Image.new('L', (SW, SH), 0); ImageDraw.Draw(mk).rounded_rectangle([0, 0, SW - 1, SH - 1], radius=34, fill=255); mk.save('work/m-phone.png')
inp = ['-loop', '1', '-i', 'work/phones-bezel.png', '-loop', '1', '-i', 'work/m-phone.png']
f = [f'[0:v]format=yuva420p,trim=duration={D:.3f},fps=30[bg0]', '[1:v]format=gray,split=3[k0][k1][k2]']
for i, (n, s) in enumerate(CLIPS):
    inp += ['-i', f'{SRC}/{n}.webm']
    f.append(f'[{i + 2}:v]trim=start={s},setpts=PTS-STARTPTS,fps=30,crop={CW}:{CH - HEAD}:0:{HEAD},scale={SW}:{SH}:flags=lanczos,'
             f'tpad=stop_mode=clone:stop_duration={D:.3f},trim=duration={D:.3f},format=yuva420p[s{i}]')
    f.append(f'[s{i}][k{i}]alphamerge[sm{i}]')
    f.append(f'[bg{i}][sm{i}]overlay={xs[i]}:{Y}[bg{i + 1}]')
f.append('[bg3]format=yuva420p[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', ';'.join(f), '-map', '[out]', '-t', f'{D:.3f}',
  '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '24', '-deadline', 'good', '-cpu-used', '5', '-row-mt', '1',
  '-auto-alt-ref', '0', '-metadata:s:v:0', 'alpha_mode=1', 'composition/assets/clips/phones.webm'], check=True)
json.dump({'xs': xs, 'y': Y, 'sw': SW, 'sh': SH, 'bz': BZ}, open('work/phones-layout.json', 'w'))
print('phones', D, xs, Y, SW, SH)

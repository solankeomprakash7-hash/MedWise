# Builds the lab footage for the 16:9 film from work/rec/warp.webm (record-warp.cjs) and work/timeline.json:
#   composition/assets/clips/tablet.webm - the whole iPad screen, rounded, centred on a transparent 1920x1080 frame
#   composition/assets/clips/lab.webm    - the heart (front view + cross-section) and the lead trace, magnified,
#                                          on the left of a transparent 1920x1080 frame; labels go on the right
# Both start at film time T['C'] and run to T['D_END']. Two pieces of the recording: the normal beat, then the STEMI
# beat; the cut falls during the bridge, when a card covers the panels. Run from launch-output/.
import subprocess, json
from PIL import Image, ImageDraw
TL = json.load(open('work/timeline.json'))['T']; R = json.load(open('work/rec/warp.json'))
m, r = R['marks'], R['rects']['normal']; assert r['#stTrace'] == R['rects']['stemi']['#stTrace'], 'layout moved'
C, NB, SB, END = TL['C'], TL['NB'], TL['SB'], TL['D_END']
X = round(SB - 1.2, 3)                                  # the cut, under the bridge card
pieces = [(round(C - NB + m['normal'], 3), round(X - C, 3)), (round(X - SB + m['stemi'], 3), round(END - X, 3))]
assert pieces[0][0] > m['scroll'] + 2.7, ('tablet lead-in starts before the scroll settles', pieces)
fx, fy = r['#stFigF'][:2]; xx2, xy2 = r['#stFigX'][2:]; tr = r['#stTrace']
HX, HY, HW, HH = fx - 7, fy - 6, xx2 - fx + 14, xy2 - fy + 12
TX, TY, TW, TH = tr[0] - 8, tr[1] - 2, tr[2] - tr[0] + 16, tr[3] - tr[1] + 4
GW = 980; GH = (90, 80, GW, round(GW * HH / HW / 2) * 2); GT = (90, 80 + GH[3] + 26, GW, round(GW * TH / TW / 2) * 2)
SW, SH = 590, 850; SX, SY = (1920 - SW) // 2, 115     # the whole screen inside the tablet
json.dump({'GH': GH, 'GT': GT, 'screen': [SX, SY, SW, SH], 'X': X}, open('work/lab-layout.json', 'w'))
def mask(name, w, h, rad):
    mk = Image.new('L', (w, h), 0); ImageDraw.Draw(mk).rounded_rectangle([0, 0, w - 1, h - 1], radius=rad, fill=255); mk.save(f'work/{name}.png')
mask('m-heart', *GH[2:], 22); mask('m-trace', *GT[2:], 22); mask('m-screen', SW, SH, 30)
VP9 = ['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '24', '-deadline', 'good', '-cpu-used', '5', '-row-mt', '1',
       '-auto-alt-ref', '0', '-metadata:s:v:0', 'alpha_mode=1']
trim = lambda i, s, d: f'[0:v]trim=start={s:.3f}:duration={d:.3f},setpts=PTS-STARTPTS,fps=30'
# lab: heart + trace
f = ['[1:v]format=gray,split=2[mh0][mh1]', '[2:v]format=gray,split=2[mt0][mt1]']
for i, (s, d) in enumerate(pieces):
    f.append(trim(i, s, d) + f',split[a{i}][b{i}]')
    f.append(f'[a{i}]crop={HW}:{HH}:{HX}:{HY},scale={GH[2]}:{GH[3]}:flags=lanczos,format=yuva420p[h{i}]')
    f.append(f'[b{i}]crop={TW}:{TH}:{TX}:{TY},scale={GT[2]}:{GT[3]}:flags=lanczos,format=yuva420p[t{i}]')
    f.append(f'[h{i}][mh{i}]alphamerge[hm{i}]'); f.append(f'[t{i}][mt{i}]alphamerge[tm{i}]')
    f.append(f'color=black@0:s=1920x1080:r=30:d={d:.3f},format=yuva420p[c{i}]')
    f.append(f'[c{i}][hm{i}]overlay={GH[0]}:{GH[1]}:shortest=1[o{i}]'); f.append(f'[o{i}][tm{i}]overlay={GT[0]}:{GT[1]}:shortest=1,format=yuva420p[p{i}]')
f.append('[p0][p1]concat=n=2:v=1:a=0,format=yuva420p[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'work/rec/warp.webm', '-loop', '1', '-i', 'work/m-heart.png', '-loop', '1', '-i', 'work/m-trace.png',
  '-filter_complex', ';'.join(f), '-map', '[out]', '-t', f'{END - C:.3f}', *VP9, 'composition/assets/clips/lab.webm'], check=True)
# tablet: only the first piece is ever visible (it dissolves into the zoom), so build just the lead-in
TD = round(TL['ZIN'] + 1.0 - C, 3)
f = [trim(0, pieces[0][0], TD) + f',scale={SW}:{SH}:flags=lanczos,setsar=1,format=yuva420p[sc0]', '[1:v]format=gray[m]', '[sc0][m]alphamerge[sc]',
     f'[sc]pad=1920:1080:{SX}:{SY}:color=black@0,format=yuva420p[out]']
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'work/rec/warp.webm', '-loop', '1', '-i', 'work/m-screen.png',
  '-filter_complex', ';'.join(f), '-map', '[out]', '-t', f'{TD:.3f}', *VP9, 'composition/assets/clips/tablet.webm'], check=True)
print('pieces', pieces, 'X', X, 'GH', GH, 'GT', GT)

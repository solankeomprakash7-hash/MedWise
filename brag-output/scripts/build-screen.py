# Builds composition/assets/clips/screen.webm from the app recordings in work/rec2/ (made by scripts/record-app.cjs).
# scenes, masked to the rounded screen and placed on a transparent 1080x1920 frame. Run from brag-output/.
import subprocess
B = lambda n: round(0.267 + 2.1825 * n, 3)
C = [B(5), B(7), B(12), B(15), B(18), B(20)]
SRC = [('roles', 4.4), ('wavep', 3.0), ('drill', 1.8), ('emergency', 2.4), ('learn', 7.6)]  # recording, in-point (s)
inp, f = [], []
for i, (n, ss) in enumerate(SRC):
    inp += ['-i', f'work/rec2/{n}.webm']
    f.append(f'[{i}:v]trim=start={ss}:duration={C[i+1]-C[i]:.4f},setpts=PTS-STARTPTS,fps=30,scale=472:1022,setsar=1[v{i}]')
inp += ['-loop', '1', '-i', 'scripts/screen-mask.png']
f.append(''.join(f'[v{i}]' for i in range(len(SRC))) + f'concat=n={len(SRC)}:v=1:a=0,format=yuva420p[cat]')
f.append(f'[{len(SRC)}:v]format=gray,scale=472:1022[m]')
f.append('[cat][m]alphamerge[sc]')
f.append('[sc]pad=1080:1920:304:554:color=black@0,format=yuva420p[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', ';'.join(f), '-map', '[out]', '-t', f'{C[-1]-C[0]:.3f}',
  '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '22', '-deadline', 'good', '-cpu-used', '5', '-row-mt', '1',
  '-auto-alt-ref', '0', '-metadata:s:v:0', 'alpha_mode=1', 'composition/assets/clips/screen.webm'], check=True)

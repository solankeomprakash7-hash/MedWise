# Builds composition/assets/clips/tablet.webm from work/rec-tab/lab.webm (scripts/record-tablet.cjs): the iPad recording
# scaled to the tablet screen (720x1036), rounded, on a transparent 1080x1920 frame. Run from brag-output/.
# Two pieces, so the beats land on the music; the cut falls while the STEMI beat is held paused, so it cannot be seen.
# Offsets, cut and pieces come from composition/assets/lab-timing.json (scripts/timing.py).
import subprocess, json
TM = json.load(open('composition/assets/lab-timing.json'))
A, Z = TM['A'], TM['Z']
pieces = TM['pieces']  # (recording in-point, duration)
f = [f'[0:v]trim=start={s:.3f}:duration={d:.3f},setpts=PTS-STARTPTS,fps=30,scale=720:1036:flags=lanczos,setsar=1[p{i}]' for i, (s, d) in enumerate(pieces)]
f += ['[p0][p1]concat=n=2:v=1:a=0,format=yuva420p[cat]', '[1:v]format=gray,scale=720:1036[m]', '[cat][m]alphamerge[sc]',
      '[sc]pad=1080:1920:180:584:color=black@0,format=yuva420p[out]']
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'work/rec-tab/lab.webm', '-loop', '1', '-i', 'scripts/tablet-mask.png',
  '-filter_complex', ';'.join(f), '-map', '[out]', '-t', f'{Z - A:.3f}', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0',
  '-crf', '22', '-deadline', 'good', '-cpu-used', '5', '-row-mt', '1', '-auto-alt-ref', '0', '-metadata:s:v:0', 'alpha_mode=1',
  'composition/assets/clips/tablet.webm'], check=True)

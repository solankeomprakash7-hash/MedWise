# Mixes the launch film's soundtrack from work/timeline.json: the narration lines at their planned times over the
# "Inspiring Piano" bed, cut so its climax lands on the return to 03:07 AM, ducked under the voice, then loudness
# normalised to -16 LUFS. Writes composition/assets/audio/mix.mp3. Run from launch-output/.
import json, subprocess
TL = json.load(open('work/timeline.json')); T, at = TL['T'], TL['say']; M = T['MUSIC']; END = T['END']
MUS = 'work/music/inspiring-piano.mp3'
x1, x2 = 1.5, 2.0                                    # crossfade lengths at the two music cuts
s1 = M['s1_end']                                     # film time of the first cut = music time (section 1 starts at 0)
g = M['g_xfade']                                     # film time of the second cut
f = [f'[0:a]atrim=0:{s1 + x1 / 2:.3f},asetpts=PTS-STARTPTS[m1]',
     f'[0:a]atrim={M["s2_in"] - x1 / 2:.3f}:{M["s2_in"] + (g - s1) + x2 / 2:.3f},asetpts=PTS-STARTPTS[m2]',
     f'[0:a]atrim={M["s3_in"] - x2 / 2:.3f},asetpts=PTS-STARTPTS[m3]',
     f'[m1][m2]acrossfade=d={x1}:c1=tri:c2=tri[m12]', f'[m12][m3]acrossfade=d={x2}:c1=tri:c2=tri[mall]',
     f'[mall]atrim=0:{END:.3f},afade=t=in:d=1.2,afade=t=out:st={END - 3.0:.3f}:d=3.0,volume=0.9,aresample=48000,aformat=channel_layouts=stereo[mus]']
inp = ['-i', MUS]
for i, (n, t) in enumerate(sorted(at.items(), key=lambda kv: kv[1])):
    inp += ['-i', f'work/vo/{n}.wav']
    f.append(f'[{i + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(t * 1000)}|{int(t * 1000)},apad=whole_dur={END:.3f}[v{i}]')
n = len(at)
f.append(''.join(f'[v{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0,volume=1.6,atrim=0:{END:.3f},asplit=2[vo][key]')
f.append('[mus][key]sidechaincompress=threshold=0.03:ratio=6:attack=60:release=450:makeup=1[duck]')
f.append(f'[duck][vo]amix=inputs=2:normalize=0,atrim=0:{END:.3f}[pre]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex', ';'.join(f), '-map', '[pre]', '-ar', '48000', 'work/mix-pre.wav'], check=True)
# two-pass loudness normalisation to -16 LUFS, -1.5 dBTP
import re
o = subprocess.run(['ffmpeg', '-i', 'work/mix-pre.wav', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(o[o.rindex('{'):o.rindex('}') + 1])
ln = f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'work/mix-pre.wav', '-af', ln, '-ar', '48000', '-b:a', '320k', 'composition/assets/audio/mix.mp3'], check=True)
print('mixed', END, 's')

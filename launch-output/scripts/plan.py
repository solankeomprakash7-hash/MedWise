# Plans the MedWise ECG launch film (16:9) from the narration itself: reads each voice line's real duration and places
# every line, scene boundary and lab beat phase around it, so picture follows voice. Writes:
#   work/timeline.json  - film times of every line and scene, plus the music splice points
#   work/sched.json     - the time-warp schedule for ../../brag-output/scripts/record-warp.cjs (beat phases per line)
# Run from launch-output/:  python3 scripts/plan.py
import json, subprocess, os
VO = 'work/vo'
def dur(n):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{VO}/{n}.wav']).decode())
d = {f'L{i:02d}': round(dur(f'L{i:02d}'), 3) for i in range(1, 19)}
at, T = {}, {}
def say(n, t):
    at[n] = round(t, 3); return round(t + d[n], 3)
# A cold open: 03:07 AM, the unreadable ECG
T['A'] = 0.0
e = say('L01', 0.9); e = say('L02', e + 0.5); T['B'] = round(e + 1.0, 3)
# B rewind to one flat line
e = say('L03', T['B'] + 0.3); T['C'] = round(e + 0.9, 3)
# C the lab: tablet, zoom into heart + trace, the normal beat drawn phase by phase under its line
T['ZIN'] = round(T['C'] + 2.0, 3); NB = round(T['C'] + 3.4, 3); T['NB'] = NB
normal = [[19, d['L04'] + 0.35, 'L04'], [103, d['L05'] + 0.4, 'L05'], [162, d['L06'] + 0.4, 'L06'], [262, d['L07'] + 0.4, 'L07'],
          [380, 2.2, None], [550, d['L08'] + 0.4, 'L08'], [895, d['L09'] + 0.9, 'L09']]
t, ph, prev = NB, {}, 0
for to, s, n in normal:                       # ph[b] = film time the beat reaches b ms (the start of that phase)
    if n: say(n, t)
    ph[prev] = round(t, 3); t += s; prev = to
NE = round(t, 3); T['NE'] = NE
T['PH_N'] = {'SA': NB, 'P': ph[19], 'PR': ph[103], 'QRS': ph[162], 'ST': ph[262], 'T': ph[380], 'REST': ph[550]}
# bridge: "Once you know normal, abnormal makes sense." over a dimmed panel, then the STEMI beat
e = say('L10', NE + 0.4); SB = round(e + 0.6, 3); T['SB'] = SB
stemi = [[262, round(d['L11'] * 0.7, 3)], [433, 2.6], [895, 1.6]]
say('L11', SB)
T['PH_S'] = {'QRS': round(SB + stemi[0][1] * (161 / 262), 3), 'ST': round(SB + stemi[0][1], 3), 'T': round(SB + stemi[0][1] + stemi[1][1], 3)}
T['D_END'] = round(SB + sum(s for _, s in stemi) + 0.8, 3)
# E the path: levels on the phone
T['E'] = T['D_END']
e = say('L12', T['E'] + 0.5); e = say('L13', e + 0.4); e = say('L14', e + 0.4); T['F'] = round(e + 1.0, 3)
# F the return: 03:07 AM, same ECG, now read (music climax lands here)
e = say('L15', T['F'] + 0.6); e = say('L16', e + 0.5); e = say('L17', e + 0.5); T['G'] = round(e + 1.6, 3)
# G outro
e = say('L18', T['G'] + 0.6); T['END'] = round(e + 4.2, 3)
# music: "Inspiring Piano" (NastelBom, Pixabay). Climax hit at 102.35 s lands on F; 18 s (6 bars) of build before it.
CLIMAX, BAR = 102.35, 3.0
T['MUSIC'] = {'s1_end': round(T['F'] - 6 * BAR, 3), 's2_in': round(CLIMAX - 6 * BAR, 3), 'g_xfade': round(T['G'] - 0.6, 3), 's3_in': 148.4}
out = {'durations': d, 'say': at, 'T': T}
os.makedirs('work', exist_ok=True)
json.dump(out, open('work/timeline.json', 'w'), indent=1)
json.dump({'normal': [[a, round(s, 3)] for a, s, _ in normal], 'stemi': stemi}, open('work/sched.json', 'w'))
print(json.dumps(T, indent=1)); print('total', T['END'])

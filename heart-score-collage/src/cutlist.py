"""Tight cut of the original recording: drops fumbles and squeezes every pause."""
import json, subprocess, sys
SC = '/tmp/claude-0/s/314972740964/scratchpad/'
W = json.load(open(SC + 'drive/words.json'))
# kept sentences, original time (start of first word, end after last word)
KEEPS = [(0.5, 12.9),     # hook + patient
         (12.85, 19.98),  # antacids, NSAIDs ... chest pain again
         (21.6, 50.7),    # ECG normal ... total of 5, moderate risk
         (54.6, 56.9),    # so we don't send home without more testing
         (58.7, 75.9),    # the evidence ... 99%
         (76.5, 84.2),    # admitted, NSTEMI, angiogram
         (85.4, 93.6),    # normal ECG + troponin doesn't rule out ischaemia
         (104.0, 115.3),  # HEART score is one tool ... cardiac workup
         (116.1, 123.6)]  # CTA
GAP, TAIL, HEAD = 99, 0.2, 0.15   # pauses are cut on audio silence below, not on word timings
def pieces():
    out = []
    for a, b in KEEPS:
        ws = [w for w in W if a - 0.05 <= w[0] < b]
        cur = [max(a, ws[0][0] - HEAD), None]
        for i, w in enumerate(ws):
            if i + 1 < len(ws) and ws[i + 1][0] - w[1] > GAP:
                cur[1] = min(ws[i + 1][0] - 0.1, w[1] + TAIL); out.append(cur); cur = [ws[i + 1][0] - HEAD, None]
        cur[1] = min(b, ws[-1][1] + 0.3); out.append(cur)
    # second pass: squeeze any silence the word timings missed (ffmpeg silencedetect)
    sil = [tuple(map(float, l.split())) for l in open(SC + 'subs/sil.txt') if len(l.split()) == 2]
    res = []
    for a, b in out:
        cur = a
        for s, e in sil:
            if e - s > 0.26 and cur < s + 0.1 and e - 0.13 < b:
                res.append([cur, s + 0.1]); cur = e - 0.13
        res.append([cur, b])
    out = [x for x in res if x[1] - x[0] > 0.05]
    t = 0; edl = []
    for a, b in out: edl.append([round(a, 3), round(b, 3), round(t, 3)]); t += b - a
    return edl, t
if __name__ == '__main__':
    edl, dur = pieces()
    json.dump({'pieces': edl, 'dur': round(dur, 3), 'speed': 1.2}, open(sys.argv[1], 'w'))
    print(len(edl), 'pieces', round(dur, 1), 's ->', round(dur / 1.2, 1), 's at 1.2x')
    f = []
    for i, (a, b, _) in enumerate(edl):
        f.append(f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={b-a-0.015:.3f}:d=0.015[a{i}]')
    f.append(''.join(f'[v{i}][a{i}]' for i in range(len(edl))) + f'concat=n={len(edl)}:v=1:a=1[cv][ca];[cv]setpts=PTS/1.2,fps=30[v];[ca]atempo=1.2[a]')
    open(SC + 'col/cut.ff', 'w').write(';\n'.join(f))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SC + 'drive/f.bin', '-filter_complex_script', SC + 'col/cut.ff', '-map', '[v]', '-map', '[a]',
                    '-c:v', 'libx264', '-preset', 'fast', '-crf', '16', '-c:a', 'aac', '-b:a', '192k', SC + 'col/face_cut.mp4'], check=True)

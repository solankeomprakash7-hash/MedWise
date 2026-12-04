# Reads work/rec-tab/lab.json (from record-tablet.cjs) and writes composition/assets/lab-timing.json: how the recording
# maps onto the video, where to cut, what to crop, and when each phase happens in video time. Run from brag-output/.
import json
B = lambda n: round(0.267 + 2.1825 * n, 3)
d = json.load(open('work/rec-tab/lab.json')); m = d['marks']; ph = d['phases']
A, Z = B(2), B(16)
off1 = round(B(4) + 0.3 - m['normal'], 3)       # normal beat starts playing 0.3 s after bar 4
off2 = round(24.657 - m['stemi'], 3)            # STEMI beat starts playing at 24.657 s
lo, hi = m['stemi'] - 1.4 + off2, m['stemi'] + off1   # both pieces show the paused STEMI frame between these
X = round((lo + hi) / 2, 3); assert lo < hi, (lo, hi)
def first(after, pred):
    return next(p['t'] for p in ph if p['t'] >= after and pred(p))
n0, s0 = m['normal'], m['stemi']
t = {'NP': first(n0, lambda p: p['wave'] == 'P') + off1, 'NAV': first(n0, lambda p: p['label'].startswith('AV node')) + off1,
     'NQRS': first(n0, lambda p: p['wave'] == 'QRS') + off1, 'NST': first(n0, lambda p: p['wave'] == 'ST') + off1,
     'NT': first(n0, lambda p: p['wave'] == 'T') + off1}
t['NEND'] = first(t['NT'] - off1, lambda p: p['badge'] == 'At rest') + off1
t.update({'SQRS': first(s0, lambda p: p['wave'] == 'QRS') + off2, 'SINJ': first(s0, lambda p: p['badge'] == 'Injury current') + off2,
          'ST_': first(s0, lambda p: p['wave'] == 'T') + off2})
r = d['rects']['normal']; assert r == d['rects']['stemi'], 'layout moved between the beats'
fx, fy = r['#stFigF'][0], r['#stFigF'][1]; xx2, xy2 = r['#stFigX'][2], r['#stFigX'][3]; tr = r['#stTrace']
out = {'A': A, 'Z': Z, 'X': X, 'pieces': [[round(A - off1, 3), round(X - A, 3)], [round(X - off2, 3), round(Z - X, 3)]],
       'heart': [fx - 7, fy - 6, xx2 - fx + 14, xy2 - fy + 12], 'trace': [tr[0] - 8, tr[1] - 2, tr[2] - tr[0] + 16, tr[3] - tr[1] + 4],
       'phases': {k: round(v, 3) for k, v in t.items()}}
json.dump(out, open('composition/assets/lab-timing.json', 'w'), indent=1); print(json.dumps(out))

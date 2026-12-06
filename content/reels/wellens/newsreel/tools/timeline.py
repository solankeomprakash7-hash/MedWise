"""The one clock: edit list (source -> film time), words, subtitle cues, shots and hits -> timeline.json.
Every other part (page, prep, mix, srt) reads timeline.json."""
import json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent.parent

# kept segments of the user's take (source seconds), cut points checked on the audio envelope
EDL = [(0.66, 4.38), (4.90, 10.20), (10.58, 17.86), (18.88, 26.84), (38.98, 41.82), (42.36, 44.56),
       (45.02, 47.94), (48.16, 50.36), (50.78, 52.94), (53.26, 59.66), (60.38, 64.14),
       (68.60, 74.84), (76.06, 82.30)]
clips, o = [], 0.0
for a, b in EDL:
    clips.append({'src': a, 'src_end': b, 't': round(o, 3), 'dur': round(b - a, 3)}); o += b - a
DUR = round(o + 0.25, 3)
def film(ts):   # source time -> film time (None if cut)
    for c in clips:
        if c['src'] - 1e-6 <= ts <= c['src_end'] + 1e-6: return c['t'] + ts - c['src']
    return None
def src(t):     # film time -> source time
    for c in clips:
        if c['t'] - 1e-6 <= t < c['t'] + c['dur'] + 1e-6: return c['src'] + t - c['t']
    return clips[-1]['src_end']

# words in film time, with whisper's spelling cleaned for the captions
FIX = {'T': 'T', '-waves': 'waves', '-wave': 'wave', 'MI': 'MI'}
words = []
for s in json.loads((HERE / 'raw' / 'transcript.json').read_text()):
    for w in s['words']:
        t0 = film(max(w['s'], 0)); t1 = film(w['e'])
        mid = film((w['s'] + w['e']) / 2)
        if mid is None: continue
        tx = w['w'].strip(); tx = FIX.get(tx, tx)
        words.append({'w': tx, 't0': round(t0 if t0 is not None else mid - .1, 3), 't1': round(t1 if t1 is not None else mid + .1, 3)})
words.sort(key=lambda w: w['t0'])
# whisper's boundaries are loose at two cuts: "can" (kept, ends at the cut before "close") and the clip-start "admit"/"on"
k = next(i for i, w in enumerate(words) if w['w'] == 'on' and abs(w['t0'] - film(53.38)) < .05)
words.insert(k, {'w': 'So', 't0': round(film(53.26) + .06, 3), 't1': words[k]['t0']})
for w in words:
    if w['w'] in ('admit',) and any(abs(w['t0'] - c['t']) < .3 for c in clips): w['w'] = w['w'].capitalize()
# whisper drew "In" from 0.0; in the film the first word starts with the voice
for w in words:
    if w['t0'] < 0.05: w['t0'] = 0.08
# first word of a clip whose whisper time fell in a cut: it keeps the clip start
WANT = 'In 1982, a Dutch cardiologist noticed something strange. His patients, who had recent history of chest pain, which had now stopped, presented to him, and troponin was normal, but their T waves showed V2 and V3, deep and symmetrical inversions. Sixteen of them got medicines alone, and out of which, surprisingly, twelve had a big anterior wall MI within weeks. His name\'s on it now, that is Wellens. So why can\'t you put them on a treadmill test? That T wave means the LAD is almost shut. A clot blocked it, then cleared. The pain is gone, but the narrowing isn\'t. So on a treadmill test, the heart wants more blood than that the vessel can carry, and if you push it, it can close. So the test you order to rule out an MI can cause one. Admit them, antiplatelets, anticoagulation, and early angiogram is a treatment of choice. Save this for your next shift, and never send this patient with Wellens for a treadmill test.'
got = ' '.join(w['w'] for w in words)

# subtitle cues: one line, at most 34 characters, broken after punctuation where possible
cues, cur = [], []
def flush():
    if cur: cues.append({'t0': cur[0]['t0'], 'end': cur[-1]['t1'], 'text': ' '.join(w['w'] for w in cur)}); cur.clear()
for w in words:
    line = ' '.join(x['w'] for x in cur + [w])
    if cur and (len(line) > 36 or w['t0'] - cur[-1]['t1'] > .55): flush()
    cur.append(w)
    if re.search(r'[.?]$', w['w']) or (w['w'].endswith(',') and len(' '.join(x['w'] for x in cur)) >= 16): flush()
flush()
for i, c in enumerate(cues):
    nx = cues[i + 1]['t0'] if i + 1 < len(cues) else DUR
    c['t1'] = round(min(max(c['end'] + .35, c['t0'] + 1.0), nx - .05), 3)
    c['text'] = c['text'].replace(' ,', ',')
    c['text'] = c['text'].rstrip(',')

def wt(word, n=1):   # film time of the n-th occurrence of a word (start)
    k = 0
    for w in words:
        if w['w'].strip('.,?').lower() == word.lower():
            k += 1
            if k == n: return w['t0']
    raise KeyError(word)
C = [c['t'] for c in clips]
H = {
  'paper_fly': 0.0, 'paper_slam': 0.62,
  'doc1': 2.3, 'tag_in': 2.35,
  'clip_pain': wt('chest') - .1, 'stamp_stopped': wt('stopped'),
  'clip_trop': wt('troponin') - .1, 'stamp_normal': wt('normal'),
  'ecg': wt('but') - .15, 'ring_v2': wt('deep'), 'ring_v3': wt('symmetrical'),
  'cards': C[3], 'deal0': wt('Sixteen'), 'cross0': wt('twelve'),
  'item': C[4], 'question': C[5], 'freeze': wt('test',1), 'stop1': wt('test',1) + .3,
  'road': C[6], 'road_lad': wt('LAD'), 'clot_in': wt('clot'), 'clot_clear': wt('cleared'),
  'narrow': wt('narrowing'), 'band2': wt('clot') - .05,
  'split': C[9], 'hr_up': wt('treadmill', 2), 'close': wt('close'),
  'button': C[10], 'stop2': C[10], 'cause': wt('cause'),
  'order': C[11], 'band3': C[11], 'ul1': wt('Admit'), 'ul2': wt('antiplatelets'), 'ul3': wt('early'), 'stamp': wt('choice') - .1,
  'doc_end': C[12], 'paper2_fly': wt('never') - .2, 'paper2_slam': wt('never') + .45,
  'da1': wt('treadmill', 3), 'da2': wt('test',4) + .1,
}
SHOTS = [   # id, t0, t1, scene
  ('paper', 0, H['doc1'], 'paper'), ('doc1', H['doc1'], H['clip_pain'] - .1, 'doctor'),
  ('clips', H['clip_pain'] - .1, H['ecg'], 'clips'), ('ecg', H['ecg'], C[3], 'ecg'),
  ('cards', C[3], C[4], 'cards'), ('item', C[4], C[5] + .25, 'item'), ('question', C[5] + .25, C[6], 'doctor'),
  ('road', C[6], C[9], 'road'), ('split', C[9], C[10], 'split'), ('button', C[10], C[11], 'doctor'),
  ('order', C[11], C[12], 'order'), ('doc_end', C[12], H['paper2_fly'], 'doctor'), ('paper2', H['paper2_fly'], DUR, 'paper'),
]
TL = {'dur': DUR, 'fps': 24, 'bpm': 184, 'beat': 60 / 184, 'bar': 240 / 184, 'clips': clips, 'words': words, 'cues': cues,
      'hits': {k: round(v, 3) for k, v in H.items()},
      'shots': [{'id': i, 't0': round(a, 3), 't1': round(b, 3), 'scene': s} for i, a, b, s in SHOTS],
      'tag': {'text': 'NETHERLANDS · 1982', 't0': H['tag_in'], 't1': H['clip_pain'] - .15}}
(HERE / 'timeline.json').write_text(json.dumps(TL, indent=1, ensure_ascii=False))
print('dur', DUR, '| cues', len(cues))
for s in TL['shots']: print(f"{s['id']:9s} {s['t0']:6.2f} {s['t1']:6.2f}")
for c in cues: print(f"{c['t0']:6.2f} {c['t1']:6.2f}  {c['text']}")

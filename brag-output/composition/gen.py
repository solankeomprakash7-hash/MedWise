# Generates index.html and compositions/*.html for the MedWise ECG video (v3: "watch the heart write the ECG").
# Run: python3 gen.py   Plan: ../brag-plan.md. Tablet footage: ../scripts/record-tablet.cjs, ../scripts/build-tablet.py.
import os, json
os.makedirs('compositions', exist_ok=True)
FONTS = '''
    @font-face { font-family: "Chivo"; font-weight: 400; src: url("assets/fonts/chivo-latin-400-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo"; font-weight: 600; src: url("assets/fonts/chivo-latin-600-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo"; font-weight: 700; src: url("assets/fonts/chivo-latin-700-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo"; font-weight: 800; src: url("assets/fonts/chivo-latin-800-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo Mono"; font-weight: 500; src: url("assets/fonts/chivo-mono-latin-500-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo Mono"; font-weight: 600; src: url("assets/fonts/chivo-mono-latin-600-normal.woff2") format("woff2"); }
    #root { position: absolute; inset: 0; font-family: "Chivo", sans-serif; color: #fff; }'''
B = lambda n: round(0.267 + 2.1825 * n, 3)  # bar lines of the 110 BPM track
# scene boundaries: hook | tablet (normal beat, bridge, STEMI) | real ECG | what you get | offer | outro
CUTS = [0, B(2), B(16), B(18), B(21), B(24), 60]
def scene(cid, css, body, js):
    return f'''<template>
  <style>{FONTS}
{css}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="1080" data-height="1920">
{body}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{js}
    window.__timelines["{cid}"] = tl;
  </script>
</template>
'''
def W(name, css, body, js): open(f'compositions/{name}.html', 'w').write(scene(name, css, body, js))
up = lambda sel, t, y=30, d=0.45: f"    tl.fromTo('{sel}', {{ opacity: 0, y: {y} }}, {{ opacity: 1, y: 0, duration: {d}, ease: 'power3.out' }}, {t});"

# ---------- bg
W('bg', '''    #root { background: radial-gradient(120% 75% at 50% 40%, #22265c 0%, #14163d 55%, #0b0c24 100%); }
    #bg-glow { position: absolute; left: -200px; top: 300px; width: 1480px; height: 1300px; opacity: 0.8;
      background: radial-gradient(closest-side, rgba(24, 171, 151, 0.22), rgba(24, 171, 151, 0)); }''',
'''    <div id="bg-clip" class="clip" data-start="0" data-duration="60" data-layout-ignore><div id="bg-glow"></div></div>''',
'''    tl.fromTo('#bg-glow', { x: -60, y: 0 }, { x: 60, y: -80, duration: 60, ease: 'sine.inOut' }, 0);''')

# ---------- hook: the pain
HD = CUTS[1]
W('hook', '''    #hk-w { position: absolute; inset: 0; }
    #hk-ecg { position: absolute; left: 40px; top: 600px; width: 1000px; height: 497px; border-radius: 22px; overflow: hidden; background: #fff; box-shadow: 0 30px 80px rgba(0,0,0,0.45); }
    #hk-img { position: absolute; left: 10px; top: 10px; width: 980px; height: 477px; }
    #hk-dim { position: absolute; inset: 0; background: #0d0f2a; opacity: 0.25; }
    #hk-t1 { position: absolute; left: 120px; top: 300px; width: 768px; font-size: 68px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.02; }
    #hk-t2 { position: absolute; left: 120px; top: 392px; width: 768px; font-size: 60px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; color: #e2a946; opacity: 0; }
    #hk-cr { position: absolute; left: 120px; top: 1116px; font-family: "Chivo Mono", monospace; font-size: 28px; color: rgba(255,255,255,0.6); }''',
f'''    <div id="hk-clip" class="clip" data-start="0" data-duration="{HD}" data-layout-allow-overlap><div id="hk-w">
      <div id="hk-ecg"><img id="hk-img" src="assets/ptbxl-11944.webp" alt="Real 12-lead ECG" /><div id="hk-dim"></div></div>
      <div id="hk-cr">Real ECG · PTB-XL (CC BY 4.0)</div>
      <div id="hk-t1">Memorised the ECG?</div>
      <div id="hk-t2">Still freeze at a real one?</div>
    </div></div>''',
f'''    tl.fromTo('#hk-ecg', {{ scale: 1.0, rotation: -1.5 }}, {{ scale: 1.1, rotation: 0, duration: {HD}, ease: 'none' }}, 0);
    tl.fromTo('#hk-dim', {{ opacity: 0.0 }}, {{ opacity: 0.45, duration: 1.2, ease: 'none' }}, 1.0);
{up('#hk-t2', 1.0, 24)}
    tl.to('#hk-w', {{ opacity: 0, duration: 0.22, ease: 'power1.in' }}, {HD - 0.24:.3f});''')

# ---------- tablet: one pre-composited full-frame video (assets/clips/tablet.webm), captions timed to the lab's phase log
T0 = CUTS[1]; TD = round(CUTS[2] - T0, 3)
L = lambda v: round(v - T0, 3)   # video time -> scene time
# phase times in video seconds, from the lab's own phase log (assets/lab-timing.json, written by ../scripts/timing.py)
TMG = json.load(open('assets/lab-timing.json')); PH = TMG['phases']
NP, NAV, NQRS, NST, NT, NEND = (PH[k] for k in ('NP', 'NAV', 'NQRS', 'NST', 'NT', 'NEND'))
SQRS, SINJ, ST_, SEND = PH['SQRS'], PH['SINJ'], PH['ST_'], CUTS[2]
ZH = round(1000 * TMG['heart'][3] / TMG['heart'][2]); ZT = round(1000 * TMG['trace'][3] / TMG['trace'][2])
ZIN = 8.75  # zoom from the whole tablet into the heart and trace
caps = [  # (start, end, tag, text)  in video seconds
    (T0, NP - 0.15, '', 'Nobody showed you where the waves come from.'),
    (NP - 0.15, NAV, 'P', 'The atria depolarise'), (NAV, NQRS, 'PR', 'AV delay'), (NQRS, NST, 'QRS', 'Ventricles depolarise'),
    (NST, NT, 'ST', 'Plateau: no current flows'), (NT, NEND, 'T', 'Ventricles recover'),
    (NEND, B(11), '', 'Understand normal once…'), (B(11), SINJ, '', '…and abnormal makes sense.'),
    (SINJ, ST_, 'ST', 'Rises: current of injury'), (ST_, SEND, 'T', 'Hyperacute')]
chips = [(T0, ZIN, 'MEDWISE ECG LAB · ON A TABLET'), (ZIN, B(10), 'NORMAL BEAT · LEAD II · 20× SLOWER'), (B(10), B(12), 'SAME HEART · NOW INJURE THE FRONT WALL'), (B(12), SEND, 'ANTERIOR STEMI · LEAD V2 · 20× SLOWER')]
pills_n = [('P', NP - 0.15), ('PR', NAV), ('QRS', NQRS), ('ST', NST), ('T', NT)]
pills_s = [('QRS', SQRS), ('ST ↑', SINJ), ('T', ST_)]
ch_html = '\n'.join(f'      <div id="tb-c{i}" class="chip">{t}</div>' for i, (a, b, t) in enumerate(chips))
cap_html = '\n'.join(f'      <div id="tb-k{i}" class="cap">' + (f'<span class="tag">{g}</span>' if g else '') + f'<span>{t}</span></div>' for i, (a, b, g, t) in enumerate(caps))
pn_html = '<div id="tb-pn" class="pills">' + ''.join(f'<span id="tb-pn{i}">{t}</span>' for i, (t, a) in enumerate(pills_n)) + '</div>'
ps_html = '<div id="tb-ps" class="pills">' + ''.join(f'<span id="tb-ps{i}">{t}</span>' for i, (t, a) in enumerate(pills_s)) + '<em>dashed = normal beat</em></div>'
js = []
for i, (a, b, t) in enumerate(chips):
    js.append(f"    tl.fromTo('#tb-c{i}', {{ opacity: 0, x: -16 }}, {{ opacity: 1, x: 0, duration: 0.3, ease: 'power3.out' }}, {L(a) + 0.05:.3f});")
    if b < SEND: js.append(f"    tl.to('#tb-c{i}', {{ opacity: 0, duration: 0.15 }}, {L(b) - 0.15:.3f});")
for i, (a, b, g, t) in enumerate(caps):
    js.append(f"    tl.fromTo('#tb-k{i}', {{ opacity: 0, y: 22 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }}, {max(0.1, L(a)):.3f});")
    if b < SEND: js.append(f"    tl.to('#tb-k{i}', {{ opacity: 0, y: -12, duration: 0.14, ease: 'power2.in' }}, {L(b) - 0.14:.3f});")
js.append(f"    tl.fromTo('#tb-pn', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {L(B(4)):.3f});")
for i, (t, a) in enumerate(pills_n):
    js.append(f"    tl.fromTo('#tb-pn{i}', {{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)', scale: 1 }}, {{ backgroundColor: '#18ab97', color: '#0d0f2a', scale: 1.08, duration: 0.25, ease: 'back.out(2)', immediateRender: false }}, {L(a):.3f});")
js.append(f"    tl.to('#tb-pn', {{ opacity: 0, duration: 0.2 }}, {L(NEND):.3f});")
js.append(f"    tl.fromTo('#tb-ps', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {L(B(12)):.3f});")
for i, (t, a) in enumerate(pills_s):
    col, fg = ('#e0503f', '#fff') if 'ST' in t else ('#18ab97', '#0d0f2a')
    js.append(f"    tl.fromTo('#tb-ps{i}', {{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)', scale: 1 }}, {{ backgroundColor: '{col}', color: '{fg}', scale: 1.08, duration: 0.25, ease: 'back.out(2)', immediateRender: false }}, {L(a):.3f});")
# zoom in: the tablet grows and dissolves into the two magnified panels (heart above, trace below)
js.append(f"    tl.to('#tb-bezel', {{ scale: 1.35, opacity: 0, duration: 0.5, ease: 'power2.in' }}, {L(ZIN):.3f});")
js.append(f"    tl.to('#tb-scr', {{ opacity: 0, duration: 0.45, ease: 'power2.in' }}, {L(ZIN):.3f});")
js.append(f"    tl.fromTo('.zc', {{ opacity: 0, scale: 0.94 }}, {{ opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' }}, {L(ZIN) + 0.15:.3f});")
js.append(f"    tl.fromTo('#tb-zoom', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4, ease: 'power2.out', immediateRender: false }}, {L(ZIN) + 0.15:.3f});")
# bridge: dim the panels while the text carries the turn
js.append(f"    tl.to('#tb-shade', {{ opacity: 0.55, duration: 0.4 }}, {L(NEND):.3f});\n    tl.to('#tb-shade', {{ opacity: 0, duration: 0.35 }}, {L(B(11)):.3f});")
W('tablet', '''    #tb-bezel { position: absolute; left: 156px; top: 560px; width: 768px; height: 1084px; border-radius: 44px; background: #06071a;
      box-shadow: 0 40px 120px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(255,255,255,0.10); }
    #tb-scr { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; object-fit: contain; }
    #tb-bezel { transform-origin: 540px 700px; }
    #tb-shade { position: absolute; left: 30px; top: 530px; width: 1020px; height: 950px; border-radius: 30px; background: #0d0f2a; opacity: 0; }
    #tb-zoom { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; object-fit: contain; opacity: 0; }
    .zc { position: absolute; left: 40px; width: 1000px; border-radius: 24px; background: #f4efe6; box-shadow: 0 30px 80px rgba(0,0,0,0.45); opacity: 0; }
    #tb-zl { position: absolute; left: 120px; top: 1496px; font-family: "Chivo Mono", monospace; font-size: 28px; color: rgba(255,255,255,0.6); opacity: 0; }
    #tb-in { position: absolute; left: 140px; top: 540px; width: 800px; height: 1124px; background: #14163d; border-radius: 50px; }
    .chip { position: absolute; left: 120px; top: 296px; font-family: "Chivo Mono", monospace; font-weight: 600; font-size: 28px; color: #e2a946; letter-spacing: 0.04em; opacity: 0; }
    .cap { position: absolute; left: 120px; top: 340px; width: 768px; display: flex; align-items: baseline; gap: 22px; font-size: 54px; font-weight: 800; letter-spacing: -0.025em; line-height: 1.05; opacity: 0; }
    .cap .tag { flex: none; font-family: "Chivo Mono", monospace; font-weight: 600; color: #6fe0cf; }
    .pills { position: absolute; left: 120px; top: 476px; display: flex; gap: 12px; align-items: center; opacity: 0; }
    .pills span { padding: 6px 20px; border-radius: 999px; font-family: "Chivo Mono", monospace; font-weight: 600; font-size: 30px; background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.45); }
    .pills em { margin-left: 10px; font-style: normal; font-size: 28px; font-weight: 600; color: #c7cbdb; }''',
f'''    <div id="tb-bz" class="clip" data-start="0" data-duration="{TD}" data-track-index="1" data-layout-allow-overlap><div id="tb-bezel"></div><div id="tb-zh" class="zc" style="top: 540px; height: {ZH}px;"></div><div id="tb-zt" class="zc" style="top: 1112px; height: {ZT}px;"></div></div>
    <video id="tb-scr" class="clip" data-start="0" data-duration="{TD}" data-track-index="2" muted playsinline src="assets/clips/tablet.webm"></video>
    <video id="tb-zoom" class="clip" data-start="0" data-duration="{TD}" data-track-index="3" muted playsinline src="assets/clips/zoom.webm"></video>
    <div id="tb-over" class="clip" data-start="0" data-duration="{TD}" data-track-index="4" data-layout-allow-overlap><div id="tb-shade"></div><div id="tb-in"></div></div>
    <div id="tb-texts" class="clip" data-start="0" data-duration="{TD}" data-track-index="5" data-layout-allow-overlap>
{ch_html}
{cap_html}
      {pn_html}
      {ps_html}
    </div>''',
"    tl.fromTo('#tb-in', { opacity: 1, y: 0 }, { opacity: 0, y: 160, duration: 0.6, ease: 'power3.out' }, 0);\n" + '\n'.join(js)
 + f"\n    tl.to('#tb-texts, #tb-bz, #tb-zoom', {{ opacity: 0, duration: 0.22 }}, {TD - 0.24:.3f});")

# ---------- real: the same STEMI on a real patient (ptbxl-11944, reviewed key: anterior STEMI, reperfuse now)
RD = round(CUTS[3] - CUTS[2], 3)
W('real', '''    #re-w { position: absolute; inset: 0; }
    #re-t1 { position: absolute; left: 120px; top: 300px; width: 768px; font-size: 70px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.04; opacity: 0; }
    #re-ecg { position: absolute; left: 40px; top: 540px; width: 1000px; height: 497px; border-radius: 22px; overflow: hidden; background: #fff; box-shadow: 0 30px 80px rgba(0,0,0,0.45); opacity: 0; }
    #re-img { position: absolute; left: 10px; top: 10px; width: 980px; height: 477px; }
    .hl { position: absolute; border: 5px solid #e0503f; background: rgba(224, 80, 63, 0.10); border-radius: 10px; opacity: 0; }
    #re-cr { position: absolute; left: 120px; top: 1054px; font-family: "Chivo Mono", monospace; font-size: 28px; color: rgba(255,255,255,0.6); opacity: 0; }
    #re-dx { position: absolute; left: 120px; top: 1110px; display: flex; gap: 14px; opacity: 0; }
    #re-dx span { padding: 12px 24px; border-radius: 999px; font-size: 36px; font-weight: 800; }
    #re-dx .a { background: #e0503f; color: #fff; } #re-dx .b { background: rgba(255,255,255,0.12); color: #fff; }''',
f'''    <div id="re-clip" class="clip" data-start="0" data-duration="{RD}" data-layout-allow-overlap><div id="re-w">
      <div id="re-t1">Then you spot it on a real patient.</div>
      <div id="re-ecg"><img id="re-img" src="assets/ptbxl-11944.webp" alt="Real 12-lead ECG, anterior STEMI" />
        <div id="re-h1" class="hl" style="left: 498px; top: 6px; width: 248px; height: 362px;"></div>
        <div id="re-h2" class="hl" style="left: 744px; top: 6px; width: 250px; height: 124px;"></div></div>
      <div id="re-cr">Real ECG · PTB-XL (CC BY 4.0)</div>
      <div id="re-dx"><span class="a">Anterior STEMI</span><span class="b">Reperfuse now</span></div>
    </div></div>''',
f'''{up('#re-t1', 0.05)}
    tl.fromTo('#re-ecg', {{ opacity: 0, scale: 0.94 }}, {{ opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' }}, 0.15);
    tl.fromTo('#re-ecg', {{ scale: 1 }}, {{ scale: 1.04, duration: {RD - 0.7:.2f}, ease: 'none', immediateRender: false }}, 0.65);
    tl.fromTo('#re-cr', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, 0.5);
    tl.fromTo('.hl', {{ opacity: 0, scale: 1.08 }}, {{ opacity: 1, scale: 1, duration: 0.35, ease: 'power3.out', stagger: 0.15 }}, 1.0);
    tl.fromTo('#re-dx', {{ opacity: 0, scale: 0.9 }}, {{ opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.8)' }}, 1.6);
    tl.to('#re-w', {{ opacity: 0, duration: 0.22 }}, {RD - 0.24:.3f});''')

# ---------- path: what you get (curriculum.ts LEVELS, realEcgs.json, labModules.ts)
PD = round(CUTS[4] - CUTS[3], 3)
lv = [('1', 'Foundations', 'Every wave and interval'), ('2', 'Reading', 'Any ECG, in order, unaided'),
      ('3', 'Emergencies', 'The right action in 30 seconds'), ('4', 'Advanced', 'Mimics, pacing, pre-excitation')]
W('path', '''    #pa-w { position: absolute; inset: 0; transform-origin: 120px 300px; }
    #pa-h { position: absolute; left: 120px; top: 300px; width: 768px; font-size: 62px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.04; opacity: 0; }
    .lv { position: absolute; left: 120px; width: 700px; display: flex; gap: 26px; align-items: center; opacity: 0; }
    .lv b { flex: none; width: 76px; height: 76px; border-radius: 20px; background: #18ab97; color: #0d0f2a; font-size: 42px; font-weight: 800; display: flex; align-items: center; justify-content: center; }
    .lv div { font-size: 44px; font-weight: 800; line-height: 1.1; }
    .lv div span { display: block; font-size: 32px; font-weight: 600; color: #c7cbdb; }
    #pa-f { position: absolute; left: 120px; top: 1100px; width: 660px; font-family: "Chivo Mono", monospace; font-weight: 600; font-size: 30px; color: #e2a946; line-height: 1.4; opacity: 0; }''',
f'''    <div id="pa-clip" class="clip" data-start="0" data-duration="{PD}" data-layout-allow-overlap><div id="pa-w">
      <div id="pa-h">From your first P wave to the bedside.</div>
{chr(10).join(f'      <div id="pa-l{i}" class="lv" style="top:{490 + i * 150}px"><b>{n}</b><div>{a}<span>{b}</span></div></div>' for i, (n, a, b) in enumerate(lv))}
      <div id="pa-f">242 real ECGs · 12 lab modules<br />18 clinical cases</div>
    </div></div>''',
f'''{up('#pa-h', 0.05)}
{chr(10).join(f"    tl.fromTo('#pa-l{i}', {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: 'power3.out' }}, {0.4 + i * 0.3:.2f});" for i in range(4))}
{up('#pa-f', 1.8, 16)}
    tl.fromTo('#pa-w', {{ scale: 1 }}, {{ scale: 1.035, duration: {PD - 1.6:.2f}, ease: 'none', immediateRender: false }}, 1.3);
    tl.to('#pa-w', {{ opacity: 0, duration: 0.22 }}, {PD - 0.24:.3f});''')

# ---------- try: what anyone gets on opening the app, no account and no payment (plans.ts FEATS.free, Home page copy)
OFD = round(CUTS[5] - CUTS[4], 3)
tries = ['No account needed to start', 'Watch the heart write every wave', 'Find your level in about 10 minutes', 'Read a real ECG today']
W('offer', '''    #of-w { position: absolute; inset: 0; transform-origin: 120px 300px; }
    #of-h { position: absolute; left: 120px; top: 300px; width: 768px; font-size: 72px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.04; opacity: 0; }
    .row { position: absolute; left: 120px; width: 660px; display: flex; align-items: center; gap: 24px; font-size: 42px; font-weight: 700; line-height: 1.15; opacity: 0; }
    .row svg { flex: none; }
    #of-f { position: absolute; left: 120px; top: 1110px; width: 660px; font-size: 32px; font-weight: 600; color: #6fe0cf; opacity: 0; }''',
f'''    <div id="of-clip" class="clip" data-start="0" data-duration="{OFD}" data-layout-allow-overlap><div id="of-w">
      <div id="of-h">See it for yourself.</div>
{chr(10).join(f'      <div id="of-r{i}" class="row" style="top:{470 + i * 150}px"><svg width="60" height="60" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#18ab97"/><path d="M6.5 12.5 L10.5 16.5 L17.5 8.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>{t}</span></div>' for i, t in enumerate(tries))}
      <div id="of-f">Works on your phone, even offline.</div>
    </div></div>''',
f'''{up('#of-h', 0.05)}
{chr(10).join(f"    tl.fromTo('#of-r{i}', {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: 'power3.out' }}, {0.4 + i * 0.35:.2f});" for i in range(4))}
{up('#of-f', 2.0, 12)}
    tl.fromTo('#of-w', {{ scale: 1 }}, {{ scale: 1.035, duration: {OFD - 2.6:.2f}, ease: 'none', immediateRender: false }}, 2.3);
    tl.to('#of-w', {{ opacity: 0, duration: 0.22 }}, {OFD - 0.24:.3f});''')

# ---------- outro
OD = round(60 - CUTS[5], 3)
W('outro', '''    #ou-w { position: absolute; inset: 0; transform-origin: 120px 700px; }
    #ou-logo { position: absolute; left: 120px; top: 340px; width: 400px; height: 300px; border-radius: 36px; background: #fff;
      display: flex; align-items: center; justify-content: center; box-shadow: 0 30px 90px rgba(0,0,0,0.45); }
    #ou-logo img { width: 290px; height: auto; }
    #ou-t { position: absolute; left: 120px; top: 690px; width: 760px; font-size: 88px; font-weight: 800; letter-spacing: -0.035em; }
    #ou-s { position: absolute; left: 120px; top: 810px; width: 600px; font-size: 44px; font-weight: 700; color: #6fe0cf; line-height: 1.2; }
    #ou-cta { position: absolute; left: 120px; top: 950px; }
    #ou-cta span { display: inline-block; padding: 18px 36px; border-radius: 999px; background: #18ab97; font-size: 40px; font-weight: 800; color: #0d0f2a; }
    #ou-h { position: absolute; left: 120px; top: 1056px; font-family: "Chivo Mono", monospace; font-weight: 600; font-size: 34px; color: #e2a946; }
    #ou-by { position: absolute; left: 120px; top: 1108px; width: 660px; font-size: 30px; font-weight: 600; color: #c7cbdb; }''',
f'''    <div id="ou-clip" class="clip" data-start="0" data-duration="{OD}" data-layout-allow-overlap><div id="ou-w">
      <div id="ou-logo"><img src="assets/logo-full.png" alt="MedWise" /></div>
      <div id="ou-t">MedWise ECG</div>
      <div id="ou-s">Watch the heart write the ECG.</div>
      <div id="ou-cta"><span>Try the ECG Lab · link in bio</span></div>
      <div id="ou-h">@medwisee</div>
      <div id="ou-by">Built by Dr Omprakash, DNB Medicine resident</div>
    </div></div>''',
f'''    tl.fromTo('#ou-logo', {{ opacity: 0, scale: 0.86 }}, {{ opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.5)' }}, 0.1);
{up('#ou-t', 0.5)}
{up('#ou-s', 0.9, 24)}
    tl.fromTo('#ou-cta', {{ opacity: 0, scale: 0.9 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.8)' }}, 1.5);
    tl.fromTo('#ou-h', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, 1.9);
    tl.fromTo('#ou-by', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, 2.3);
    tl.fromTo('#ou-w', {{ scale: 1 }}, {{ scale: 1.04, duration: {OD - 2.7:.2f}, ease: 'none', immediateRender: false }}, 2.7);
    tl.fromTo('#ou-cta span', {{ scale: 1 }}, {{ scale: 1.06, duration: 0.55, ease: 'sine.inOut', yoyo: true, repeat: 3, immediateRender: false }}, 2.8);''')

# ---------- index
hosts = [('bg', 0, 60, 0), ('hook', 0, HD, 1), ('tablet', T0, TD, 1), ('real', CUTS[2], RD, 1), ('path', CUTS[3], PD, 1), ('offer', CUTS[4], OFD, 1), ('outro', CUTS[5], OD, 1)]
host_html = '\n'.join(f'      <div id="{h}" data-composition-id="{h}" data-composition-src="compositions/{h}.html" data-start="{a}" data-duration="{d}" data-track-index="{t}" data-track-kind="graphics" data-width="1080" data-height="1920"></div>' for h, a, d, t in hosts)
IMP = ['impactSoft_medium_001', 'impactSoft_medium_004', 'impactSoft_medium_002']
sfx = [(c, IMP[i % 3], 0.4) for i, c in enumerate(CUTS[1:6] + [B(12)])]
sfx += [(round(a, 3), 'click2', 0.3) for t, a in pills_n + pills_s]
sfx += [(round(CUTS[3] + 0.4 + i * 0.3, 3), 'click2', 0.25) for i in range(4)] + [(round(CUTS[4] + 0.4 + i * 0.35, 3), 'click2', 0.25) for i in range(4)] + [(round(CUTS[5] + 0.12, 3), 'bong_001', 0.5)]
sfx.sort()
DUR = {'bong_001': 0.11, 'click2': 0.05, 'impactSoft_medium_001': 0.17, 'impactSoft_medium_002': 0.13, 'impactSoft_medium_004': 0.14}
aud = ['      <audio id="music" class="clip" src="assets/audio/music.mp3" data-start="0" data-duration="60" data-volume="0.85" data-fade-out="1.5" data-track-index="10"></audio>']
aud += [f'      <audio id="sfx-{i:02d}" class="clip" src="assets/audio/{f}.wav" data-start="{t}" data-duration="{DUR[f]}" data-volume="{v}" data-track-index="{11 + i % 2}"></audio>' for i, (t, f, v) in enumerate(sfx)]
open('index.html', 'w').write(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #0d0f2a; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <!-- MedWise ECG, 60 s vertical: watch the heart write the ECG. Plan: ../brag-plan.md. Regenerate with: python3 gen.py -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="60" data-width="1080" data-height="1920">
{host_html}
{chr(10).join(aud)}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
''')
print('cuts', CUTS)

# Generates index.html and compositions/*.html for the MedWise ECG launch film, 16:9 (1920x1080), "3:07 AM".
# Every time comes from ../work/timeline.json (scripts/plan.py), which is built from the narration's real durations.
# Lab layout: ../work/lab-layout.json (scripts/build-lab.py). Plan: ../launch-plan.md. Run: python3 gen.py
import os, json
os.makedirs('compositions', exist_ok=True)
TLJ = json.load(open('../work/timeline.json')); T, SAY, DUR = TLJ['T'], TLJ['say'], TLJ['durations']
LAY = json.load(open('../work/lab-layout.json'))
END = T['END']
FONTS = '''
    @font-face { font-family: "Chivo"; font-weight: 400; src: url("assets/fonts/chivo-latin-400-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo"; font-weight: 600; src: url("assets/fonts/chivo-latin-600-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo"; font-weight: 700; src: url("assets/fonts/chivo-latin-700-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo"; font-weight: 800; src: url("assets/fonts/chivo-latin-800-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo Mono"; font-weight: 500; src: url("assets/fonts/chivo-mono-latin-500-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo Mono"; font-weight: 600; src: url("assets/fonts/chivo-mono-latin-600-normal.woff2") format("woff2"); }
    #root { position: absolute; inset: 0; font-family: "Chivo", sans-serif; color: #fff; }
    .mono { font-family: "Chivo Mono", monospace; }'''
TEAL, GOLD, RED, NAVY, MUTE = '#18ab97', '#e2a946', '#e0503f', '#0d0f2a', '#c7cbdb'
def scene(cid, css, body, js):
    return f'''<template>
  <style>{FONTS}
{css}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="1920" data-height="1080">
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
r3 = lambda v: round(v, 3)
up = lambda sel, t, y=30, d=0.45: f"    tl.fromTo('{sel}', {{ opacity: 0, y: {y} }}, {{ opacity: 1, y: 0, duration: {d}, ease: 'power3.out' }}, {r3(t)});"
out = lambda sel, t, d=0.22: f"    tl.to('{sel}', {{ opacity: 0, duration: {d}, ease: 'power1.in' }}, {r3(t)});"
send = lambda n: r3(SAY[n] + DUR[n])

# ---------- bg: night navy, a slow drifting glow; red monitor glow for the two 3:07 AM scenes
W('bg', f'''    #root {{ background: radial-gradient(110% 90% at 50% 45%, #1c2052 0%, #13153a 55%, #0a0b22 100%); }}
    #bg-glow {{ position: absolute; left: 300px; top: -200px; width: 1400px; height: 1300px; opacity: 0.7;
      background: radial-gradient(closest-side, rgba(24, 171, 151, 0.18), rgba(24, 171, 151, 0)); }}
    #bg-red {{ position: absolute; left: 160px; top: 40px; width: 1600px; height: 1000px; opacity: 0;
      background: radial-gradient(closest-side, rgba(224, 80, 63, 0.22), rgba(224, 80, 63, 0)); }}''',
f'''    <div id="bg-clip" class="clip" data-start="0" data-duration="{END}" data-layout-ignore><div id="bg-glow"></div><div id="bg-red"></div></div>''',
f'''    tl.fromTo('#bg-glow', {{ x: -80, y: 0 }}, {{ x: 80, y: 60, duration: {END}, ease: 'sine.inOut' }}, 0);
    tl.fromTo('#bg-red', {{ opacity: 0 }}, {{ opacity: 1, duration: 1.6, ease: 'sine.inOut' }}, 0.6);
    tl.to('#bg-red', {{ opacity: 0.55, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: 3 }}, 2.2);
    tl.to('#bg-red', {{ opacity: 0, duration: 0.8 }}, {r3(T['B'])});
    tl.fromTo('#bg-red', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5, immediateRender: false }}, {r3(T['F'])});
    tl.to('#bg-red', {{ opacity: 0, duration: 2.0, ease: 'sine.inOut' }}, {r3(SAY['L17'])});''')

# ---------- the 12-lead card, shared by the cold open and the return (ptbxl-11944: anterior STEMI, V1-V4)
def ecg_card(pid, cw, x, y):
    k = cw / 1000; ch = round(497 * k)
    css = f'''    #{pid}-ecg {{ position: absolute; left: {x}px; top: {y}px; width: {cw}px; height: {ch}px; border-radius: {round(22 * k)}px; overflow: hidden; background: #fff; box-shadow: 0 40px 110px rgba(0,0,0,0.55); }}
    #{pid}-img {{ position: absolute; left: {round(10 * k)}px; top: {round(10 * k)}px; width: {round(980 * k)}px; height: {round(477 * k)}px; }}
    #{pid}-cr {{ position: absolute; left: {x}px; top: {y + ch + 14}px; font-size: 28px; color: rgba(255,255,255,0.55); }}'''
    boxes = [(498, 6, 248, 362), (744, 6, 250, 124)]
    hl = ''.join(f'<div id="{pid}-h{i}" class="hl" style="left:{round(a * k)}px;top:{round(b * k)}px;width:{round(c * k)}px;height:{round(d * k)}px;"></div>' for i, (a, b, c, d) in enumerate(boxes))
    return css, ch, hl

# ---------- cold open: 03:07 AM, an ECG you cannot read
A1 = T['B']
css, ch, _ = ecg_card('co', 1240, 340, 250)
W('cold', css + f'''
    #co-w {{ position: absolute; inset: 0; }}
    #co-clock {{ position: absolute; left: 120px; top: 96px; font-size: 64px; font-weight: 600; letter-spacing: 0.02em; color: {RED}; }}
    #co-clock span {{ font-size: 30px; margin-left: 12px; color: rgba(255,255,255,0.6); }}
    #co-ward {{ position: absolute; left: 120px; top: 176px; font-size: 28px; letter-spacing: 0.12em; color: rgba(255,255,255,0.55); }}
    #co-dim {{ position: absolute; inset: 0; background: {NAVY}; opacity: 0; }}''',
f'''    <div id="co-clip" class="clip" data-start="0" data-duration="{A1}" data-layout-allow-overlap><div id="co-w">
      <div id="co-clock" class="mono">03:07<span>AM</span></div>
      <div id="co-ward" class="mono">NIGHT SHIFT · BED 4</div>
      <div id="co-ecg"><img id="co-img" src="assets/ptbxl-11944.webp" alt="Real 12-lead ECG" /><div id="co-dim"></div></div>
      <div id="co-cr" class="mono">Real ECG · PTB-XL (CC BY 4.0)</div>
    </div></div>''',
f'''    tl.fromTo('#co-clock', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5 }}, 0.2);
    tl.fromTo('#co-ward', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5 }}, 0.6);
    tl.fromTo('#co-ecg', {{ opacity: 0, scale: 0.94, rotation: -1.6 }}, {{ opacity: 1, scale: 1, rotation: -0.6, duration: 0.9, ease: 'power3.out' }}, {r3(SAY['L02'] - 0.2)});
    tl.fromTo('#co-ecg', {{ scale: 1, rotation: -0.6 }}, {{ scale: 1.07, rotation: 0, duration: {r3(A1 - SAY['L02'] - 0.7)}, ease: 'none', immediateRender: false }}, {r3(SAY['L02'] + 0.7)});
    tl.fromTo('#co-cr', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, {r3(SAY['L02'] + 0.4)});
    tl.fromTo('#co-img', {{ filter: 'blur(0px)' }}, {{ filter: 'blur(2.5px)', duration: 1.4, ease: 'sine.inOut', immediateRender: false }}, {r3(send('L02') - 1.6)});
    tl.fromTo('#co-dim', {{ opacity: 0 }}, {{ opacity: 0.35, duration: 1.4, immediateRender: false }}, {r3(send('L02') - 1.6)});
{out('#co-w', A1 - 0.3, 0.3)}''')

# ---------- rewind: the trace un-draws itself back to one flat line, then the first beat
B0, B1 = T['B'], T['C']; BD = r3(B1 - B0)
import math
pts, x = [], 160
def beat(x0):
    s = [(0, 0), (40, 0), (55, -18), (70, 0), (95, 0), (102, 12), (112, -150), (122, 40), (130, 0), (165, 0), (195, -38), (225, 0), (260, 0)]
    return [(x0 + a, 540 + b) for a, b in s]
while x < 1700:
    pts += beat(x); x += 300
pts.append((1760, 540))
P = ' '.join(f'{a},{b}' for a, b in pts)
L = sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))
W('rewind', f'''    #rw-w {{ position: absolute; inset: 0; }}
    #rw-svg {{ position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }}
    #rw-tag {{ position: absolute; left: 120px; top: 110px; font-size: 30px; font-weight: 600; letter-spacing: 0.12em; color: {GOLD}; }}
    #rw-dot {{ position: absolute; left: 146px; top: 526px; width: 28px; height: 28px; border-radius: 50%; background: {TEAL}; box-shadow: 0 0 40px {TEAL}; opacity: 0; }}''',
f'''    <div id="rw-clip" class="clip" data-start="0" data-duration="{BD}" data-layout-allow-overlap><div id="rw-w">
      <div id="rw-tag" class="mono">◀◀ REWIND</div>
      <svg id="rw-svg" viewBox="0 0 1920 1080"><line x1="160" y1="540" x2="1760" y2="540" stroke="rgba(255,255,255,0.18)" stroke-width="3" />
        <polyline id="rw-line" points="{P}" fill="none" stroke="#6fe0cf" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="{L:.0f}" stroke-dashoffset="0" /></svg>
      <div id="rw-dot"></div>
    </div></div>''',
f'''    tl.fromTo('#rw-w', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, 0);
    tl.fromTo('#rw-line', {{ attr: {{ 'stroke-dashoffset': 0 }} }}, {{ attr: {{ 'stroke-dashoffset': {L:.0f} }}, duration: {r3(min(2.2, BD - 1.2))}, ease: 'power2.in' }}, 0.35);
    tl.fromTo('#rw-tag', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.25 }}, 0.2);
    tl.to('#rw-tag', {{ opacity: 0.3, duration: 0.25, yoyo: true, repeat: 3 }}, 0.5);
    tl.fromTo('#rw-dot', {{ opacity: 0, scale: 0.4 }}, {{ opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }}, {r3(BD - 1.0)});
    tl.to('#rw-dot', {{ scale: 1.5, duration: 0.3, yoyo: true, repeat: 1, ease: 'sine.inOut' }}, {r3(BD - 0.6)});
{out('#rw-w', BD - 0.25, 0.25)}''')

# ---------- lab: the tablet, then the heart writing the normal beat; the bridge; the STEMI beat
C, ZIN, NB, NE, SB, DE = T['C'], T['ZIN'], T['NB'], T['NE'], T['SB'], T['D_END']; LD = r3(DE - C)
l = lambda v: r3(v - C)
GH, GT, (SX, SY, SW, SH) = LAY['GH'], LAY['GT'], LAY['screen']
PN, PS = T['PH_N'], T['PH_S']
CAP = {'L04': ('', 'The sinus node fires.'), 'L05': ('P', 'The atria contract: the P wave.'), 'L06': ('PR', 'A pause at the AV node: the PR interval.'),
       'L07': ('QRS', 'The ventricles fire together.'), 'L08': ('T', 'Then they reset: the T wave.'),
       'L09': ('', 'Watch the heart, and the ECG stops being a mystery.'), 'L11': ('ST ↑', 'Block one artery, and the ST segment lifts.')}
caps = [(n, SAY[n], g, t) for n, (g, t) in CAP.items()]
cends = {'L04': SAY['L05'], 'L05': SAY['L06'], 'L06': SAY['L07'], 'L07': PN['T'] - 0.1, 'L08': SAY['L09'], 'L09': NE + 0.2, 'L11': DE}
caps.insert(4, ('ST', PN['ST'], 'ST', 'Plateau: no current flows.')); cends['ST'] = SAY['L08']
chips = [(C, ZIN, 'MEDWISE ECG LAB'), (ZIN, NE + 0.2, 'NORMAL BEAT · LEAD II · SLOWED DOWN'), (SB - 1.0, DE, 'ANTERIOR STEMI · LEAD V2 · SLOWED DOWN')]
pills_n = [('P', PN['P']), ('PR', PN['PR']), ('QRS', PN['QRS']), ('ST', PN['ST']), ('T', PN['T'])]
pills_s = [('QRS', PS['QRS']), ('ST ↑', PS['ST']), ('T', PS['T'])]
js = []
for i, (a, b, t) in enumerate(chips):
    js.append(f"    tl.fromTo('#lb-c{i}', {{ opacity: 0, x: -16 }}, {{ opacity: 1, x: 0, duration: 0.3, ease: 'power3.out' }}, {l(a) + 0.05:.3f});")
    if b < DE: js.append(f"    tl.to('#lb-c{i}', {{ opacity: 0, duration: 0.15 }}, {l(b) - 0.15:.3f});")
for i, (n, a, g, t) in enumerate(caps):
    b = cends[n]
    js.append(f"    tl.fromTo('#lb-k{i}', {{ opacity: 0, y: 22 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }}, {l(a):.3f});")
    if b < DE: js.append(f"    tl.to('#lb-k{i}', {{ opacity: 0, y: -12, duration: 0.14, ease: 'power2.in' }}, {l(b) - 0.14:.3f});")
js.append(f"    tl.fromTo('#lb-pn', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {l(ZIN + 0.3):.3f});")
for i, (t, a) in enumerate(pills_n):
    js.append(f"    tl.fromTo('#lb-pn{i}', {{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)', scale: 1 }}, {{ backgroundColor: '{TEAL}', color: '{NAVY}', scale: 1.08, duration: 0.25, ease: 'back.out(2)', immediateRender: false }}, {l(a):.3f});")
js.append(f"    tl.to('#lb-pn', {{ opacity: 0, duration: 0.2 }}, {l(NE + 0.2):.3f});")
js.append(f"    tl.fromTo('#lb-ps', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {l(SB - 0.8):.3f});")
for i, (t, a) in enumerate(pills_s):
    col, fg = (RED, '#fff') if 'ST' in t else (TEAL, NAVY)
    js.append(f"    tl.fromTo('#lb-ps{i}', {{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)', scale: 1 }}, {{ backgroundColor: '{col}', color: '{fg}', scale: 1.08, duration: 0.25, ease: 'back.out(2)', immediateRender: false }}, {l(a):.3f});")
# tablet in, then zoom: the tablet grows and dissolves into the two magnified panels
js.append("    tl.fromTo('#lb-tab', { opacity: 0, y: 60, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' }, 0.05);")
js.append("    tl.fromTo('#lb-scr', { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.15);")
js.append(f"    tl.to('#lb-tab', {{ scale: 1.3, opacity: 0, duration: 0.5, ease: 'power2.in' }}, {l(ZIN):.3f});")
js.append(f"    tl.to('#lb-scr', {{ opacity: 0, duration: 0.45, ease: 'power2.in' }}, {l(ZIN):.3f});")
js.append(f"    tl.fromTo('.zc', {{ opacity: 0, scale: 0.95 }}, {{ opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' }}, {l(ZIN) + 0.15:.3f});")
js.append(f"    tl.fromTo('#lb-lab', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4, ease: 'power2.out' }}, {l(ZIN) + 0.15:.3f});")
# bridge card: covers both panels (the recording is cut underneath), carries the turn
js.append(f"    tl.fromTo('#lb-br', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.25 }}, {l(NE - 0.05):.3f});")  # opaque before the recording switches demos
js.append(f"    tl.fromTo('#lb-brt', {{ opacity: 0, y: 24 }}, {{ opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }}, {l(SAY['L10']):.3f});")
js.append(f"    tl.to('#lb-br', {{ opacity: 0, duration: 0.35 }}, {l(SB - 0.45):.3f});")
js.append(f"    tl.fromTo('#lb-dash', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {l(PS['ST']):.3f});")
ch_html = '\n'.join(f'      <div id="lb-c{i}" class="chip mono"' + (' style="left: 120px; top: 110px;"' if i == 0 else '') + f'>{t}</div>' for i, (a, b, t) in enumerate(chips))
cap_html = '\n'.join(f'      <div id="lb-k{i}" class="cap">' + (f'<span class="tag mono">{g}</span>' if g else '') + f'<span>{t}</span></div>' for i, (n, a, g, t) in enumerate(caps))
pn_html = '<div id="lb-pn" class="pills">' + ''.join(f'<span id="lb-pn{i}" class="mono">{t}</span>' for i, (t, a) in enumerate(pills_n)) + '</div>'
ps_html = '<div id="lb-ps" class="pills">' + ''.join(f'<span id="lb-ps{i}" class="mono">{t}</span>' for i, (t, a) in enumerate(pills_s)) + '</div>'
RX = GH[0] + GH[2] + 70
BR = (GH[0] - 10, GH[1] - 10, GH[2] + 20, GT[1] + GT[3] - GH[1] + 20)
W('lab', f'''    #lb-tab {{ position: absolute; left: {SX - 26}px; top: {SY - 26}px; width: {SW + 52}px; height: {SH + 52}px; border-radius: 56px; background: #06071a;
      box-shadow: 0 40px 120px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(255,255,255,0.10); transform-origin: 960px 540px; }}
    #lb-scr, #lb-lab {{ position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; object-fit: contain; }}
    .zc {{ position: absolute; left: {GH[0]}px; width: {GH[2]}px; border-radius: 22px; background: #f4efe6; box-shadow: 0 30px 80px rgba(0,0,0,0.45); opacity: 0; }}
    #lb-br {{ position: absolute; left: {BR[0]}px; top: {BR[1]}px; width: {BR[2]}px; height: {BR[3]}px; border-radius: 30px; background: #14163d; opacity: 0; }}
    #lb-brt {{ position: absolute; left: 90px; top: {BR[3] // 2 - 110}px; width: {BR[2] - 180}px; font-size: 76px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.08; }}
    #lb-brt em {{ font-style: normal; color: #6fe0cf; }}
    .chip {{ position: absolute; left: {RX}px; top: 256px; width: {1830 - RX}px; font-weight: 600; font-size: 28px; color: {GOLD}; letter-spacing: 0.04em; opacity: 0; }}
    .cap {{ position: absolute; left: {RX}px; top: 316px; width: {1830 - RX}px; font-size: 56px; font-weight: 800; letter-spacing: -0.025em; line-height: 1.08; opacity: 0; }}
    .cap .tag {{ display: block; font-weight: 600; font-size: 40px; color: #6fe0cf; margin-bottom: 10px; }}
    .pills {{ position: absolute; left: {RX}px; top: 660px; display: flex; gap: 12px; align-items: center; opacity: 0; }}
    .pills span {{ padding: 8px 22px; border-radius: 999px; font-weight: 600; font-size: 30px; background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.45); }}
    #lb-dash {{ position: absolute; left: {RX}px; top: 740px; font-size: 28px; font-weight: 600; color: {MUTE}; opacity: 0; }}''',
f'''    <div id="lb-bz" class="clip" data-start="0" data-duration="{LD}" data-track-index="1" data-layout-allow-overlap><div id="lb-tab"></div><div id="lb-zh" class="zc" style="top: {GH[1]}px; height: {GH[3]}px;"></div><div id="lb-zt" class="zc" style="top: {GT[1]}px; height: {GT[3]}px;"></div></div>
    <video id="lb-scr" class="clip" data-start="0" data-duration="{r3(ZIN - C + 1.0)}" data-track-index="2" muted playsinline src="assets/clips/tablet.webm"></video>
    <video id="lb-lab" class="clip" data-start="0" data-duration="{LD}" data-track-index="3" muted playsinline src="assets/clips/lab.webm"></video>
    <div id="lb-over" class="clip" data-start="0" data-duration="{LD}" data-track-index="4" data-layout-allow-overlap><div id="lb-br"><div id="lb-brt">Once you know normal,<br /><em>abnormal makes sense.</em></div></div></div>
    <div id="lb-texts" class="clip" data-start="0" data-duration="{LD}" data-track-index="5" data-layout-allow-overlap>
{ch_html}
{cap_html}
      {pn_html}
      {ps_html}
      <div id="lb-dash">dashed line = the normal beat</div>
    </div>''',
'\n'.join(js) + f"\n    tl.to('#lb-texts, #lb-bz, #lb-lab', {{ opacity: 0, duration: 0.25 }}, {LD - 0.27:.3f});")

# ---------- path: level by level, on the phone (curriculum.ts LEVELS, realEcgs.json, labModules.ts, clinical cases)
E0, F0 = T['E'], T['F']; ED = r3(F0 - E0); e = lambda v: r3(v - E0)
lv = [('1', 'Foundations'), ('2', 'Reading'), ('3', 'Emergencies'), ('4', 'Advanced')]
W('path', f'''    #pa-w {{ position: absolute; inset: 0; }}
    #pa-h {{ position: absolute; left: 120px; top: 150px; width: 560px; font-size: 58px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.06; opacity: 0; }}
    #pa-lv {{ position: absolute; left: 120px; top: 400px; width: 540px; display: flex; flex-wrap: wrap; gap: 12px; opacity: 0; }}
    #pa-lv span {{ padding: 8px 18px; border-radius: 14px; background: rgba(255,255,255,0.08); font-size: 28px; font-weight: 700; color: {MUTE}; }}
    #pa-lv b {{ color: #6fe0cf; margin-right: 8px; }}
    .st {{ position: absolute; left: 120px; display: flex; align-items: baseline; gap: 18px; opacity: 0; }}
    .st b {{ font-size: 92px; font-weight: 800; letter-spacing: -0.04em; color: #fff; }}
    .st span {{ font-size: 34px; font-weight: 700; color: {MUTE}; }}
    #pa-off {{ position: absolute; left: 120px; top: 920px; font-size: 34px; font-weight: 700; color: {GOLD}; opacity: 0; }}
    #pa-ph {{ position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; object-fit: contain; }}''',
f'''    <video id="pa-ph" class="clip" data-start="0" data-duration="{ED}" data-track-index="1" muted playsinline src="assets/clips/phones.webm"></video>
    <div id="pa-clip" class="clip" data-start="0" data-duration="{ED}" data-track-index="2" data-layout-allow-overlap><div id="pa-w">
      <div id="pa-h">From your first wave to a full diagnosis.</div>
      <div id="pa-lv">{''.join(f'<span><b class="mono">{n}</b>{t}</span>' for n, t in lv)}</div>
      <div id="pa-s0" class="st" style="top: 540px;"><b>242</b><span>real ECGs</span></div>
      <div id="pa-s1" class="st" style="top: 670px;"><b>18</b><span>clinical cases</span></div>
      <div id="pa-s2" class="st" style="top: 790px;"><b>12</b><span>lab modules</span></div>
      <div id="pa-off">On your phone, even offline.</div>
    </div></div>''',
f'''    tl.fromTo('#pa-ph', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.5 }}, 0.1);
{up('#pa-h', e(SAY['L12']) - 0.2)}
    tl.fromTo('#pa-lv', {{ opacity: 0, x: -30 }}, {{ opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' }}, {e(SAY['L12']) + 2.4:.3f});
    tl.fromTo('#pa-s0', {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: 'power3.out' }}, {e(SAY['L13']):.3f});
    tl.fromTo('#pa-s1', {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: 'power3.out' }}, {e(SAY['L13']) + DUR['L13'] * 0.55:.3f});
    tl.fromTo('#pa-s2', {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: 'power3.out' }}, {e(SAY['L13']) + DUR['L13'] * 0.55 + 0.5:.3f});
{up('#pa-off', e(SAY['L14']), 16)}
{out('#pa-w, #pa-ph', ED - 0.3, 0.3)}''')

# ---------- return: 03:07 AM again, the same ECG, now read
G0 = T['G']; FD = r3(G0 - F0); f_ = lambda v: r3(v - F0)
css, ch, hl = ecg_card('rt', 1400, 260, 150)
W('ret', css + f'''
    #rt-w {{ position: absolute; inset: 0; }}
    #rt-clock {{ position: absolute; left: 120px; top: 58px; font-size: 44px; font-weight: 600; color: {RED}; }}
    #rt-clock span {{ font-size: 28px; margin-left: 10px; color: rgba(255,255,255,0.6); }}
    .hl {{ position: absolute; border: 6px solid {RED}; background: rgba(224, 80, 63, 0.10); border-radius: 12px; opacity: 0; }}
    #rt-cr {{ display: none; }}
    #rt-dx {{ position: absolute; left: 260px; top: {150 + ch + 40}px; display: flex; gap: 16px; opacity: 0; }}
    #rt-dx span {{ padding: 14px 30px; border-radius: 999px; font-size: 42px; font-weight: 800; }}
    #rt-dx .a {{ background: {RED}; color: #fff; }} #rt-dx .b {{ background: rgba(255,255,255,0.14); color: #fff; }}
    #rt-src {{ position: absolute; left: 1100px; top: {150 + ch + 14}px; width: 560px; text-align: right; font-size: 28px; color: rgba(255,255,255,0.5); }}''',
f'''    <div id="rt-clip" class="clip" data-start="0" data-duration="{FD}" data-layout-allow-overlap><div id="rt-w">
      <div id="rt-clock" class="mono">03:07<span>AM</span></div>
      <div id="rt-ecg"><img id="rt-img" src="assets/ptbxl-11944.webp" alt="Real 12-lead ECG, anterior STEMI" />{hl}</div>
      <div id="rt-src" class="mono">Real ECG · PTB-XL (CC BY 4.0)</div>
      <div id="rt-dx"><span class="a">Anterior STEMI</span><span class="b">Reperfuse now</span></div>
    </div></div>''',
f'''    tl.fromTo('#rt-clock', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, 0.05);
    tl.fromTo('#rt-ecg', {{ opacity: 0, scale: 1.08 }}, {{ opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out' }}, 0.1);
    tl.fromTo('#rt-ecg', {{ scale: 1 }}, {{ scale: 1.03, duration: {FD - 1.0:.2f}, ease: 'none', immediateRender: false }}, 0.8);
    tl.fromTo('#rt-src', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, 0.6);
    tl.fromTo('.hl', {{ opacity: 0, scale: 1.1 }}, {{ opacity: 1, scale: 1, duration: 0.35, ease: 'power3.out', stagger: 0.2 }}, {f_(SAY['L16']) + 0.8:.3f});
    tl.fromTo('#rt-dx', {{ opacity: 0, scale: 0.9 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.8)' }}, {f_(SAY['L17']):.3f});
{out('#rt-w', FD - 0.3, 0.3)}''')

# ---------- outro
OD = r3(END - G0); o = lambda v: r3(v - G0)
W('outro', f'''    #ou-w {{ position: absolute; inset: 0; }}
    #ou-logo {{ position: absolute; left: 230px; top: 330px; width: 420px; height: 340px; border-radius: 40px; background: #fff;
      display: flex; align-items: center; justify-content: center; box-shadow: 0 30px 90px rgba(0,0,0,0.45); }}
    #ou-logo img {{ width: 300px; height: auto; }}
    #ou-t {{ position: absolute; left: 760px; top: 300px; width: 1000px; font-size: 104px; font-weight: 800; letter-spacing: -0.035em; }}
    #ou-s {{ position: absolute; left: 760px; top: 430px; width: 1000px; font-size: 50px; font-weight: 700; color: #6fe0cf; }}
    #ou-cta {{ position: absolute; left: 760px; top: 540px; }}
    #ou-cta span {{ display: inline-block; padding: 18px 40px; border-radius: 999px; background: {TEAL}; font-size: 40px; font-weight: 800; color: {NAVY}; }}
    #ou-h {{ position: absolute; left: 760px; top: 660px; font-weight: 600; font-size: 32px; color: {GOLD}; }}
    #ou-by {{ position: absolute; left: 760px; top: 712px; width: 900px; font-size: 28px; font-weight: 600; color: {MUTE}; }}''',
f'''    <div id="ou-clip" class="clip" data-start="0" data-duration="{OD}" data-layout-allow-overlap><div id="ou-w">
      <div id="ou-logo"><img src="assets/logo-full.png" alt="MedWise" /></div>
      <div id="ou-t">MedWise ECG</div>
      <div id="ou-s">From the basics to the bedside.</div>
      <div id="ou-cta"><span>Try the ECG Lab today</span></div>
      <div id="ou-h" class="mono">@medwisee</div>
      <div id="ou-by">Built by Dr Omprakash, DNB Medicine resident</div>
    </div></div>''',
f'''    tl.fromTo('#ou-logo', {{ opacity: 0, scale: 0.86 }}, {{ opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.5)' }}, 0.1);
{up('#ou-t', o(SAY['L18']))}
{up('#ou-s', o(SAY['L18']) + 1.0, 24)}
    tl.fromTo('#ou-cta', {{ opacity: 0, scale: 0.9 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.8)' }}, {o(send('L18')) + 0.2:.3f});
    tl.fromTo('#ou-h', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, {o(send('L18')) + 0.6:.3f});
    tl.fromTo('#ou-by', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, {o(send('L18')) + 1.0:.3f});
    tl.fromTo('#ou-cta span', {{ scale: 1 }}, {{ scale: 1.05, duration: 0.6, ease: 'sine.inOut', yoyo: true, repeat: 1, immediateRender: false }}, {o(send('L18')) + 1.6:.3f});
    tl.to('#ou-w', {{ opacity: 0, duration: 0.8 }}, {OD - 0.9:.3f});''')

# ---------- captions for the narrated scenes without their own on-screen words (cold open, rewind, return)
SUB = {'L01': '3:07 AM.', 'L02': 'A nurse hands you an ECG… and every line looks the same.', 'L03': "So let's go back. To the very first beat.",
       'L15': '3:07 AM. Same ECG.', 'L16': 'Now you see it: ST elevation, V1 to V4.'}
subs = [(n, SAY[n], min(send(n) + 0.5, T['C'] if n < 'L04' else SAY['L17'])) for n in SUB]
W('subs', '''    .sb { position: absolute; left: 160px; top: 966px; width: 1600px; text-align: center; font-size: 40px; font-weight: 700; color: #fff;
      text-shadow: 0 2px 14px rgba(0,0,0,0.7); opacity: 0; }''',
f'''    <div id="sb-clip" class="clip" data-start="0" data-duration="{END}" data-layout-allow-overlap>
{chr(10).join(f'      <div id="sb-{n}" class="sb">{SUB[n]}</div>' for n, a, b in subs)}
    </div>''',
'\n'.join(f"    tl.fromTo('#sb-{n}', {{ opacity: 0, y: 12 }}, {{ opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }}, {r3(a)});\n    tl.to('#sb-{n}', {{ opacity: 0, duration: 0.18 }}, {r3(b - 0.18)});" for n, a, b in subs))

# ---------- index: one mixed soundtrack (scripts/mix.py)
hosts = [('bg', 0, END, 0), ('cold', 0, T['B'], 1), ('rewind', T['B'], r3(T['C'] - T['B']), 1), ('lab', C, LD, 1), ('path', E0, ED, 1),
         ('ret', F0, FD, 1), ('outro', G0, OD, 1), ('subs', 0, END, 2)]
host_html = '\n'.join(f'      <div id="{h}" data-composition-id="{h}" data-composition-src="compositions/{h}.html" data-start="{a}" data-duration="{d}" data-track-index="{t}" data-track-kind="graphics" data-width="1920" data-height="1080"></div>' for h, a, d, t in hosts)
open('index.html', 'w').write(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: {NAVY}; }}
      #root {{ position: relative; width: 100%; height: 100%; }}
    </style>
  </head>
  <body>
    <!-- MedWise ECG launch film, 16:9, "3:07 AM". Plan: ../launch-plan.md. Regenerate with: python3 gen.py -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="{END}" data-width="1920" data-height="1080">
{host_html}
      <audio id="mix" class="clip" src="assets/audio/mix.mp3" data-start="0" data-duration="{END}" data-volume="1" data-track-index="10"></audio>
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
''')
print('END', END, 'scenes', [(h, a, d) for h, a, d, t in hosts])

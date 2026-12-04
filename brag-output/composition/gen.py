# Generates index.html and compositions/*.html for the MedWise ECG video (v2: "from basics to the bedside").
# Run: python3 gen.py   Plan: ../brag-plan.md. Phone footage is pre-composited by ../work/build-screen.py.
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
# scene boundaries: hook | promise | who | L1 | L2 | L3 | L4 | quote | inside | outro
CUTS = [0, B(3), B(5), B(7), B(12), B(15), B(18), B(20), B(23), B(25), 60]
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

# ---------- hook: one real-speed heartbeat from the lab model, on correctly scaled ECG paper (20 px = 1 mm)
bt = json.load(open('assets/beat.json')); beat = bt['beat'] * 2; dt = bt['dt']
MM = 20; PXMS = MM * 25 / 1000; X0, Y0, GAIN = 20, 300, MM * 10   # 25 mm/s, 10 mm/mV
pts = [(X0 + i * dt * PXMS, Y0 - v * GAIN) for i, v in enumerate(beat)]
path = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
lx = lambda i: X0 + i * dt * PXMS
HD = CUTS[1]
W('hook', f'''    #hk-w {{ position: absolute; inset: 0; }}
    #hk-t1 {{ position: absolute; left: 120px; top: 300px; width: 768px; font-size: 76px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.02; }}
    #hk-t2 {{ position: absolute; left: 120px; top: 400px; width: 768px; font-size: 52px; font-weight: 700; color: #6fe0cf; opacity: 0; }}
    #hk-card {{ position: absolute; left: 90px; top: 560px; width: 900px; height: 460px; border-radius: 22px; overflow: hidden; opacity: 0;
      background-color: #fff6f4; box-shadow: 0 30px 80px rgba(0,0,0,0.45);
      background-image: linear-gradient(#eba3a3 2px, transparent 2px), linear-gradient(90deg, #eba3a3 2px, transparent 2px),
        linear-gradient(#f6d3d1 1px, transparent 1px), linear-gradient(90deg, #f6d3d1 1px, transparent 1px);
      background-size: {MM*5}px {MM*5}px, {MM*5}px {MM*5}px, {MM}px {MM}px, {MM}px {MM}px; background-position: 0 0, 0 0, 0 0, 0 0; }}
    #hk-svg {{ position: absolute; left: 0; top: 0; }}
    #hk-trace {{ fill: none; stroke: #1a1c49; stroke-width: 5; stroke-linejoin: round; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1; }}
    .lb {{ position: absolute; font-family: "Chivo Mono", monospace; font-weight: 600; font-size: 40px; color: #c0392b; transform: translateX(-50%); opacity: 0; }}
    #hk-tag {{ position: absolute; left: 120px; top: 1036px; font-family: "Chivo Mono", monospace; font-size: 28px; color: rgba(255,255,255,0.6); opacity: 0; }}
    #hk-t3 {{ position: absolute; left: 120px; top: 1120px; width: 660px; font-size: 54px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.08; opacity: 0; }}''',
f'''    <div id="hk-clip" class="clip" data-start="0" data-duration="{HD}" data-layout-allow-overlap><div id="hk-w">
      <div id="hk-t1">Never read an ECG?</div>
      <div id="hk-t2">Start with one heartbeat.</div>
      <div id="hk-card">
        <svg id="hk-svg" width="900" height="460" viewBox="0 0 900 460"><path id="hk-trace" pathLength="1" d="{path}" /></svg>
        <div id="hk-lp" class="lb" style="left:{lx(bt['p']):.0f}px; top:{Y0 - beat[bt['p']]*GAIN - 70:.0f}px">P</div>
        <div id="hk-lq" class="lb" style="left:{lx(bt['r']):.0f}px; top:{Y0 - beat[bt['r']]*GAIN - 62:.0f}px">QRS</div>
        <div id="hk-lt" class="lb" style="left:{lx(bt['t']):.0f}px; top:{Y0 - beat[bt['t']]*GAIN - 70:.0f}px">T</div>
      </div>
      <div id="hk-tag">Lab heart model · lead II · 25 mm/s</div>
      <div id="hk-t3">MedWise ECG takes you from here…</div>
    </div></div>''',
f'''    tl.fromTo('#hk-card', {{ opacity: 0, y: 40 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }}, 0.5);
{up('#hk-t2', 0.9, 20)}
    tl.to('#hk-trace', {{ strokeDashoffset: 0, duration: {len(beat) * dt / 1000:.3f}, ease: 'none' }}, 1.25);
    tl.fromTo('#hk-tag', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, 1.4);
    tl.fromTo('#hk-lp', {{ opacity: 0, y: 14 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: 'back.out(2)' }}, 2.7);
    tl.fromTo('#hk-lq', {{ opacity: 0, y: 14 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: 'back.out(2)' }}, 2.95);
    tl.fromTo('#hk-lt', {{ opacity: 0, y: 14 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: 'back.out(2)' }}, 3.2);
{up('#hk-t3', 3.55, 24)}
    tl.to('#hk-w', {{ opacity: 0, duration: 0.22, ease: 'power1.in' }}, {HD - 0.24:.3f});''')

# ---------- promise: the real 12-lead, reviewed key from realEcgs.json (ptbxl-11944)
PRD = round(CUTS[2] - CUTS[1], 3)
W('promise', '''    #pr-w { position: absolute; inset: 0; }
    #pr-t1 { position: absolute; left: 120px; top: 300px; width: 768px; font-size: 76px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.02; opacity: 0; }
    #pr-t2 { position: absolute; left: 120px; top: 390px; width: 768px; font-size: 52px; font-weight: 700; color: #6fe0cf; opacity: 0; }
    #pr-ecg { position: absolute; left: 40px; top: 540px; width: 1000px; height: 497px; border-radius: 22px; overflow: hidden; background: #fff; box-shadow: 0 30px 80px rgba(0,0,0,0.45); opacity: 0; }
    #pr-img { position: absolute; left: 10px; top: 10px; width: 980px; height: 477px; }
    #pr-cr { position: absolute; left: 120px; top: 1054px; font-family: "Chivo Mono", monospace; font-size: 28px; color: rgba(255,255,255,0.6); opacity: 0; }
    #pr-dx { position: absolute; left: 120px; top: 1110px; display: flex; gap: 14px; opacity: 0; }
    #pr-dx span { padding: 12px 24px; border-radius: 999px; font-size: 36px; font-weight: 800; }
    #pr-dx .a { background: #e0503f; color: #fff; } #pr-dx .b { background: rgba(255,255,255,0.12); color: #fff; }''',
f'''    <div id="pr-clip" class="clip" data-start="0" data-duration="{PRD}" data-layout-allow-overlap><div id="pr-w">
      <div id="pr-t1">…to reading this</div>
      <div id="pr-t2">at the bedside.</div>
      <div id="pr-ecg"><img id="pr-img" src="assets/ptbxl-11944.webp" alt="Real 12-lead ECG, anterior STEMI" /></div>
      <div id="pr-cr">Real ECG · PTB-XL (CC BY 4.0)</div>
      <div id="pr-dx"><span class="a">Anterior STEMI</span><span class="b">Reperfuse now</span></div>
    </div></div>''',
f'''{up('#pr-t1', 0.05)}
    tl.fromTo('#pr-ecg', {{ opacity: 0, scale: 0.94 }}, {{ opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' }}, 0.15);
    tl.fromTo('#pr-ecg', {{ scale: 1 }}, {{ scale: 1.05, duration: {PRD - 0.7:.2f}, ease: 'none', immediateRender: false }}, 0.65);
    tl.fromTo('#pr-cr', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, 0.5);
{up('#pr-t2', 0.6, 20)}
    tl.fromTo('#pr-dx', {{ opacity: 0, scale: 0.9 }}, {{ opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.8)' }}, 2.0);
    tl.to('#pr-w', {{ opacity: 0, duration: 0.22 }}, {PRD - 0.24:.3f});''')

# ---------- phone: one pre-composited full-frame video (assets/clips/screen.webm) + headlines
segs = [('who', "WHO IT'S FOR", 'Tell it who you are.', 'Student, intern, resident or physician: it suggests where to start.'),
        ('l1', 'LEVEL 1 OF 4 · FOUNDATIONS', 'Name every wave. Measure every interval.', 'For students and anyone starting from zero'),
        ('l2', 'LEVEL 2 OF 4 · READING', 'Read an unknown ECG in order, unaided.', 'For final-year students and interns'),
        ('l3', 'LEVEL 3 OF 4 · EMERGENCIES', 'The right action in 30 seconds.', 'The ECGs that kill · for interns and residents'),
        ('l4', 'LEVEL 4 OF 4 · ADVANCED', 'Mimics, pacing and <span style="white-space: nowrap">pre-excitation.</span>', 'For residents and exam aspirants')]
P0 = CUTS[2]; PD = round(CUTS[7] - P0, 3)
heads, js = [], []
for i, (n, chip, h1, h2) in enumerate(segs):
    a = round(CUTS[2 + i] - P0, 3); b = round(CUTS[3 + i] - P0, 3)
    heads.append(f'      <div id="ph-h-{n}" class="hd"><div class="ch">{chip}</div><div class="h1">{h1}</div><div class="h2">{h2}</div></div>')
    js.append(f"    tl.fromTo('#ph-h-{n} .ch', {{ opacity: 0, x: -20 }}, {{ opacity: 1, x: 0, duration: 0.35, ease: 'power3.out' }}, {a + 0.05:.3f});")
    js.append(f"    tl.fromTo('#ph-h-{n} .h1', {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }}, {a + 0.2:.3f});")
    js.append(f"    tl.fromTo('#ph-h-{n} .h2', {{ opacity: 0, y: 18 }}, {{ opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }}, {a + 0.5:.3f});")
    js.append(f"    tl.fromTo('#ph-rail .s{i}', {{ opacity: 0.18 }}, {{ opacity: 1, duration: 0.3, immediateRender: false }}, {a + 0.05:.3f});" if i else '')
    if i < len(segs) - 1: js.append(f"    tl.to('#ph-h-{n}', {{ opacity: 0, y: -14, duration: 0.2, ease: 'power2.in' }}, {b - 0.24:.3f});")
    if i: js.append(f"    tl.fromTo('#ph-dip', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.12, ease: 'power1.in', immediateRender: false }}, {a - 0.12:.3f});\n    tl.to('#ph-dip', {{ opacity: 0, duration: 0.18, ease: 'power1.out' }}, {a:.3f});")
W('phone', '''    #ph-bezel { position: absolute; left: 290px; top: 540px; width: 500px; height: 1050px; border-radius: 66px; background: #06071a;
      box-shadow: 0 40px 120px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(255,255,255,0.10); }
    #ph-scr { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; object-fit: contain; }
    #ph-over { position: absolute; inset: 0; }
    #ph-dip { position: absolute; left: 304px; top: 554px; width: 472px; height: 1022px; border-radius: 52px; background: #06071a; opacity: 0; }
    #ph-in { position: absolute; left: 280px; top: 530px; width: 520px; height: 1070px; background: #14163d; border-radius: 70px; }
    #ph-rail { position: absolute; left: 810px; top: 300px; display: flex; flex-direction: column; gap: 10px; }
    #ph-rail div { width: 10px; height: 40px; border-radius: 6px; background: #18ab97; opacity: 0; }
    .hd { position: absolute; left: 120px; top: 296px; width: 680px; }
    .ch { font-family: "Chivo Mono", monospace; font-weight: 600; font-size: 28px; color: #e2a946; letter-spacing: 0.04em; opacity: 0; }
    .h1 { margin-top: 12px; font-size: 52px; font-weight: 800; letter-spacing: -0.025em; line-height: 1.05; opacity: 0; }
    .h2 { margin-top: 10px; font-size: 30px; font-weight: 600; color: #6fe0cf; line-height: 1.2; opacity: 0; }''',
f'''    <div id="ph-bezel" class="clip" data-start="0" data-duration="{PD}" data-track-index="1"></div>
    <video id="ph-scr" class="clip" data-start="0" data-duration="{PD}" data-track-index="2" muted playsinline src="assets/clips/screen.webm"></video>
    <div id="ph-over" class="clip" data-start="0" data-duration="{PD}" data-track-index="4" data-layout-allow-overlap><div id="ph-dip"></div><div id="ph-in"></div></div>
    <div id="ph-texts" class="clip" data-start="0" data-duration="{PD}" data-track-index="5" data-layout-allow-overlap>
{chr(10).join(heads)}
      <div id="ph-rail"><div class="s1"></div><div class="s2"></div><div class="s3"></div><div class="s4"></div></div>
    </div>''',
"    tl.fromTo('#ph-in', { opacity: 1, y: 0 }, { opacity: 0, y: 140, duration: 0.55, ease: 'power3.out' }, 0);\n" + '\n'.join(j for j in js if j)
 + f"\n    tl.to('#ph-texts, #ph-bezel, #ph-scr', {{ opacity: 0, duration: 0.22 }}, {PD - 0.24:.3f});")

# ---------- quote: the founder's own line from the Home page (src/ecg/components/Founder.tsx), text only
QD = round(CUTS[8] - CUTS[7], 3)
lines = ['I built MedWise ECG', 'because I wished', "I'd had it when", 'ECGs scared me.']
W('quote', '''    #qu-w { position: absolute; inset: 0; transform-origin: 120px 600px; }
    #qu-m { position: absolute; left: 124px; top: 330px; font-size: 170px; font-weight: 800; color: #e2a946; line-height: 1; opacity: 0; }
    .ql { position: absolute; left: 120px; width: 768px; font-size: 70px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; opacity: 0; }
    #qu-by { position: absolute; left: 120px; top: 900px; width: 660px; font-size: 36px; font-weight: 700; color: #6fe0cf; line-height: 1.25; opacity: 0; }
    #qu-by span { display: block; font-weight: 600; font-size: 30px; color: #c7cbdb; }''',
f'''    <div id="qu-clip" class="clip" data-start="0" data-duration="{QD}" data-layout-allow-overlap><div id="qu-w">
      <div id="qu-m">“</div>
{chr(10).join(f'      <div id="qu-l{i}" class="ql" style="top:{480 + i * 80}px">{t}</div>' for i, t in enumerate(lines))}
      <div id="qu-by">Dr Omprakash<span>DNB Medicine resident, founder of MedWise</span></div>
    </div></div>''',
f'''    tl.fromTo('#qu-m', {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }}, 0.05);
{chr(10).join(up(f'#qu-l{i}', round(0.25 + i * 0.55, 2), 24) for i in range(4))}
{up('#qu-by', 2.7, 16)}
    tl.fromTo('#qu-w', {{ scale: 1 }}, {{ scale: 1.03, duration: {QD:.2f}, ease: 'none', immediateRender: false }}, 0);
    tl.to('#qu-w', {{ opacity: 0, duration: 0.22 }}, {QD - 0.24:.3f});''')

# ---------- inside: numbers from the app's own data
ID = round(CUTS[9] - CUTS[8], 3)
rows = ['4 levels · 24 units · 12 lab modules', '242 real ECGs, doctor-reviewed answer keys', 'Free to start. Works offline on your phone.']
W('inside', '''    #in-w { position: absolute; inset: 0; }
    #in-h { position: absolute; left: 120px; top: 320px; width: 768px; font-size: 66px; font-weight: 800; letter-spacing: -0.03em; opacity: 0; }
    .row { position: absolute; left: 120px; width: 660px; display: flex; align-items: center; gap: 24px; font-size: 40px; font-weight: 700; line-height: 1.15; opacity: 0; }
    .row svg { flex: none; }''',
f'''    <div id="in-clip" class="clip" data-start="0" data-duration="{ID}" data-layout-allow-overlap><div id="in-w">
      <div id="in-h">Inside the app</div>
{chr(10).join(f'      <div id="in-r{i}" class="row" style="top:{480 + i * 170}px"><svg width="60" height="60" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#18ab97"/><path d="M6.5 12.5 L10.5 16.5 L17.5 8.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>{t}</span></div>' for i, t in enumerate(rows))}
    </div></div>''',
f'''{up('#in-h', 0.05)}
{chr(10).join(f"    tl.fromTo('#in-r{i}', {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: 'power3.out' }}, {0.35 + i * 0.3:.2f});" for i in range(3))}
    tl.to('#in-w', {{ opacity: 0, duration: 0.22 }}, {ID - 0.24:.3f});''')

# ---------- outro
OD = round(60 - CUTS[9], 3)
W('outro', '''    #ou-w { position: absolute; inset: 0; transform-origin: 120px 700px; }
    #ou-logo { position: absolute; left: 120px; top: 340px; width: 400px; height: 300px; border-radius: 36px; background: #fff;
      display: flex; align-items: center; justify-content: center; box-shadow: 0 30px 90px rgba(0,0,0,0.45); }
    #ou-logo img { width: 290px; height: auto; }
    #ou-t { position: absolute; left: 120px; top: 690px; width: 760px; font-size: 88px; font-weight: 800; letter-spacing: -0.035em; }
    #ou-s { position: absolute; left: 120px; top: 810px; width: 560px; font-size: 44px; font-weight: 700; color: #6fe0cf; line-height: 1.2; }
    #ou-cta { position: absolute; left: 120px; top: 980px; }
    #ou-cta span { display: inline-block; padding: 18px 36px; border-radius: 999px; background: #18ab97; font-size: 40px; font-weight: 800; color: #0d0f2a; }
    #ou-h { position: absolute; left: 120px; top: 1120px; font-family: "Chivo Mono", monospace; font-weight: 600; font-size: 38px; color: #e2a946; }''',
f'''    <div id="ou-clip" class="clip" data-start="0" data-duration="{OD}" data-layout-allow-overlap><div id="ou-w">
      <div id="ou-logo"><img src="assets/logo-full.png" alt="MedWise" /></div>
      <div id="ou-t">MedWise ECG</div>
      <div id="ou-s">From basics to the bedside.</div>
      <div id="ou-cta"><span>Start free · link in bio</span></div>
      <div id="ou-h">@medwisee</div>
    </div></div>''',
f'''    tl.fromTo('#ou-logo', {{ opacity: 0, scale: 0.86 }}, {{ opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.5)' }}, 0.1);
{up('#ou-t', 0.5)}
{up('#ou-s', 0.9, 24)}
    tl.fromTo('#ou-cta', {{ opacity: 0, scale: 0.9 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.8)' }}, 1.5);
    tl.fromTo('#ou-h', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, 1.9);
    tl.fromTo('#ou-w', {{ scale: 1 }}, {{ scale: 1.04, duration: {OD - 2.3:.2f}, ease: 'none', immediateRender: false }}, 2.3);
    tl.fromTo('#ou-cta span', {{ scale: 1 }}, {{ scale: 1.06, duration: 0.55, ease: 'sine.inOut', yoyo: true, repeat: 3, immediateRender: false }}, 2.4);''')

# ---------- index
hosts = [('bg', 0, 60, 0), ('hook', 0, CUTS[1], 1), ('promise', CUTS[1], PRD, 1), ('phone', CUTS[2], PD, 1),
         ('quote', CUTS[7], QD, 1), ('inside', CUTS[8], ID, 1), ('outro', CUTS[9], OD, 1)]
host_html = '\n'.join(f'      <div id="{h}" data-composition-id="{h}" data-composition-src="compositions/{h}.html" data-start="{a}" data-duration="{d}" data-track-index="{t}" data-track-kind="graphics" data-width="1080" data-height="1920"></div>' for h, a, d, t in hosts)
IMP = ['impactSoft_medium_001', 'impactSoft_medium_004', 'impactSoft_medium_002']
sfx = [(c, IMP[i % 3], 0.4) for i, c in enumerate(CUTS[1:10])]
sfx += [(t, 'click2', 0.35) for t in (2.7, 2.95, 3.2)] + [(round(CUTS[8] + 0.35 + i * 0.3, 3), 'click2', 0.3) for i in range(3)] + [(round(CUTS[9] + 0.12, 3), 'bong_001', 0.5)]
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
    <!-- MedWise ECG, 60 s vertical: from basics to the bedside. Plan: ../brag-plan.md. Regenerate with: python3 gen.py -->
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

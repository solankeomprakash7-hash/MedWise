# Generates index.html and compositions/*.html for the MedWise ECG brag video. Run: python3 gen.py
import os
os.makedirs('compositions', exist_ok=True)
FONTS = '''
    @font-face { font-family: "Chivo"; font-weight: 400; src: url("assets/fonts/chivo-latin-400-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo"; font-weight: 600; src: url("assets/fonts/chivo-latin-600-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo"; font-weight: 700; src: url("assets/fonts/chivo-latin-700-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo"; font-weight: 800; src: url("assets/fonts/chivo-latin-800-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo Mono"; font-weight: 500; src: url("assets/fonts/chivo-mono-latin-500-normal.woff2") format("woff2"); }
    @font-face { font-family: "Chivo Mono"; font-weight: 600; src: url("assets/fonts/chivo-mono-latin-600-normal.woff2") format("woff2"); }
    #root { position: absolute; inset: 0; font-family: "Chivo", sans-serif; color: #fff; }
    .mono { font-family: "Chivo Mono", monospace; }'''
B = lambda n: round(0.267 + 2.1825 * n, 3)  # bar lines of the 110 BPM track
CUTS = [0, B(2), B(4), B(7), B(10), B(14), B(17), B(20), B(23), 60]  # scene boundaries
def scene(cid, w_css, body, js):
    return f'''<template>
  <style>{FONTS}
{w_css}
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
# ---------- bg
open('compositions/bg.html','w').write(scene('bg', '''    #root { background: radial-gradient(120% 75% at 50% 40%, #22265c 0%, #14163d 55%, #0b0c24 100%); }
    #bg-glow { position: absolute; left: -200px; top: 300px; width: 1480px; height: 1300px; opacity: 0.8;
      background: radial-gradient(closest-side, rgba(24, 171, 151, 0.22), rgba(24, 171, 151, 0)); }''',
'''    <div id="bg-clip" class="clip" data-start="0" data-duration="60" data-layout-ignore><div id="bg-glow"></div></div>''',
'''    tl.fromTo('#bg-glow', { x: -60, y: 0 }, { x: 60, y: -80, duration: 60, ease: 'sine.inOut' }, 0);'''))
# ---------- hook
open('compositions/hook.html','w').write(scene('hook', '''    #hk-w { position: absolute; inset: 0; }
    #hk-t1 { position: absolute; left: 120px; top: 300px; width: 760px; font-size: 74px; font-weight: 800; letter-spacing: -0.03em; line-height: 1; }
    #hk-cd { position: absolute; left: 120px; top: 400px; height: 130px; width: 400px; font-family: "Chivo Mono", monospace; font-weight: 600; font-size: 110px; color: #e2a946; }
    #hk-cd span { position: absolute; left: 0; top: 0; opacity: 0; }
    #hk-cd #hk-c0 { opacity: 1; }
    #hk-ecg { position: absolute; left: 40px; top: 570px; width: 1000px; height: 497px; border-radius: 22px; overflow: hidden; background: #fff;
      box-shadow: 0 30px 80px rgba(0,0,0,0.45); }
    #hk-img { position: absolute; left: 10px; top: 10px; width: 980px; height: 477px; }
    #hk-t2 { position: absolute; left: 120px; top: 1150px; width: 660px; font-size: 72px; font-weight: 800; letter-spacing: -0.03em; color: #6fe0cf; opacity: 0; }
    #hk-cr { position: absolute; left: 120px; top: 1084px; font-family: "Chivo Mono", monospace; font-size: 28px; color: rgba(255,255,255,0.6); }
    #hk-dip { position: absolute; inset: 0; background: #0d0f2a; opacity: 0; }''',
'''    <div id="hk-clip" class="clip" data-start="0" data-duration="4.632" data-layout-allow-overlap><div id="hk-w">
      <div id="hk-t1">You have 30 seconds.</div>
      <div id="hk-cd"><span id="hk-c0">0:30</span><span id="hk-c1">0:29</span><span id="hk-c2">0:28</span><span id="hk-c3">0:27</span><span id="hk-c4">0:26</span></div>
      <div id="hk-ecg"><img id="hk-img" src="assets/ptbxl-11944.webp" alt="Real 12-lead ECG, anterior STEMI" /></div>
      <div id="hk-cr">Real ECG · PTB-XL (CC BY 4.0)</div>
      <div id="hk-t2">Can you read it?</div>
      <div id="hk-dip"></div>
    </div></div>''',
'''    tl.fromTo('#hk-ecg', { scale: 1.0, y: 10 }, { scale: 1.07, y: 0, duration: 4.6, ease: 'none' }, 0);
    for (let i = 1; i <= 4; i++) { tl.to('#hk-c' + (i - 1), { opacity: 0, duration: 0.05 }, i); tl.fromTo('#hk-c' + i, { opacity: 0, y: -18 }, { opacity: 1, y: 0, duration: 0.18, ease: 'power3.out' }, i); }
    tl.fromTo('#hk-t2', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' }, 1.9);
    tl.to('#hk-dip', { opacity: 1, duration: 0.22, ease: 'power1.in' }, 4.4);'''))
# ---------- phone
clips = [('home', 'Meet MedWise ECG.', 'From the first P wave to the bedside.'),
         ('placement', 'Find your level.', '12 questions · about 10 minutes'),
         ('learn', 'Four levels. 24 short units.', '10–15 minutes each'),
         ('lab', 'Watch the heart write its own ECG.', '12 lab modules · live heart model'),
         ('drill', 'Read real 12-leads.', '242 reviewed ECGs · graded step by step'),
         ('emergency', '30 seconds per ECG.', 'Emergency mode')]
P0 = CUTS[1]; PD = round(CUTS[7] - P0, 3)
vids, heads, js = [], [], []
for i, (n, h1, h2) in enumerate(clips):
    a = round(CUTS[1 + i] - P0, 3); b = round(CUTS[2 + i] - P0, 3)
    vids.append(f'    <video id="ph-v-{n}" class="clip vid" data-start="{a}" data-duration="{round(b - a, 3)}" data-track-index="{2 + i % 2}" muted playsinline src="assets/clips/{n}.mp4"></video>')
    heads.append(f'      <div id="ph-h-{n}" class="hd"><div class="h1">{h1}</div><div class="h2">{h2}</div></div>')
    js.append(f"    tl.fromTo('#ph-h-{n} .h1', {{ opacity: 0, y: 34 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }}, {a + 0.05});")
    js.append(f"    tl.fromTo('#ph-h-{n} .h2', {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }}, {a + 0.32});")
    js.append(f"    tl.to('#ph-h-{n}', {{ opacity: 0, y: -16, duration: 0.2, ease: 'power2.in' }}, {round(b - 0.24, 3)});")
    if i: js.append(f"    tl.fromTo('#ph-dip', {{ opacity: 0 }}, {{ opacity: 1, duration: 0.12, ease: 'power1.in', immediateRender: false }}, {round(a - 0.12, 3)});\n    tl.to('#ph-dip', {{ opacity: 0, duration: 0.18, ease: 'power1.out' }}, {a});")
open('compositions/phone.html','w').write(scene('phone', '''    #ph-bezel { position: absolute; left: 290px; top: 520px; width: 500px; height: 1050px; border-radius: 66px; background: #06071a;
      box-shadow: 0 40px 120px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(255,255,255,0.10); }
    #ph-scr { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; object-fit: contain; }
    #ph-over { position: absolute; inset: 0; pointer-events: none; }
    #ph-dip { position: absolute; left: 304px; top: 534px; width: 472px; height: 1022px; border-radius: 52px; background: #06071a; opacity: 0; }
    #ph-in { position: absolute; left: 280px; top: 510px; width: 520px; height: 1070px; background: #14163d; border-radius: 70px; }
    .hd { position: absolute; left: 120px; top: 296px; width: 768px; }
    .h1 { font-size: 60px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.02; opacity: 0; }
    .h2 { margin-top: 12px; font-size: 34px; font-weight: 600; color: #6fe0cf; opacity: 0; }''',
f'''    <div id="ph-bezel" class="clip" data-start="0" data-duration="{PD}" data-track-index="1"></div>
    <video id="ph-scr" class="clip" data-start="0" data-duration="{PD}" data-track-index="2" muted playsinline src="assets/clips/screen.webm"></video>
    <div id="ph-over" class="clip" data-start="0" data-duration="{PD}" data-track-index="4" data-layout-allow-overlap><div id="ph-dip"></div><div id="ph-in"></div></div>
    <div id="ph-texts" class="clip" data-start="0" data-duration="{PD}" data-track-index="5" data-layout-allow-overlap>
{chr(10).join(heads)}
    </div>''',
"    tl.fromTo('#ph-in', { opacity: 1, y: 0 }, { opacity: 0, y: 140, duration: 0.55, ease: 'power3.out' }, 0);\n" + '\n'.join(js)).replace('<div id="root"', '<div id="root"'))
# ---------- trust
rows = ['Answer keys reviewed by a doctor', 'Works on your phone, even offline', 'No account needed to start', 'Student plan from ₹199 a month']
TD = round(CUTS[8] - CUTS[7], 3)
rows_html = '\n'.join(f'      <div id="tr-r{i}" class="row" style="top:{560 + i * 150}px"><svg width="64" height="64" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#18ab97"/><path d="M6.5 12.5 L10.5 16.5 L17.5 8.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>{t}</span></div>' for i, t in enumerate(rows))
rows_js = '\n'.join(f"    tl.fromTo('#tr-r{i}', {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.4, ease: 'power3.out' }}, {round(0.6 + i * 1.091, 3)});" for i in range(4))
open('compositions/trust.html','w').write(scene('trust', '''    #tr-w { position: absolute; inset: 0; }
    #tr-h { position: absolute; left: 120px; top: 320px; width: 768px; font-size: 64px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.02; }
    .row { position: absolute; left: 120px; width: 660px; display: flex; align-items: center; gap: 24px; font-size: 40px; font-weight: 700; line-height: 1.15; opacity: 0; }
    .row svg { flex: none; }''',
f'''    <div id="tr-clip" class="clip" data-start="0" data-duration="{TD}" data-layout-allow-overlap><div id="tr-w">
      <div id="tr-h">Built for the ward,<br />and the night before exams.</div>
{rows_html}
    </div></div>''',
f'''    tl.fromTo('#tr-h', {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }}, 0.05);
{rows_js}
    tl.to('#tr-w', {{ opacity: 0, duration: 0.22 }}, {round(TD - 0.25, 3)});'''))
# ---------- outro
OD = round(60 - CUTS[8], 3)
open('compositions/outro.html','w').write(scene('outro', '''    #ou-w { position: absolute; inset: 0; transform-origin: 120px 700px; }
    #ou-logo { position: absolute; left: 120px; top: 340px; width: 400px; height: 300px; border-radius: 36px; background: #fff;
      display: flex; align-items: center; justify-content: center; box-shadow: 0 30px 90px rgba(0,0,0,0.45); }
    #ou-logo img { width: 290px; height: auto; }
    #ou-t { position: absolute; left: 120px; top: 690px; width: 760px; font-size: 88px; font-weight: 800; letter-spacing: -0.035em; }
    #ou-s { position: absolute; left: 120px; top: 810px; width: 560px; font-size: 40px; font-weight: 600; color: #c7cbdb; line-height: 1.25; }
    #ou-cta { position: absolute; left: 120px; top: 980px; }
    #ou-cta span { display: inline-block; padding: 18px 36px; border-radius: 999px; background: #18ab97; font-size: 40px; font-weight: 800; color: #0d0f2a; }
    #ou-h { position: absolute; left: 120px; top: 1120px; font-family: "Chivo Mono", monospace; font-weight: 600; font-size: 38px; color: #e2a946; }''',
f'''    <div id="ou-clip" class="clip" data-start="0" data-duration="{OD}" data-layout-allow-overlap><div id="ou-w">
      <div id="ou-logo"><img src="assets/logo-full.png" alt="MedWise" /></div>
      <div id="ou-t">MedWise ECG</div>
      <div id="ou-s">Read ECGs calmly and confidently.</div>
      <div id="ou-cta"><span>Start free · link in bio</span></div>
      <div id="ou-h">@medwisee</div>
    </div></div>''',
'''    tl.fromTo('#ou-logo', { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.5)' }, 0.1);
    tl.fromTo('#ou-t', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.65);
    tl.fromTo('#ou-s', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 1.2);
    tl.fromTo('#ou-cta', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.8)' }, 2.4);
    tl.fromTo('#ou-h', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 2.9);
    tl.fromTo('#ou-w', { scale: 1 }, { scale: 1.04, duration: 6.2, ease: 'none', immediateRender: false }, 3.3);
    tl.fromTo('#ou-cta span', { scale: 1 }, { scale: 1.06, duration: 0.55, ease: 'sine.inOut', yoyo: true, repeat: 7, immediateRender: false }, 3.4);'''))
# ---------- index
hosts = [('bg', 0, 60, 0), ('hook', 0, CUTS[1], 1), ('phone', CUTS[1], PD, 1), ('trust', CUTS[7], TD, 1), ('outro', CUTS[8], OD, 1)]
host_html = '\n'.join(f'      <div id="{h}" data-composition-id="{h}" data-composition-src="compositions/{h}.html" data-start="{a}" data-duration="{d}" data-track-index="{t}" data-track-kind="graphics" data-width="1080" data-height="1920"></div>' for h, a, d, t in hosts)
sfx = [(c, ['impactSoft_medium_001', 'impactSoft_medium_004', 'impactSoft_medium_002'][i % 3], 0.4) for i, c in enumerate(CUTS[1:9])]
sfx += [(float(t), 'click2', 0.35) for t in (1, 2, 3, 4)] + [(round(CUTS[7] + 0.6 + i * 1.091, 3), 'click2', 0.3) for i in range(4)] + [(round(CUTS[8] + 0.12, 3), 'bong_001', 0.5)]
sfx.sort()
DUR = {'bong_001': 0.11, 'click2': 0.05, 'impactSoft_medium_001': 0.17, 'impactSoft_medium_002': 0.13, 'impactSoft_medium_004': 0.14}
aud = ['      <audio id="music" class="clip" src="assets/audio/music.mp3" data-start="0" data-duration="60" data-volume="0.85" data-fade-out="1.5" data-track-index="10"></audio>']
aud += [f'      <audio id="sfx-{i:02d}" class="clip" src="assets/audio/{f}.wav" data-start="{t}" data-duration="{DUR[f]}" data-volume="{v}" data-track-index="{11 + i % 2}"></audio>' for i, (t, f, v) in enumerate(sfx)]
open('index.html','w').write(f'''<!doctype html>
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
    <!-- /brag: MedWise ECG, 60 s vertical. Plan: ../brag-plan.md. Regenerate with: python3 gen.py -->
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

"""HEART score reel, Vintage Engraving Collage variation.
Bakes paper pieces once (numpy/PIL, helpers from the style's collage_lib), then renders frames: pieces move on twos with overshoot,
real shadows, typewriter slips, ransom letters, rubber stamps and data engravings. Times are ORIGINAL recording seconds; the video plays at 1.2x."""
import sys, os, math, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
LIBDEMO = '/root/lemo-opuscar/styles/vintage-collage/demo'
sys.path.insert(0, LIBDEMO + '/src')
import collage_lib as L
from scipy import ndimage as ndi

FW, FH = 1080, 1920
PAPER = np.array([236, 223, 194.]); CARD = np.array([246, 238, 219.]); INK = np.array([34, 28, 23.])
OCHRE = np.array([198, 95, 58.]); TEAL = np.array([47, 127, 122.]); MUSTARD = np.array([225, 171, 59.]); NEWS = np.array([226, 222, 210.])
L.PAPER, L.PAPER_HI, L.INK = PAPER, CARD, INK
FD = LIBDEMO + '/fonts/'
def font(name, size): return ImageFont.truetype(FD + name, size)
TYPE = lambda s: font('CourierPrime-Regular.ttf', s); TYPEB = lambda s: font('CourierPrime-Bold.ttf', s)
FELL = lambda s: font('IMFeENrm28P.ttf', s); FELLSC = lambda s: font('IMFeENsc28P.ttf', s)
DIGIT = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', s) if os.path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf') else TYPEB(s)
RAW = '/tmp/claude-0/s/314972740964/scratchpad/col/raw/'

def u8(a): return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def rgba_img(col, alpha): return Image.fromarray(np.dstack([np.clip(col, 0, 255), np.clip(alpha * 255, 0, 255)]).astype(np.uint8), 'RGBA')

# ---------------- backgrounds: the paper table + torn flat colour sheets ----------------
def table(seed, sheets):
    cv = L.Canvas(FH, FW); cv.c[:] = PAPER
    cv.c *= L.paper_texture(FH, FW, seed=seed, fibers=700)[..., None]
    for k, (pts, col) in enumerate(sheets):
        L.flat_paper(cv, L.poly_mask(FH, FW, pts), col, seed + 10 + k, rough=6, shadow=.22)
    return u8(cv.c).convert('RGBA')

# ---------------- pieces ----------------
def slip(text, size=44, fnt=None, pad=(26, 14), col=CARD, ink=INK, seed=1, w=None, bbtext=None):
    f = fnt or TYPE(size); bb = list(f.getbbox(text))
    if bbtext: b2 = f.getbbox(bbtext); bb[1], bb[3] = b2[1], b2[3]
    tw = w or (bb[2] - bb[0]); th = size
    W_, H_ = tw + 2 * pad[0], int(th * 1.25) + 2 * pad[1]
    m = np.zeros((H_ + 8, W_ + 8)); m[4:-4, 4:-4] = 1
    body, _ = L.torn(m, rough=1.0, seed=seed, amp=.2)
    base = np.ones(body.shape + (3,)) * col * (1 + .03 * L.fbm(*body.shape, scales=(2, 8), weights=(.5, .5), seed=seed))[..., None]
    return {'img': rgba_img(base, body), 'text': text, 'font': f, 'ink': tuple(int(v) for v in ink), 'org': (4 + pad[0] - bb[0], 4 + pad[1] - bb[1] + int(size * .08))}

def chip(ch, i, size=120):
    styles = [(CARD, INK, DIGIT), (MUSTARD, INK, TYPEB), (INK, CARD, DIGIT), (TEAL, CARD, TYPEB), (NEWS, INK, DIGIT)]
    c, k, ff = styles[i % len(styles)]
    if ch.isalpha() and ff is DIGIT: ff = lambda s: FELL(s)
    s = slip(ch, fnt=ff(size), pad=(16 if ch != ',' else 8, 6), col=c, ink=k, seed=40 + i, bbtext='0' if ch == ',' else None)
    return s

def stamp(text, col, size=92, seed=3, rot=-8):
    f = TYPEB(size); bb = f.getbbox(text); w, h = bb[2] - bb[0] + 60, size + 50
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im)
    d.rectangle([6, 6, w - 7, h - 7], outline=255, width=7); d.text((30 - bb[0], 22 - bb[1]), text, font=f, fill=255)
    a = np.asarray(im, float) / 255
    a *= np.clip(.75 + .45 * L.fbm(h, w, scales=(1, 3), weights=(.6, .4), seed=seed), 0, 1)   # worn rubber
    img = rgba_img(np.ones((h, w, 3)) * col, a * .9)
    return {'img': img.rotate(rot, Image.BICUBIC, expand=True), 'stamp': True}

def heart_cut(width):
    im = Image.open(RAW + 'Gray490.png').convert('RGB'); a = np.asarray(im, float)
    g = a.mean(2); m = ndi.binary_fill_holes(ndi.binary_closing(g < 238, iterations=4))
    m = ndi.binary_opening(m, iterations=2)
    s = width / im.width; H_ = int(im.height * s)
    rgb = np.asarray(im.resize((width, H_), Image.LANCZOS), float)
    mm = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((width, H_), Image.LANCZOS), float) / 255
    wht = (rgb.mean(2) > 236)[..., None]
    rgb = np.where(wht, CARD, rgb * (CARD / 255) ** .6)            # paper shows through the white of the print
    dil = ndi.binary_dilation(mm > .5, iterations=6); body, _ = L.torn(dil, rough=1.2, seed=9, amp=.25)
    alpha = np.maximum(body, mm); col = np.where((mm > .5)[..., None], rgb, CARD)
    return {'img': rgba_img(col, alpha)}

def ecg_strip(w=940, h=170):
    base = np.ones((h, w, 3)) * CARD
    im = u8(base); d = ImageDraw.Draw(im)
    for x in range(0, w, 22): d.line([(x, 0), (x, h)], fill=(226, 196, 180), width=1)
    for y in range(0, h, 22): d.line([(0, y), (w, y)], fill=(226, 196, 180), width=1)
    pts = [(10, 110)]
    for x0 in range(30, w - 60, 230):
        pts += [(x0, 110), (x0 + 22, 98), (x0 + 44, 110), (x0 + 70, 110), (x0 + 80, 122), (x0 + 92, 22), (x0 + 106, 140), (x0 + 116, 110), (x0 + 156, 110), (x0 + 182, 86), (x0 + 208, 110)]
    pts.append((w - 10, 110)); d.line(pts, fill=tuple(int(v) for v in INK), width=3, joint='curve')
    a = np.asarray(im.convert('RGB'), float); m = np.zeros((h + 10, w + 10)); m[5:-5, 5:-5] = 1
    body, _ = L.torn(m, rough=1.0, seed=21, amp=.2); col = np.ones(body.shape + (3,)) * CARD; col[5:-5, 5:-5] = a
    return {'img': rgba_img(col, body)}

def engraved_rect(w, h, col, seed=0, hatch=True):
    """data engraving: horizontal swelling lines; darker (wider) toward the top, cross-hatched cap"""
    yy, xx = np.mgrid[:h, :w].astype(float)
    tone = np.clip(.35 + .45 * (1 - yy / max(h, 1)), 0, 1)
    ink = L.engrave(tone, yy, 7.0, wobble=.08 * L.fbm(h, w, scales=(3, 9), weights=(.5, .5), seed=seed))
    if hatch:
        cap = (yy < 26)
        ink = np.maximum(ink, cap * L.engrave(np.full_like(tone, .6), xx + yy, 9.0))
    wash = np.ones((h, w, 3)) * col
    rgb = wash * (1 - ink[..., None]) + INK * ink[..., None]
    m = np.zeros((h + 8, w + 8)); m[4:-4, 4:-4] = 1; body, _ = L.torn(m, rough=.8, seed=seed + 2, amp=.15)
    full = np.ones(body.shape + (3,)) * col; full[4:-4, 4:-4] = rgb
    return {'img': rgba_img(full, body)}

def engraved_line(w, h, seed=5):
    """the repeat troponin: a climbing engraved line (swelling width), ochre red"""
    im = Image.new('L', (w * 2, h * 2), 0); d = ImageDraw.Draw(im)
    pts = [(x, h * 2 - 30 - (0 if x < w * .7 else ((x - w * .7) / (w * 1.3)) ** 1.6 * (h * 2 - 80))) for x in range(20, w * 2 - 20, 8)]
    for i in range(len(pts) - 1): d.line([pts[i], pts[i + 1]], fill=255, width=int(8 + 26 * i / len(pts)))
    a = np.asarray(im.resize((w, h), Image.LANCZOS), float) / 255
    return {'img': rgba_img(np.ones((h, w, 3)) * OCHRE, a)}

# ---------------- motion (on twos) ----------------
def q12(t): return math.floor(t * 12) / 12
def back(u):  # overshoot then settle
    u = min(max(u, 0), 1); c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2
SHADOW_CACHE = {}
def shadow_of(img, blur):
    k = (id(img), blur)
    if k not in SHADOW_CACHE:
        a = img.split()[3].filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * .42))
        SHADOW_CACHE[k] = Image.merge('RGBA', [Image.new('L', img.size, 50), Image.new('L', img.size, 36), Image.new('L', img.size, 24), a])
    return SHADOW_CACHE[k]

class Piece:
    def __init__(s, p, x, y, t0, mode='slide', rot=0, typed=None, dur=.4):
        s.p, s.x, s.y, s.t0, s.mode, s.rot, s.typed, s.dur = p, x, y, t0, mode, rot, typed, dur
        s.img = p['img'] if not rot else p['img'].rotate(rot, Image.BICUBIC, expand=True)
    def draw(s, can, t):
        if t < s.t0: return
        tq = q12(t); u = (tq - s.t0) / s.dur; x, y, lift = s.x, s.y, 0
        if s.mode == 'slide' and u < 1: x = s.x - (1 - back(u)) * 900; lift = 4
        elif s.mode == 'drop' and u < 1:
            e = u * u if u < .75 else 1 - .12 * math.sin((u - .75) / .25 * math.pi); y = s.y - (1 - min(e, 1)) * 1200 * (1 if u < .75 else 0) - (0 if u < .75 else 18 * math.sin((u - .75) / .25 * math.pi)); lift = 10 if u < .75 else 3
        elif s.mode == 'slap' and tq - s.t0 < 1 / 12: lift = 22   # first drawing: high above, larger
        img = s.img
        if lift >= 22: img = img.resize((int(img.width * 1.12), int(img.height * 1.12)))
        if t >= s.t0 + s.dur * (1 if s.mode != 'slap' else 0):  # resting: tiny settle jitter only while moving
            pass
        jx = jy = 0
        if s.mode in ('slide', 'drop') and u < 1: r = np.random.default_rng(int(tq * 12) + int(s.x)); jx, jy = r.normal(0, .7, 2)
        X, Y = int(x - img.width / 2 + jx), int(y - img.height / 2 + jy)
        if not s.p.get('stamp'):
            sh = shadow_of(img, 4 + lift * .4); can.alpha_composite(sh, (X + 5 + int(lift * .5), Y + 8 + int(lift * .6)))
        can.alpha_composite(img, (X, Y))
        if s.typed is not None and 'text' in s.p:
            n = int(max(0, (t - s.typed[0])) / max(.01, s.typed[1]) * len(s.p['text'])); n = min(n, len(s.p['text']))
            if n > 0:
                d = ImageDraw.Draw(can); d.text((X + s.p['org'][0], Y + s.p['org'][1]), s.p['text'][:n], font=s.p['font'], fill=s.p['ink'] + (255,))
        elif 'text' in s.p:
            d = ImageDraw.Draw(can); d.text((X + s.p['org'][0], Y + s.p['org'][1]), s.p['text'], font=s.p['font'], fill=s.p['ink'] + (255,))

def typed_slip(text, x, y, t0, tdur, size=44, rot=0, **k):
    p = slip(text, size=size, **k); return Piece(p, x + p['img'].width / 2, y, t0 - .35, 'slide', rot, (t0, tdur))
def ransom(word, x, y, times, size=120, gap=8):
    out = []; cx = x
    for i, (ch, t) in enumerate(zip(word, times)):
        if ch == ' ': cx += size * .4; continue
        p = chip(ch, i + len(word), size); w = p['img'].width
        out.append(Piece(p, cx + w / 2, y + (i % 2) * 8 - 4, t, 'slap', rot=[-4, 3, -2, 5, -3, 2][i % 6], dur=.17)); cx += w + gap
    return out

# ---------------- scenes ----------------
def build():
    S = []
    # 1 · the patient and the calm tests (2.5–24.1)
    bg = table(1, [([(-40, 60), (1120, 20), (1120, 600), (-40, 640)], TEAL * 1.0)])
    P = [Piece(heart_cut(540), 300, 350, 2.6, 'drop', -4, dur=.6)]
    for i, (s, t) in enumerate([('58 yrs', 4.8), ('diabetic', 6.2), ('smoker', 6.7), ('high BP', 7.4)]):
        P.append(typed_slip(s, 600, 130 + i * 112, t, .45, size=50, rot=[2, -2, 1, -3][i], seed=i + 3))
    P.append(typed_slip('chest pain · 2 days · on exertion', 50, 690, 8.9, 3.0, size=40, rot=-1, seed=11))
    P.append(typed_slip('antacids, NSAIDs: partial relief', 70, 790, 13.3, 2.8, size=40, rot=1.5, seed=12))
    P.append(Piece(ecg_strip(), 540, 960, 21.4, 'slide', -1.5, dur=.45))
    P.append(Piece(stamp('NORMAL', TEAL, 70, seed=4, rot=-9), 760, 950, 22.6, 'slap', dur=.17))
    P.append(typed_slip('TROPONIN #1', 50, 1160, 23.3, .5, size=44, rot=-2, seed=13))
    P.append(Piece(stamp('NORMAL', TEAL, 54, seed=5, rot=7), 470, 1250, 24.05, 'slap', dur=.17))
    S.append((2.5, 24.1, bg, P))
    # 2 · the HEART score (30–56.4)
    bg = table(2, [([(-40, 40), (1120, 70), (1120, 330), (-40, 300)], MUSTARD)])
    P = ransom('HEART', 120, 180, [31.9, 32.6, 33.4, 34.1, 35.3], size=130, gap=14)
    P.append(typed_slip('each scores 0 to 2', 520, 320, 36.2, 1.3, size=34, rot=2, seed=20))
    rows = [('History · classic', 38.1, '2', 38.85), ('ECG · normal', 39.6, '0', 41.0), ('Age · 58', 41.9, '1', 43.0), ('Risk factors · 3', 44.3, '2', 45.3), ('Troponin · normal', 46.4, '0', 47.6)]
    for i, (lab, t, sc, ts) in enumerate(rows):
        P.append(typed_slip(lab, 60, 430 + i * 100, t, .6, size=44, rot=[-1, 1, -1.5, .8, -.6][i], seed=30 + i))
        P.append(Piece(chip(sc, i * 2 + 1, 74), 760, 430 + i * 100, ts, 'slap', rot=[3, -4, 2, -3, 4][i], dur=.17))
    bands = [(0, 4, TEAL * .9 + 20, '0–3 low', 51.5), (4, 7, MUSTARD, '4–6 moderate', 52.7), (7, 11, np.array([170, 150, 140.]), '7–10 high', 54.0)]
    for i, (a, b, col, lab, t) in enumerate(bands):
        x0 = 60 + a / 11 * 940; w = (b - a) / 11 * 940
        P.append(Piece(engraved_rect(int(w), 70, col, seed=60 + i, hatch=False), x0 + w / 2, 985, t, 'slide', dur=.4))
        P.append(typed_slip(lab, x0, 1065, t + .1, .4, size=30, seed=70 + i))
    P.append(Piece(Piece_disc := {'img': disc(150)}, 230, 1260, 48.75, 'slap', dur=.17))
    P += ransom('5', 185, 1255, [48.95], size=160)
    P.append(typed_slip("don't send home without more testing", 60, 1440, 54.7, 1.4, size=30, rot=-1, seed=80))
    S.append((30, 56.4, bg, P))
    # 3 · the evidence (60.6–76)
    bg = table(3, [([(-40, 1000), (1120, 960), (1120, 1120), (-40, 1150)], TEAL)])
    P = [typed_slip('ANNALS OF EMERGENCY MEDICINE · 2019', 50, 120, 61.6, 1.6, size=32, fnt=FELLSC(40), seed=90),
         typed_slip('meta-analysis', 50, 200, 62.1, .8, size=36, rot=-1, seed=91)]
    P += ransom('25,266', 60, 320, [65.6, 65.8, 66.0, 66.2, 66.4, 66.6], size=110, gap=6)
    P.append(typed_slip('patients', 60, 440, 67.0, .5, size=50, rot=2, seed=92))
    P.append(typed_slip('sensitivity', 80, 560, 68.6, .8, size=40, rot=-1, seed=93))
    P.append(typed_slip('NPV · low score', 520, 560, 72.5, 1.0, size=40, rot=1, seed=94))
    P += ransom('96%', 110, 660, [70.9, 71.0, 71.1], size=90)
    P += ransom('99%', 560, 660, [74.8, 74.9, 75.0], size=90)
    S.append((60.6, 76.0, bg, P))
    # 4 · the repeat troponin (79–89)
    bg = table(4, [([(-40, 80), (1120, 40), (1120, 760), (-40, 800)], TEAL)])
    P = [typed_slip('TROPONIN #1 · normal', 50, 140, 79.0, .4, size=44, rot=-1, seed=100),
         typed_slip('REPEAT', 50, 250, 79.4, .3, size=44, rot=1, seed=101),
         Piece(engraved_line(900, 380), 540, 520, 79.6, 'slide', dur=.4),
         Piece(stamp('NSTEMI', OCHRE, 170, seed=8, rot=-7), 540, 920, 81.1, 'slap', dur=.17),
         typed_slip('sent for angiogram, not home', 60, 1120, 82.0, 1.8, size=44, rot=-1.5, seed=102)]
    S.append((79.0, 89.0, bg, P))
    # 5 · the CTA (116–124.3)
    bg = table(5, [([(-40, 120), (1120, 90), (1120, 820), (-40, 860)], MUSTARD)])
    P = ransom('COMMENT', 50, 260, [119.0 + i * .03 for i in range(7)], size=100, gap=6)
    P += ransom('HEART', 90, 470, [119.3, 119.4, 119.5, 119.6, 119.7], size=150, gap=12)
    P.append(typed_slip('for the PDF on how to calculate it', 60, 680, 116.6, 1.6, size=36, rot=1, seed=110))
    P.append(Piece(stamp('PDF · IN YOUR DMs', TEAL, 56, seed=9, rot=-6), 470, 1000, 122.3, 'slap', dur=.17))
    S.append((116.0, 124.4, bg, P))
    return S

def disc(r):
    m = L.ellipse_mask(2 * r + 10, 2 * r + 10, r + 5, r + 5, r, r); body, _ = L.torn(m, rough=2, seed=33, amp=.3)
    col = np.ones(body.shape + (3,)) * OCHRE * (1 + .05 * L.fbm(*body.shape, scales=(3, 10), weights=(.5, .5), seed=34))[..., None]
    return rgba_img(col, body)

def growing(can, t):
    """scene 3 data engravings grow with his words: sensitivity 96 % (68.6–70.9), NPV 99 % (72.4–74.8)"""
    for x0, t0, t1, v, lab, seed in [(80, 68.6, 70.9, .96, '96%', 120), (520, 72.4, 74.8, .99, '99%', 121)]:
        if t < t0: continue
        u = min(1, (q12(t) - t0) / (t1 - t0)); hmax = 230; h = max(4, int(hmax * v * u))
        key = (x0, h)
        im = engraved_rect(380, h, MUSTARD if x0 == 80 else CARD * .95, seed=seed)['img']
        can.alpha_composite(shadow_of(im, 5), (x0 + 6, 990 - h + 9)); can.alpha_composite(im, (x0, 990 - h))
    return

if __name__ == '__main__':
    pass

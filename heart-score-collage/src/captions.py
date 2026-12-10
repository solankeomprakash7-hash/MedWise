"""Burned-in captions: short phrases timed to the final audio, corrected medical terms."""
import json, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter
FIX = {'hard': 'HEART', 'heart': 'HEART', 'ischemia': 'ischaemia', 'dms': 'DMs', 'once': 'so'}
def load(words_json):
    W = json.load(open(words_json)); out = []
    i = 0
    while i < len(W):
        s, e, w = W[i]; w = w.strip()
        nxt = W[i + 1][2].strip() if i + 1 < len(W) else ''
        if nxt.startswith(',') or nxt.startswith('-'):           # "25 ,266", "meta -analysis", "N -stimmy"
            w2 = w + nxt; e = W[i + 1][1]; i += 1
            if re.match(r'(?i)^(n|end|an?)-st', w2) or re.match(r'(?i)^n-', w2): w2 = 'NSTEMI' + re.sub(r'^[^.,!?]*', '', w2)
            w = w2
        core = re.sub(r'[^\w%]', '', w).lower()
        if core in FIX: w = re.sub(r'(?i)' + core, FIX[core], w, count=1)
        if core == 'event' and out and 'NSTEMI' in out[-1][2]: w = 'He went'     # "...NSTEMI, he went"
        if core in ('stinning', 'stimmy', 'stemmy'): out[-1][2] = 'NSTEMI'; i += 1; continue
        w = w.replace('58 year old', '58-year-old')
        if core in ('year', 'old') and out and re.match(r'^\d', out[-1][2]) or (core == 'old' and out and out[-1][2].endswith('year')):
            out[-1][2] += ('' if w.startswith('-') else '-') + w; out[-1][1] = e; i += 1; continue
        if w.lower() == "it's" and re.sub(r'\W', '', nxt).lower() == 'sensitivity': w = 'Its'
        if not out and w.lower() == "it's" and re.sub(r'\W', '', nxt).lower() == 'normal': i += 1; continue   # transcriber artefact: he opens on 'Normal ECG'
        out.append([s, e, w]); i += 1
    if out: out[0][2] = out[0][2][:1].upper() + out[0][2][1:]
    txt = ' '.join(x[2] for x in out)
    return out
def chunks(words, maxc=19):
    import math
    cl = []; cur = []
    for w in words:
        cur.append(w)
        if re.search(r'[.,?!]$', w[2]): cl.append(cur); cur = []
    if cur: cl.append(cur)
    C = []
    for c in cl:
        L = len(' '.join(x[2] for x in c)); n = max(1, math.ceil(L / maxc))
        if n == 1: C.append(c); continue
        tgt = L / n; part = []; acc = 0
        for i, w in enumerate(c):
            part.append(w); acc += len(w[2]) + 1
            if acc >= tgt and len(C) < 10**6 and i < len(c) - 1 and len(c) - i - 1 >= 1:
                C.append(part); part = []; acc = 0
        if part:
            if len(part) == 1 and C and len(' '.join(x[2] for x in C[-1] + part)) <= maxc + 6: C[-1] += part
            else: C.append(part)
    res = []
    for k, c in enumerate(C):
        a = c[0][0] - 0.05; b = C[k + 1][0][0] - 0.05 if k + 1 < len(C) else c[-1][1] + 0.6
        b = min(b, c[-1][1] + 0.8)
        res.append((a, b, ' '.join(x[2] for x in c).rstrip(',.'), c))
    return res
class Captions:
    def __init__(self, words_json, font, size, ink, card, accent, words=None):
        self.C = chunks(words or load(words_json)); self.f = ImageFont.truetype(font, size)
        self.ink, self.card, self.accent = ink, card, accent
    def at(self, t):
        for a, b, txt, c in self.C:
            if a <= t < b: return txt, c
    def draw(self, img, t, cx, cy, maxw=980):
        r = self.at(t)
        if not r: return img
        txt, c = r
        d0 = ImageDraw.Draw(img)
        x0, y0, x1, y1 = d0.textbbox((0, 0), txt, font=self.f)
        w, h = x1 - x0, y1 - y0
        pad = 22
        bx = int(max(20, min(1080 - 20 - w - 2 * pad, cx - w / 2 - pad))); by = int(cy - h / 2 - pad)
        layer = Image.new('RGBA', img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
        d.rounded_rectangle((bx + 6, by + 8, bx + w + 2 * pad + 6, by + h + 2 * pad + 8), 10, fill=(30, 22, 15, 90))
        layer = layer.filter(ImageFilter.GaussianBlur(6)); d = ImageDraw.Draw(layer)
        d.rounded_rectangle((bx, by, bx + w + 2 * pad, by + h + 2 * pad), 10, fill=self.card)
        # active word in accent colour
        x = bx + pad - x0
        cur = max([k for k, wd in enumerate(c) if wd[0] - 0.05 <= t] or [-1])
        for k, wd in enumerate(c):
            s = wd[2].rstrip(',.') if wd is c[-1] else wd[2]
            col = self.accent if k == cur else self.ink
            d.text((x, by + pad - y0), s, font=self.f, fill=col)
            x += d.textlength(s + ' ', font=self.f)
        base = img.convert('RGBA'); base.alpha_composite(layer)
        return base.convert('RGB')

"""Tile the storyboard stills into one sheet with shot, framing, duration and line under each."""
import textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).resolve().parent.parent
F = str(HERE / 'fonts' / 'Oswald[wght].ttf')
def font(s, wght=600):
    f = ImageFont.truetype(F, s)
    try: f.set_variation_by_axes([wght])
    except Exception: pass
    return f
SH = [
 ('1.2', '1  0:00-0:01.6', 'Spinning paper, slam', 'Headline is the hook, before a word'),
 ('3.4', '2  0:01.6-0:03.8', 'You, medium close', '"In 1982, a Dutch cardiologist..." + place card'),
 ('13.6', '4  0:09-0:16', 'ECG paper, push, pencil ring', '"...T waves in V2 and V3, deep and symmetrical"'),
 ('23.6', '5  0:16-0:24', 'Grid deal, 12 crosses on the beat', '"Sixteen... twelve had a big anterior MI"'),
 ('25.9', '6  0:24-0:27', 'Item title card', '"His name\'s on it now: Wellens."'),
 ('28.0', '7  0:27-0:29', 'You, freeze + jolt; band stops', '"So why can\'t you put them on a treadmill?"'),
 ('31.5', '8  0:29-0:36', 'Heart route map, push', '"The LAD is almost shut... clot... cleared"'),
 ('39.5', '9  0:36-0:42', 'Split screen: demand vs supply', '"The heart wants more blood... it can close"'),
 ('44.0', '10  0:42-0:46', 'You, silence, projector only', '"...can cause one."'),
 ('49.6', '11  0:46-0:52', 'Order slip, slam, stamp', '"Admit them, antiplatelets..."'),
 ('57.5', '12  0:52-0:58', 'You, then the paper spins back', '"Never send this patient..." loops to frame 1'),
]
cols, tw, th, pad, lab = 6, 300, 533, 24, 150
rows = (len(SH) + cols - 1) // cols
sheet = Image.new('RGB', (pad + cols * (tw + pad), 110 + rows * (th + lab + pad)), (18, 17, 15))
d = ImageDraw.Draw(sheet)
d.text((pad, 24), 'NEVER TREADMILL THIS ECG  ·  1920s Newsreel  ·  storyboard (preview, not the edit)', font=font(40, 600), fill=(240, 234, 222))
for i, (t, a, b, c) in enumerate(SH):
    x, y = pad + (i % cols) * (tw + pad), 100 + (i // cols) * (th + lab + pad)
    sheet.paste(Image.open(HERE / 'stills' / f't_{t}.jpg').resize((tw, th), Image.LANCZOS), (x, y))
    d.text((x, y + th + 8), a, font=font(26, 700), fill=(240, 234, 222))
    d.text((x, y + th + 44), b, font=font(20, 500), fill=(200, 192, 178))
    d.multiline_text((x, y + th + 72), textwrap.fill(c, 30), font=font(19, 400), fill=(160, 152, 140), spacing=4)
sheet.save(HERE / 'storyboard.jpg', quality=88); print(sheet.size)

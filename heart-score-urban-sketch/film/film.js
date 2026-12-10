// HEART score reel — Urban Sketch · Pen & Wash inserts. render(t): t = seconds in the user's recording.
import { penStroke, drawPen, wash, reserve, dab, sketchShape, handwrite, figure, drawPrims, ellipse, fbm, rng, hex, rgba, clamp, ss, INK, PAPER, R3 } from './engine.js';
import { stand } from './poses.js';
const { V } = R3;
const W = 1400, H = 7500, OUT_W = 1080, OUT_H = 1920;
const RED = hex('#b8392c'), GOWN = hex('#9fb7c9'), ECGP = hex('#e7c3b8'), OCHRE = hex('#cfaa72'), SAGE = hex('#aabf57'), GREY = hex('#8d8a96'), BLUSH = hex('#d98a7a');
const ctx = document.getElementById('c').getContext('2d');
await document.fonts.load('600 100px Caveat'); await document.fonts.load('100px "Reenie Beanie"');

// ---- paper: cream base + large-scale mottling (static, it is a real page) ----
const paper = document.createElement('canvas'); paper.width = W; paper.height = H;
{ const p = paper.getContext('2d'); p.fillStyle = rgba(PAPER); p.fillRect(0, 0, W, H);
  const m = document.createElement('canvas'), mw = 140, mh = 750; m.width = mw; m.height = mh; const mc = m.getContext('2d'), im = mc.createImageData(mw, mh);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) { const v = (fbm(x * .11, y * .11, 3) - .5) * 2 * 12 + (fbm(x * .6, y * .6, 9) - .5) * 6, i = (y * mw + x) * 4; im.data[i] = 245 + v; im.data[i + 1] = 238 + v; im.data[i + 2] = 222 + v; im.data[i + 3] = 255; }
  mc.putImageData(im, 0, 0); p.globalCompositeOperation = 'multiply'; p.imageSmoothingQuality = 'high'; p.drawImage(m, 0, 0, W, H);
  // frayed page edge: white dabs inside the border
  p.globalCompositeOperation = 'source-over'; const r = rng(4);
  for (let k = 0; k < 900; k++) { const side = k % 4, s = r() * (side < 2 ? H : W), d = r() * 40; const [x, y] = side === 0 ? [d, s] : side === 1 ? [W - d, s] : side === 2 ? [s, d] : [s, H - d]; dab(p, x, y, 10 + r() * 14, r() * 6, [252, 249, 242], .8, k); } }

// ---- page elements: each draws with progress p (0..1) at time t ----
const prog = (t, a, b) => clamp((t - a) / (b - a));
const S = (pts, o = {}) => penStroke(pts, { w: 3.2, wob: 1.2, over: 6, gap: .4, ...o });
const T = (txt, x, y, size, t0, dur, o = {}) => ({ t0, dur, f: (c, p) => handwrite(c, txt, x, y, size, p, o) });
const ink = (st, t0, dur, col) => ({ t0, dur, f: (c, p) => drawPen(c, st, p, col) });
const wsh = (poly, col, t0, dur, o = {}) => ({ t0, dur, f: (c, p) => { if (p > 0) wash(c, poly, col, { ...o, a: (o.a ?? .5) * ss(p) }); } });
const E = [];
// A · the patient (2.5–13 s)
E.push(T('ward · night · composite case', 70, 110, 64, 2.5, .8, { font: 'Reenie Beanie' }));
const patient = figure({ skin: hex('#a8714f'), top: GOWN, bottom: GOWN, hair: hex('#231c1a'), torso: [.08, .088, .11], shoe: hex('#cfc8b8') },
  stand({ handR: V(-.03, .7, .13), elbR: V(1, -.6, .2) }), { x: 430, y: 1420, S: 1150, yaw: Math.PI }, { seed: 11 });
E.push({ t0: 2.5, dur: 4.5, f: (c, p) => drawPrims(c, patient, { color: 0, ink: p, noKnock: true }) });
E.push({ t0: 6.5, dur: 1.5, f: (c, p) => { if (p > 0) drawPrims(c, patient, { color: ss(p) * .8, ink: 1 }); } });
[['58 yrs', 4.4], ['diabetic', 5.6], ['smoker', 6.4], ['high BP', 7.6]].forEach(([s, t0], i) => E.push(T(s, 840, 400 + i * 125, 110, t0, .6)));
E.push(ink(S([[600, 640], [650, 780], [690, 930], [720, 1040]], { w: 4 }), 9, 1.2));
E.push(ink(S([[690, 1000], [720, 1045], [760, 1010]], { w: 4, smooth: false }), 10.1, .3));
E.push(T('chest pain', 800, 960, 100, 10.2, .8, { weight: 600 }));
E.push(T('2 days, on exertion', 800, 1065, 76, 11.2, 1.2));
// B · the calm-looking tests (13–24 s)
E.push(T('antacids, NSAIDs', 70, 1640, 96, 18.4, .8));
E.push(T('→ partial relief', 70, 1750, 96, 19.2, .7));
const ecgBox = [[70, 1880], [1330, 1880], [1330, 2230], [70, 2230]];
E.push(wsh(ecgBox, ECGP, 19.6, .6, { a: .35, j: 6 }));
const trace = [[90, 2080]]; for (let x = 130; x < 1300; x += 300) trace.push([x, 2080], [x + 30, 2062], [x + 60, 2080], [x + 90, 2080], [x + 105, 2096], [x + 120, 1930], [x + 138, 2120], [x + 150, 2080], [x + 200, 2080], [x + 235, 2048], [x + 270, 2080]);
trace.push([1320, 2080]);
E.push(ink(S(trace, { w: 3, wob: .7, smooth: false, over: 2, gap: 0 }), 20, 2.4));
E.push(T('ECG: normal ✓', 70, 2340, 110, 22.5, .6, { weight: 600 }));
const tube = (x, y, h) => [[x, y], [x + 70, y], [x + 70, y + h - 30], [x + 35, y + h], [x, y + h - 30]];
E.push({ t0: 23, dur: .5, f: (c, p) => { if (p > 0) sketchShape(c, tube(1180, 2290, 260), GREY, { ink: 3, wash: .35 * p, p, seed: 21 }); } });
E.push(T('troponin #1: normal ✓', 70, 2480, 100, 23.3, .7, { weight: 600 }));
// C · HEART (30–56 s)
E.push(T('HEART', 70, 3000, 320, 30.2, 1.4, { weight: 600 }));
E.push(T('each 0 to 2', 900, 2990, 92, 36.8, .8, { font: 'Reenie Beanie' }));
const rows = [['History · classic', 2, 32.3, 39.2], ['ECG · normal', 0, 33.2, 40.6], ['Age · 58', 1, 34.1, 42.0], ['Risk factors · 3', 2, 35.0, 43.6], ['Troponin · normal', 0, 35.9, 46.3]];
rows.forEach(([lab, sc, tl, ts], i) => { E.push(T(lab, 70, 3200 + i * 150, 96, tl, .8)); E.push(T(String(sc), 1180, 3205 + i * 150, 130, ts, .35, { weight: 600 })); });
E.push(ink(S([[1060, 3890], [1340, 3885]]), 47.6, .4));
E.push(T('= 5', 1080, 4040, 170, 48.0, .6, { weight: 600 }));
E.push(wsh(ellipse(1185, 3985, 150, 112, 30), RED, 48.6, 1.2, { a: .55, j: 10, edge: .45, seed: 5 }));
E.push(ink(S(ellipse(1185, 3985, 160, 120, 30, .4).concat([[1350, 3950]]), { w: 4.5, seed: 6 }), 48.5, .7));
const seg = (a, b) => [[70 + a / 11 * 890, 3960], [70 + b / 11 * 890, 3960], [70 + b / 11 * 890, 4040], [70 + a / 11 * 890, 4040]];
E.push(wsh(seg(0, 4), SAGE, 51, .8, { a: .45, j: 4, seed: 7 })); E.push(wsh(seg(4, 7), OCHRE, 52, .8, { a: .5, j: 4, seed: 8 })); E.push(wsh(seg(7, 11), BLUSH, 53, .8, { a: .45, j: 4, seed: 9 }));
E.push(ink(S([[70, 3960], [960, 3960], [960, 4040], [70, 4040], [70, 3960]], { smooth: false, w: 2.6 }), 50.8, .8));
[['low', '0–3', 0, 4], ['moderate', '4–6', 4, 7], ['high', '7–10', 7, 11]].forEach(([s, r, a, b], i) => { const x = 70 + (a + b) / 22 * 890; E.push(T(s, x, 4115, 62, 51 + i, .5, { align: 'center' })); E.push(T(r, x, 4185, 58, 51.3 + i, .5, { align: 'center' })); });
E.push(ink(S([[515, 3850], [515, 3945]], { w: 4 }), 54, .3)); E.push(ink(S([[490, 3915], [515, 3950], [540, 3915]], { w: 4, smooth: false }), 54.3, .2));
E.push(T('him', 535, 3870, 70, 54.4, .4, { font: 'Reenie Beanie' }));
// D · evidence (60.5–76 s): the number becomes people
E.push(T('Annals of Emergency Medicine, 2019', 70, 4680, 84, 61, 1.6));
E.push(T('meta-analysis', 70, 4780, 84, 62.8, .8));
const crowd = []; { const r = rng(77); for (let k = 0; k < 520; k++) { const x = 90 + r() * 1220, y = 4870 + r() * 320; crowd.push({ x, y, d: (x - 90) / 1220 * .7 + r() * .3, col: [GOWN, OCHRE, GREY, SAGE, hex('#c49a7a')][k % 5] }); } crowd.sort((a, b) => a.y - b.y); }
E.push({ t0: 63.5, dur: 3, f: (c, p) => { for (const m of crowd) { const q = clamp((p - m.d * .8) / .2); if (q <= 0) continue;
  wash(c, ellipse(m.x, m.y, 9, 15, 10), m.col, { a: .55 * q, j: 2, layers: 1, edge: .2, seed: m.x | 0 });
  c.fillStyle = rgba(INK, .85 * q); c.beginPath(); c.arc(m.x + 1, m.y - 20, 4.5, 0, 6.3); c.fill();
  c.strokeStyle = rgba(INK, .8 * q); c.lineWidth = 1.6; c.beginPath(); c.moveTo(m.x - 3, m.y + 12); c.lineTo(m.x - 4, m.y + 30); c.moveTo(m.x + 3, m.y + 12); c.lineTo(m.x + 5, m.y + 30); c.stroke(); } } });
E.push({ t0: 66, dur: .5, f: (c, p) => { if (p > 0) reserve(c, [[50, 5245], [1050, 5245], [1050, 5360], [50, 5360]], .85 * p, 8, 3); } });
E.push(T('25,266 patients', 70, 5335, 140, 66.2, 1.3, { weight: 600 }));
E.push(T('sensitivity 96%', 70, 5480, 112, 69.5, 1.2, { weight: 600 }));
E.push(T('NPV 99% · low score', 70, 5615, 112, 73, 1.6, { weight: 600 }));
// E · the repeat troponin (76–89 s)
E.push({ t0: 78.6, dur: .4, f: (c, p) => { if (p > 0) sketchShape(c, tube(120, 5800, 250), GREY, { ink: 3, wash: .35 * p, p, seed: 31 }); } });
E.push(T('1st', 120, 6130, 70, 78.8, .3, { font: 'Reenie Beanie' }));
E.push({ t0: 79, dur: .4, f: (c, p) => { if (p > 0) sketchShape(c, tube(330, 5800, 250), GREY, { ink: 3, wash: .35 * p, p, seed: 32 }); } });
E.push(T('repeat', 315, 6130, 70, 79.2, .3, { font: 'Reenie Beanie' }));
E.push(wsh(tube(330, 5800, 250), RED, 79.5, 1.4, { a: .6, j: 8, edge: .45, seed: 12 }));
E.push(T('↑↑ raised', 440, 5960, 110, 79.6, .9, { weight: 600 }));
E.push(wsh([[540, 6250], [1060, 6235], [1065, 6350], [545, 6360]], RED, 81.6, 1.2, { a: .38, j: 10, seed: 13 }));
E.push(T('NSTEMI', 560, 6335, 190, 81, 1.2, { weight: 600 }));
E.push({ t0: 83, dur: 1.2, f: (c, p) => { if (p > 0) sketchShape(c, [[1060, 6430], [1310, 6430], [1310, 6830], [1060, 6830]], hex('#98b1c8'), { ink: 3, wash: .45 * p, p, seed: 41, smooth: false }); } });
E.push(T('cath lab', 1085, 6500, 62, 84, .6, { font: 'Reenie Beanie' }));
E.push(ink(S([[760, 6400], [880, 6520], [1030, 6600]], { w: 4 }), 84.4, .6)); E.push(ink(S([[995, 6565], [1035, 6602], [990, 6625]], { w: 4, smooth: false }), 85, .2));
E.push(T('angiogram, not home', 70, 6740, 100, 86, 1.6, { weight: 600 }));
// CTA (114.5 s →)
E.push(T('Comment HEART', 70, 7170, 205, 115, 1.6, { weight: 600 }));
E.push(T('for the PDF', 70, 7350, 150, 116.8, 1));

// ---- camera: one designed move per insert, cubic ease ----
// sketch-only patches; outside them the edit shows his whole frame (face and mic)
const SHOTS = [
  { t0: 2.5, t1: 13, a: { cx: 700, cy: 1250, z: .77 }, b: { cx: 700, cy: 1210, z: .8 } },
  { t0: 18.3, t1: 24.1, a: { cx: 700, cy: 2100, z: .77 }, b: { cx: 700, cy: 2180, z: .77 } },
  { t0: 30, t1: 38, a: { cx: 700, cy: 3300, z: .77 }, b: { cx: 700, cy: 3350, z: .8 } },
  { t0: 38, t1: 48, a: { cx: 700, cy: 3420, z: .8 }, b: { cx: 700, cy: 3440, z: .82 } },
  { t0: 48, t1: 56, a: { cx: 700, cy: 3700, z: .77 }, b: { cx: 700, cy: 3700, z: .8 } },
  { t0: 60.5, t1: 76, a: { cx: 700, cy: 5000, z: .8 }, b: { cx: 700, cy: 5150, z: .77 } },
  { t0: 78.5, t1: 89, a: { cx: 700, cy: 6200, z: .77 }, b: { cx: 700, cy: 6300, z: .8 } },
  { t0: 116.5, t1: 119, a: { cx: 700, cy: 6250, z: .77 }, b: { cx: 700, cy: H / 2, z: OUT_H / H * .98 } },
  { t0: 119, t1: 124.3, a: { cx: 700, cy: H / 2, z: OUT_H / H * .98 }, b: { cx: 700, cy: 6250, z: .77 } },
];
window.PATCHES = [[2.5, 13], [18.3, 24.1], [30, 56], [60.5, 76], [78.5, 89], [116.5, 124.3]];
const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
function cam(t) { let s = SHOTS.find(s => t >= s.t0 && t < s.t1) ?? SHOTS[SHOTS.length - 1]; const u = ease(clamp((t - s.t0) / (s.t1 - s.t0))); return { cx: s.a.cx + (s.b.cx - s.a.cx) * u, cy: s.a.cy + (s.b.cy - s.a.cy) * u, z: s.a.z + (s.b.z - s.a.z) * u }; }

const page = document.createElement('canvas'); page.width = W; page.height = H; const pc = page.getContext('2d');
window.DUR = 124.3;
window.render = t => {
  pc.globalCompositeOperation = 'source-over'; pc.drawImage(paper, 0, 0);
  for (const e of E) e.f(pc, prog(t, e.t0, e.t0 + e.dur));
  const c = cam(t); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#2f2a26'; ctx.fillRect(0, 0, OUT_W, OUT_H);
  ctx.setTransform(c.z, 0, 0, c.z, OUT_W / 2 - c.cx * c.z, OUT_H / 2 - c.cy * c.z); ctx.drawImage(page, 0, 0);
};
window.READY = true;

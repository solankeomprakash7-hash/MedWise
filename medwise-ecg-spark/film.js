// MedWise ECG · "Spark" — Mascot Screencast launch reel. 60 s, 1080×1920, 30 fps, captions only.
// The MedWise ECG web app is redrawn in 2D (canvas): home, Module 1 lesson, Practise (real PTB-XL 12-lead), the 9-step read,
// Your read, Spot it, Library and the Course hero. Labels follow the live site. Spark, a square-pixel electrical impulse,
// lives inside it and acts out what the app does. The cursor is the user. See TREATMENT.md.
const W = 1080, H = 1920, DUR = 60.0, B = .5;
const cv = document.getElementById('c'), g = cv.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eio = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const ss = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const outQ = u => 1 - Math.pow(1 - clamp(u), 4);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function stepR(tau, { w, z }) {
  if (tau <= 0) return 0;
  if (z >= 1) { const x = w * tau; return 1 - Math.exp(-x) * (1 + x); }
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + (z * w / wd) * Math.sin(wd * tau));
}
class Track {
  constructor(v0) { this.v0 = v0; this.cur = v0; this.ev = []; }
  to(t, v, sp) { if (v !== this.cur) { this.ev.push([t, v - this.cur, sp]); this.cur = v; } return this; }
  at(t) { let v = this.v0; for (const [ti, d, sp] of this.ev) v += d * stepR(t - ti, sp); return v; }
}
const CAMS = { w: 5.5, z: 1 }, WHIP = { w: 16, z: 1 }, SCR = { w: 9, z: 1 }, TXT = { w: 24, z: 1 };
const C = { bg: '#F4F6F8', navy: '#1E2152', ink: '#1E2547', muted: '#5B6478', teal: '#20A693', mint: '#D2ECE7', tealD: '#167565', line: '#E3E7EC',
  cream: '#F2EDE4', brown: '#9C6B22', red: '#C2412F', gold: '#D9A13B', green: '#1E8C5A' };
const SPK = { body: '#FFD43B', bolt: '#FFA41B', dark: '#F59F00', out: '#6B3E00', eye: '#1E2152', cheek: '#FF8FA3' };
const EVENTS = []; const ev = (t, type, o = {}) => EVENTS.push({ t: +t.toFixed(3), type, ...o });

// ───────── type helpers ─────────
function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
function text(s, x, y, px, o = {}) { g.save(); g.font = `${o.it ? 'italic ' : ''}${o.wt || 400} ${px}px ${o.f || 'Chivo'}`; g.fillStyle = o.col || C.ink; g.textAlign = o.al || 'left'; if (o.ls) g.letterSpacing = o.ls + 'px'; g.fillText(s, x, y); const w = g.measureText(s).width; g.restore(); return w; }
const mono = (s, x, y, px, col = C.muted, al, wt = 500) => text(s, x, y, px, { f: 'ChivoMono', wt, col, ls: px * .06, al });
const serif = (s, x, y, px, col = '#2B2A26', wt = 700) => text(s, x, y, px, { f: "'Liberation Serif', serif", wt, col });
function tw(s, px, wt = 400, f = 'Chivo') { g.save(); g.font = `${wt} ${px}px ${f}`; const w = g.measureText(s).width; g.restore(); return w; }

// ───────── stage: wallpaper + app window ─────────
const WX = 60, WY = 300, WW = 960, WH = 1140, CT = 150, CB = 1030, VH = CB - CT;   // content viewport: window y 150..1030
let WALL = null;
function makeWall() {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#1E2152'); gr.addColorStop(.55, '#22416A'); gr.addColorStop(1, '#1D6E6A'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  x.filter = 'blur(90px)'; for (const [cx, cy, r, col] of [[220, 380, 320, '#20A69355'], [900, 900, 380, '#3C4A8C88'], [300, 1600, 420, '#20A69344'], [880, 1750, 300, '#FFD43B22']]) { x.fillStyle = col; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  x.filter = 'none'; for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${hash(i) * .035})`; x.fillRect(hash(i * 3.1) * W, hash(i * 7.7) * H, 2, 2); }
  return c;
}
const IMG = {};

// ───────── the mascot: Spark, a 14×12 square-pixel electrical impulse ─────────
function sparkGrid({ eyes = 'n', arms = 'down', legs = 'stand' } = {}) {
  const P = new Map(), put = (c, r, v) => P.set(c + ',' + r, v);
  for (let r = 3; r <= 10; r++) for (let c = 2; c <= 11; c++) if (!((r === 3 || r === 10) && (c === 2 || c === 11))) put(c, r, r === 10 ? 'dark' : 'body');
  for (const [c, r] of [[7, 0], [8, 0], [6, 1], [7, 1], [7, 2], [8, 2], [6, 2]]) put(c, r, 'bolt');
  const A = { down: [[0, 7], [1, 7], [12, 7], [13, 7]], up: [[0, 3], [1, 4], [12, 4], [13, 3]], wave: [[0, 7], [1, 7], [12, 4], [13, 3]], hold: [[0, 5], [1, 6], [12, 6], [13, 5]], none: [] }[arms];
  for (const [c, r] of A) put(c, r, 'body');
  const L = { stand: [[4, 11], [9, 11]], walkA: [[3, 11], [9, 11]], walkB: [[4, 11], [10, 11]], tuck: [], sit: [[3, 10], [10, 10]] }[legs];
  for (const [c, r] of L) put(c, r, 'dark');
  const E = { n: [[4, 5], [4, 6], [9, 5], [9, 6]], l: [[3, 5], [3, 6], [8, 5], [8, 6]], r: [[5, 5], [5, 6], [10, 5], [10, 6]], u: [[4, 4], [4, 5], [9, 4], [9, 5]], d: [[4, 6], [4, 7], [9, 6], [9, 7]],
    blink: [[4, 6], [9, 6]], happy: [[3, 6], [4, 5], [5, 6], [8, 6], [9, 5], [10, 6]], shut: [[3, 6], [4, 6], [5, 6], [8, 6], [9, 6], [10, 6]], wide: [[4, 4], [4, 5], [4, 6], [9, 4], [9, 5], [9, 6]] }[eyes];
  for (const [c, r] of E) put(c, r, 'eye');
  if (eyes !== 'shut') { put(3, 8, 'cheek'); put(10, 8, 'cheek'); }
  return P;
}
// x,y = midpoint under the feet in world (stage) px; px = pixel size; sq > 0 squash, < 0 stretch
function drawSpark({ x, y, px = 6, flip = false, sq = 0, op = 1, shadow = 1, ...pose }) {
  if (op <= .01) return;
  const P = sparkGrid(pose), sx = 1 + sq * .7, sy = 1 - sq;
  g.save(); g.globalAlpha *= op;
  if (shadow > 0) { g.fillStyle = `rgba(30,33,82,${.16 * shadow})`; g.beginPath(); g.ellipse(x, y, 6 * px, px * .5, 0, 0, 7); g.fill(); }
  g.translate(x, y); g.scale(sx, sy);
  const cell = (c, r) => [((flip ? 13 - c : c) - 7) * px, (r - 12) * px];
  // 1-pixel outline on the same grid
  g.fillStyle = SPK.out;
  for (const k of P.keys()) { const [c, r] = k.split(',').map(Number); for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!P.has((c + dc) + ',' + (r + dr))) { const [X, Y] = cell(c + dc, r + dr); g.fillRect(X, Y, px + .5, px + .5); } }
  for (const [k, v] of P) { const [c, r] = k.split(',').map(Number), [X, Y] = cell(c, r); g.fillStyle = SPK[v]; g.fillRect(X, Y, px + .5, px + .5); }
  g.restore();
}
function pixart(rows, x, y, px, pal, op = 1) { g.save(); g.globalAlpha *= op; rows.forEach((row, r) => [...row].forEach((ch, c) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x + c * px, y + r * px, px + .5, px + .5); } })); g.restore(); }
const BANG = (x, y, px = 6, op = 1) => pixart(['.kkk.', 'kwwwk', 'kwkwk', 'kwkwk', 'kwwwk', 'kwkwk', 'kwwwk', '.kkk.'], x - 2.5 * px, y - 8 * px, px, { w: '#fff', k: C.navy }, op);
const DOTS = (x, y, px = 5, n = 3, op = 1) => { for (let i = 0; i < n; i++) pixart(['kk', 'kk'], x + i * 3 * px - 4 * px, y, px, { k: C.navy }, op); };
const HEART = (x, y, px = 5, op = 1) => pixart(['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], x - 3.5 * px, y - 6 * px, px, { r: '#E0543A' }, op);
const ZZ = (x, y, px = 5, op = 1) => pixart(['kkkk', '..k.', '.k..', 'kkkk'], x, y, px, { k: '#fff' }, op);
const STAR = (x, y, px = 5, op = 1) => pixart(['..y..', '..y..', 'yy.yy', '..y..', '..y..'], x - 2.5 * px, y - 2.5 * px, px, { y: SPK.body }, op);
function dust(x, y, u, px = 5) { if (u <= 0 || u >= 1) return; for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, k = (i >> 1) + 1, e = outQ(u); g.fillStyle = `rgba(160,170,190,${1 - u})`; const sz = px * (1 - u * .6); g.fillRect(x + s * (20 + k * 14) * e - sz / 2, y - (6 + k * 5) * Math.sin(Math.PI * u) - sz, sz, sz); } }
function burst(x, y, u, px = 6, n = 14, col = SPK.body) { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + hash(i) * .4, d = (30 + hash(i * 5) * 50) * outQ(u); g.fillStyle = col; g.globalAlpha = 1 - u; g.fillRect(x + Math.cos(a) * d - px / 2, y - 36 + Math.sin(a) * d - px / 2, px, px); } g.globalAlpha = 1; }

// ───────── Actor: segments in the active screen's content coordinates ─────────
class Actor {
  constructor(px = 6) { this.px = px; this.segs = []; this.jumps = []; }
  add(s) { this.segs.push(s); return this; }
  stand(t0, t1, at, o = {}) { return this.add({ k: 'stand', t0, t1, at, ...o }); }
  walk(t0, t1, pts, o = {}) { for (let t = t0 + .05; t < t1; t += .13) ev(t, 'step'); return this.add({ k: 'walk', t0, t1, pts, ...o }); }
  ride(t0, t1, fn, o = {}) { return this.add({ k: 'ride', t0, t1, fn, ...o }); }
  jump(t0, t1, from, to, h = 120, o = {}) { this.jumps.push({ t0, t1 }); ev(t0 - .02, 'jump'); ev(t1, o.big ? 'bigland' : 'land'); return this.add({ k: 'jump', t0, t1, from, to, h, ...o }); }
  hide(t0, t1) { return this.add({ k: 'hide', t0, t1 }); }
  seg(t) { let s = null; for (const x of this.segs) { if (x.t0 <= t && t < x.t1) return x; if (x.t0 <= t) s = x; } return s; }
  eval(t) {
    const s = this.seg(t); if (!s || s.k === 'hide' || t >= s.t1 + 30) return null;
    const P = f => typeof f === 'function' ? f(t) : f;
    let pos, legs = 'stand', flip = s.flip || false, sq = 0, arms = 'down', eyes = 'n';
    if (s.k === 'stand') pos = P(s.at);
    if (s.k === 'walk') { const pts = s.pts, u = (s.ease || (x => x))(seg(t, s.t0, s.t1)); const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
      let a = u * tot, i = 0; while (i < L.length - 1 && a > L[i]) { a -= L[i]; i++; } const f = L[i] ? a / L[i] : 0;
      pos = { x: lerp(pts[i][0], pts[i + 1][0], f), y: lerp(pts[i][1], pts[i + 1][1], f) }; legs = Math.floor(t * 8) % 2 ? 'walkA' : 'walkB'; flip = pts[i + 1][0] < pts[i][0] - 1; }
    if (s.k === 'ride') { const r = s.fn(t); pos = r; if (r.legs) legs = r.legs; if (r.arms) arms = r.arms; if (r.eyes) eyes = r.eyes; }
    if (s.k === 'jump') { const a = P(s.from), b = P(s.to), p = seg(t, s.t0, s.t1), ap = Math.min(a.y, b.y) - s.h, cy = 2 * ap - (a.y + b.y) / 2;
      pos = { x: lerp(a.x, b.x, p), y: (1 - p) ** 2 * a.y + 2 * (1 - p) * p * cy + p * p * b.y }; legs = 'tuck'; arms = 'up'; flip = b.x < a.x - 2;
      sq = p < .5 ? -.22 * (1 - p * 2) : -.1 * (p * 2 - 1); }
    for (const j of this.jumps) {
      if (t >= j.t0 - .13 && t < j.t0) sq = Math.max(sq, .3 * ss(seg(t, j.t0 - .13, j.t0)));
      if (t >= j.t1 && t < j.t1 + .24) { const k = seg(t, j.t1, j.t1 + .24); sq = .36 * (1 - k) * Math.cos(k * 7); }
    }
    if (s.k === 'stand' && !s.still) { const bp = ((t % B) + B) % B; if (bp < .12) sq += .07 * Math.sin(bp / .12 * Math.PI); }
    const bl = Math.floor(t / 2.7), bt = t - bl * 2.7 - hash(bl * 3.7) * 1.8; if (bt > 0 && bt < .1) eyes = 'blink';
    if (s.eyes) { const e = typeof s.eyes === 'function' ? s.eyes(t) : s.eyes; if (e && !(eyes === 'blink' && 'nlr'.includes(e))) eyes = e; }
    if (s.arms) arms = typeof s.arms === 'function' ? s.arms(t) : s.arms;
    if (s.legs) legs = s.legs;
    const px = s.px || this.px;
    return { x: Math.round(pos.x / (px / 2)) * (px / 2), y: pos.y, px, flip, sq, legs, arms, eyes, op: s.op ? s.op(t) : 1, shadow: s.k === 'jump' || s.k === 'ride' ? 0 : 1 };
  }
}

// ───────── timeline ─────────
const CH = [[6.0, '01', 'How the heart writes it'], [19.5, '02', 'Measure a real ECG'], [29.5, '03', 'Read it in 9 steps'], [45.0, '04', 'Spot it · look it up']];
const WIPES = [6.0, 19.5, 45.0, 50.5, 55.0];
const SCREENS = [[0, 'home'], [6.0, 'lesson'], [19.5, 'practise'], [40.35, 'result'], [45.0, 'spot'], [50.5, 'library'], [55.0, 'course']];
const CAPS = [[.6, 3.7, '3 AM. One ECG. Just you.'], [4.3, 5.8, 'Meet Spark: the impulse itself.'],
  [6.5, 12.2, 'Module 1: follow the impulse through the heart.'], [13.0, 19.2, 'Slow it to 0.1×. Watch every wave being drawn.'],
  [20.0, 24.5, 'Now a real 12-lead. Grab the calipers.'], [24.8, 29.2, 'R to R: 1059 ms. About 57 a minute.'],
  [30.0, 34.8, 'Read it in 9 steps. Same order, every ECG.'], [35.0, 40.0, 'Rate, rhythm, axis, intervals, ST–T, diagnosis, next step.'],
  [40.6, 42.8, 'Marked step by step.'], [43.0, 44.9, '10 out of 10.'],
  [45.3, 50.2, 'Spot it: one real ECG, three choices.'], [50.7, 54.8, 'Stuck at 3 AM? Look it up.'],
  [55.3, 60.0, 'MedWise ECG · start free with Module 1', 'medwiseee.netlify.app/ecg']];
const screenAt = t => { let s = SCREENS[0][1]; for (const [a, n] of SCREENS) if (t >= a) s = n; return s; };

// ───────── per-screen scroll ─────────
const SCROLL = { home: new Track(0), lesson: new Track(0), practise: new Track(0), result: new Track(0), spot: new Track(0), library: new Track(0), course: new Track(0) };
SCROLL.lesson.to(12.35, 330, WHIP);
SCROLL.spot.to(48.5, 70, SCR);
// content → stage
const toStage = (scr, t, x, y) => ({ x: WX + x, y: WY + CT + y - SCROLL[scr].at(t) });

// ───────── HOME ─────────
const HOME = { logo: { x: 395, y: 40, w: 170 }, headY: 500 };
function drawHome(t) {
  g.fillStyle = C.bg; g.fillRect(0, 0, WW, 1300);
  const L = HOME.logo, im = IMG.mark, h = L.w * im.height / im.width;
  // the pulse line flickers before Spark climbs out of it
  const fl = t > 1.9 && t < 3.0 ? (Math.sin(t * 40) > 0 ? 1 : .55) : 1;
  g.save(); g.globalAlpha = fl; g.drawImage(im, L.x, L.y, L.w, h); g.restore();
  text('Welcome to', 480, 420, 68, { wt: 700, col: C.navy, al: 'center' }); text('MedWise ECG', 480, HOME.headY, 68, { wt: 700, col: C.navy, al: 'center' });
  for (const [i, s] of ['Read ECGs calmly and confidently, from', 'the first P wave to the bedside. Who are', 'you? We will suggest where to start.'].entries()) text(s, 480, 575 + i * 46, 31, { col: C.muted, al: 'center' });
  g.fillStyle = '#fff'; rr(40, 740, 880, 170, 22); g.fill(); g.fillStyle = C.teal; g.fillRect(40, 755, 6, 140);
  for (const [i, s] of ["Hi, I'm Dr Omprakash, a DNB Medicine resident.", "I built MedWise ECG because I wished I'd had", 'it when ECGs scared me.'].entries()) text(s, 80, 792 + i * 40, 27, { col: C.ink });
}
// ───────── LESSON (Module 1 heart model) ─────────
const H2C = p => [p[0] - 95, p[1] - 480];
const PATH = { sa: H2C([380, 668]), mid: H2C([450, 735]), av: H2C([532, 800]), his: H2C([552, 862]) };
const RBB = [[552, 862], [540, 960], [522, 1040], [470, 1002]].map(H2C), LBB = [[552, 862], [582, 962], [612, 1060], [705, 1010]].map(H2C);
const T1 = { sa: 7.55, avIn: 9.3, avOut: 10.35, his: 10.85, split: 10.9, bund: 11.85, trace0: 13.2, trace1: 18.8, click: 12.95 };
const STRIP = { x0: 40, x1: 920, top: 800, base: 985, amp: 135, bw: 440 };
function ecgV(u) { u = ((u % 1) + 1) % 1; const G = (c, w, a) => a * Math.exp(-(((u - c) / w) ** 2)); return G(.12, .028, .11) + G(.265, .009, -.07) + G(.3, .011, 1) + G(.33, .01, -.2) + G(.56, .045, .26); }
const stripY = x => STRIP.base - STRIP.amp * ecgV((x - STRIP.x0) / STRIP.bw);
const tipX = t => lerp(STRIP.x0, STRIP.x1, seg(t, T1.trace0, T1.trace1));
const PHASES = [[0, .07, 'Electrical diastole (TP segment)'], [.07, .12, 'Right atrium depolarises'], [.12, .17, 'Left atrium depolarises'], [.17, .255, 'AV node delays the impulse'],
  [.255, .32, 'Apex and anterior walls depolarise'], [.32, .36, 'Basal walls depolarise last'], [.36, .48, 'Plateau: the ST segment'], [.48, .66, 'Ventricles repolarise'], [.66, 1.01, 'Electrical diastole (TP segment)']];
function phaseCard(t) {
  if (t < 8.0) return 'Electrical diastole (TP segment)';
  if (t < T1.trace0 - .3) { if (t < 8.7) return 'Right atrium depolarises'; if (t < T1.avIn) return 'Left atrium depolarises'; if (t < T1.avOut) return 'AV node delays the impulse'; if (t < 11.4) return 'Apex and anterior walls depolarise'; return 'Basal walls depolarise last'; }
  const u = (((tipX(t) - STRIP.x0) / STRIP.bw) % 1 + 1) % 1; return (PHASES.find(p => u >= p[0] && u < p[1]) || PHASES[0])[2];
}
function along(pts, f) { const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; } let a = clamp(f) * tot, i = 0; while (i < L.length - 1 && a > L[i]) { a -= L[i]; i++; } const k = L[i] ? a / L[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), i, k]; }
function polyTo(pts, f) { const [x, y, i] = along(pts, f); g.beginPath(); g.moveTo(...pts[0]); for (let j = 1; j <= i; j++) g.lineTo(...pts[j]); g.lineTo(x, y); }
function drawLesson(t) {
  g.fillStyle = C.cream; g.fillRect(0, 0, WW, 1300);
  const pills = ['Normal beat · II', 'Normal beat · V1', 'Normal beat · V6']; let x = 24;
  for (const [i, p] of pills.entries()) { const w = tw(p, 22, 600, 'ChivoMono') + 40; g.fillStyle = i ? '#fff' : C.brown; rr(x, 26, w, 46, 23); g.fill(); if (i) { g.strokeStyle = '#D9CFBF'; g.lineWidth = 2; g.stroke(); } mono(p, x + 20, 57, 22, i ? '#5E554A' : '#fff', null, 600); x += w + 12; }
  mono('FRONT VIEW · LIMB LEADS LOOK FROM HERE', 24, 118, 19, '#8A7F70');
  // heart
  const atr = ss(seg(t, 8.0, T1.avIn)) * (1 - seg(t, 12.6, 13.0)), ven = ss(seg(t, T1.split, T1.bund + .2)) * (1 - seg(t, 12.6, 13.0));
  g.save(); g.translate(-95, -480);
  const atria = new Path2D(); atria.ellipse(445, 716, 122, 86, 0, 0, 7); atria.ellipse(655, 706, 122, 86, 0, 0, 7);
  const vent = new Path2D('M 320 808 C 360 768, 800 758, 830 808 C 860 968, 720 1088, 610 1122 C 470 1068, 320 968, 320 808 Z');
  const cav = new Path2D('M 372 838 C 420 808, 518 808, 540 848 L 556 1052 C 470 1014, 382 946, 372 838 Z M 590 848 C 630 812, 760 812, 776 856 C 776 966, 690 1064, 616 1080 Z');
  g.fillStyle = '#E7B3A3'; g.fill(vent); g.fillStyle = `rgba(214,72,56,${ven * .75})`; g.fill(vent); g.strokeStyle = '#8C3B2E'; g.lineWidth = 3; g.stroke(vent);
  g.fillStyle = '#F7E4DC'; g.fill(cav);
  g.fillStyle = '#EDC3B5'; g.fill(atria); g.fillStyle = `rgba(214,72,56,${atr * .7})`; g.fill(atria); g.stroke(atria);
  g.restore();
  // conduction system: drawn gold, lit red where the impulse has passed
  const cond = [[PATH.sa, PATH.mid, PATH.av], [PATH.av, PATH.his], RBB, LBB];
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const p of cond) { g.strokeStyle = C.gold; g.lineWidth = 7; g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); }
  const lit = [[cond[0], seg(t, T1.sa, T1.avIn)], [cond[1], seg(t, T1.avOut, T1.his)], [cond[2], seg(t, T1.split, T1.bund)], [cond[3], seg(t, T1.split, T1.bund)]];
  const fade = 1 - seg(t, 12.6, 13.0);
  for (const [p, f] of lit) if (f > 0 && fade > 0) { g.globalAlpha = fade; g.strokeStyle = C.red; g.lineWidth = 9; polyTo(p, f); g.stroke(); g.globalAlpha = 1; }
  for (const [p, r, l] of [[PATH.sa, 13, 'SA'], [PATH.av, 13, 'AV']]) { const glow = l === 'AV' && t > T1.avIn && t < T1.avOut ? .5 + .5 * Math.sin(t * 18) : 0; g.fillStyle = glow ? `rgba(194,65,47,${.5 + .5 * glow})` : '#B07A1E'; g.beginPath(); g.arc(p[0], p[1], r + glow * 5, 0, 7); g.fill(); mono(l, p[0] + (l === 'SA' ? -60 : 24), p[1] + 6, 20, '#6E5A3C', null, 700); }
  // phase card
  g.fillStyle = '#fff'; rr(20, 668, 920, 104, 16); g.fill(); g.fillStyle = C.red; g.fillRect(20, 684, 6, 72);
  serif(phaseCard(t), 48, 716, 32); mono(t > T1.click ? 'LEAD II · 0.1×' : 'LEAD II · 1×', 48, 752, 18, '#8A7F70');
  // lead II strip
  g.fillStyle = '#FFF8F4'; rr(20, STRIP.top, 920, 290, 16); g.fill(); g.save(); rr(20, STRIP.top, 920, 290, 16); g.clip();
  for (let xx = 20; xx < 940; xx += 22) { g.fillStyle = (xx - 20) % 110 ? '#F6D9D2' : '#EDB8AC'; g.fillRect(xx, STRIP.top, 1.2, 290); }
  for (let yy = STRIP.top; yy < STRIP.top + 290; yy += 22) { g.fillStyle = (yy - STRIP.top) % 110 ? '#F6D9D2' : '#EDB8AC'; g.fillRect(20, yy, 920, 1.2); }
  g.restore(); mono('II', 36, STRIP.top + 34, 22, '#6E5A3C', null, 700);
  const tx = t < T1.trace0 ? STRIP.x0 : tipX(t);
  if (tx > STRIP.x0 + 1) { g.strokeStyle = '#2B2A26'; g.lineWidth = 3.4; g.beginPath(); for (let xx = STRIP.x0; xx <= tx; xx += 1.5) xx === STRIP.x0 ? g.moveTo(xx, stripY(xx)) : g.lineTo(xx, stripY(xx)); g.stroke();
    g.fillStyle = 'rgba(194,65,47,.25)'; g.fillRect(tx - 1, STRIP.top + 10, 3, 270); }
  for (const [u, l] of [[.12, 'P'], [.3, 'QRS'], [.56, 'T']]) { const xx = STRIP.x0 + u * STRIP.bw; if (tx >= xx) { const k = outQ(seg(tx, xx, xx + 40)); g.save(); g.globalAlpha = k; serif(l, xx - tw(l, 30) / 2 + (l === 'QRS' ? 30 : 0), stripY(xx) - 26 - 12 * k - (l === 'QRS' ? -60 : 0), 30, C.red); g.restore(); } }
  // controls
  const ctr = ['Step', 'Pause', '0.05×', '0.1×', '0.25×', '1×']; x = 20;
  for (const c of ctr) { const w = tw(c, 22, 600, 'ChivoMono') + 34, on = (c === '0.1×' && t > T1.click) || (c === '1×' && t <= T1.click); g.fillStyle = on ? C.brown : '#fff'; rr(x, 1112, w, 50, 10); g.fill(); mono(c, x + 17, 1145, 22, on ? '#fff' : '#5E554A', null, 600); LESSON_BTN[c] = [x + w / 2, 1137]; x += w + (c === 'Pause' ? 34 : 10); }
}
const LESSON_BTN = {};
// ───────── PRACTISE (real PTB-XL 12-lead + the 9-step read) ─────────
const PR = { img: { x: 20, y: 262, w: 920 }, r1: .4615, r2: .5626, rowY: .777, barY: .905, form: 740 };
PR.img.h = PR.img.w * 1076 / 2236;
const T2 = { calBtn: 20.7, c1: 22.0, c2: 23.6, readout: 23.75 };
const rX = f => PR.img.x + f * PR.img.w, iY = f => PR.img.y + f * PR.img.h;
const STEPS = [
  { n: 1, title: 'Rate', hint: 'Count it yourself.', kind: 'input', val: '59', unit: '/min' },
  { n: 2, title: 'Rhythm', hint: 'Regular or not, then where it starts.', kind: 'chips+select', chips: ['Regular', 'Irregular'], pick: 'Regular', sel: 'Sinus rhythm' },
  { n: 3, title: 'Axis', hint: 'Lead I and aVF; check II if they disagree.', kind: 'chips', chips: ['Normal', 'Left', 'Right', 'Extreme'], pick: 'Normal' },
  { n: 4, title: 'PR interval', kind: 'input', val: '208', unit: 'ms', extra: '☐ no fixed PR' },
  { n: 5, title: 'QRS width', kind: 'input', val: '92', unit: 'ms' },
  { n: 6, title: 'QT interval', kind: 'input', val: '428', unit: 'ms', extra: 'QTc ≈ 424 ms (Bazett, from your rate)' },
  { n: 7, title: 'ST segment, T waves and extras', hint: 'Tick everything you see.', kind: 'chips', pick: 'High QRS voltage',
    chips: ['ST elevation', 'ST depression', 'T inversion', 'Tall / peaked T', 'Pathological Q', 'Delta wave', 'Prominent U', 'No visible P', 'High QRS voltage', 'Dominant R in V1', 'Pacing spikes', 'No ST–T change'] },
  { n: 8, title: 'Diagnosis', kind: 'select', sel: 'LV hypertrophy', ph: 'Choose the best fit…' },
  { n: 9, title: 'What do you do next?', kind: 'list', pick: 'No emergency: treat the cause, routine follow-up',
    chips: ['Reperfuse now: cath lab or thrombolysis', 'Shock or pace now', 'Pacing pads on; admit for pacing', 'Treat now at the bedside (drug, electrolyte, vagal)', 'Call a senior; admit for urgent work-up', 'No emergency: treat the cause, routine follow-up', 'Fix the electrodes and repeat the ECG'] },
];
const T3 = { s0: 30.0, dt: 1.0, check: 39.35, whip: 40.35 };
STEPS.forEach((s, i) => { s.t = T3.s0 + i * T3.dt; s.act = s.t + .3; });
function layoutSteps() {
  let y = PR.form + 30;
  for (const s of STEPS) {
    s.y = y; let cy = y + (s.hint ? 92 : 62); s.items = [];
    if (s.kind === 'input') { s.items.push({ x: 104, y: cy, w: 150, h: 56, label: s.val }); cy += 56; }
    if (s.kind.startsWith('chips')) { let x = 104; for (const c of s.chips) { const w = tw(c, 22, 600) + 36; if (x + w > 920) { x = 104; cy += 58; } s.items.push({ x, y: cy, w, h: 48, label: c }); x += w + 10; } cy += 48; }
    if (s.kind.endsWith('select')) { if (s.kind !== 'select') cy += 12; s.items.push({ x: 104, y: cy, w: 440, h: 56, label: s.sel, sel: 1 }); cy += 56; }
    if (s.kind === 'list') { for (const c of s.chips) { s.items.push({ x: 104, y: cy, w: 816, h: 56, label: c }); cy += 64; } cy -= 8; }
    s.target = s.items.find(it => it.label === (s.pick || s.sel || s.val)) || s.items[0];
    y = cy + 30; s.bottom = y; y += 26;
  }
  PR.check = { x: 50, y: y + 4, w: 240, h: 64 }; PR.h = y + 120;
}
function stepVal(s, t) { return t >= s.act; }
function drawPractise(t) {
  g.fillStyle = C.bg; g.fillRect(0, 0, WW, PR.h + 400);
  text('Read this 12-lead', 24, 70, 46, { wt: 700, col: C.navy }); mono('PTB-XL RECORD 10590 · F, 67 Y', 26, 110, 19, C.muted);
  const on = t > T2.calBtn; let x = 940;
  for (const [l, a] of [['Zoom', 0], ['Calipers', on]]) { const w = tw(l, 24, 600) + 70; x -= w; g.fillStyle = a ? C.navy : '#fff'; rr(x, 140, w, 56, 12); g.fill(); if (!a) { g.strokeStyle = C.line; g.lineWidth = 2; g.stroke(); }
    g.strokeStyle = a ? '#fff' : C.ink; g.lineWidth = 2.4; if (l === 'Zoom') { g.beginPath(); g.arc(x + 28, 166, 8, 0, 7); g.moveTo(x + 34, 172); g.lineTo(x + 40, 178); g.stroke(); } else { g.save(); g.translate(x + 30, 168); g.rotate(-.7); rr(-12, -5, 24, 10, 2); g.stroke(); g.restore(); }
    text(l, x + 48, 177, 24, { wt: 600, col: a ? '#fff' : C.ink }); PR[l] = [x + w / 2, 168]; x -= 12; }
  if (t > T2.readout) { g.save(); g.globalAlpha = outQ(seg(t, T2.readout, T2.readout + .2)); mono('Δt 1059 ms (26.5 small squares) · Δv 0.0 mm · 57/min if R–R', 24, 236, 19.5, C.ink, null, 500); g.restore(); }
  g.drawImage(IMG.ecg1, PR.img.x, PR.img.y, PR.img.w, PR.img.h); g.strokeStyle = '#E8CFC8'; g.lineWidth = 2; g.strokeRect(PR.img.x, PR.img.y, PR.img.w, PR.img.h);
  // calipers
  if (t > T2.c1) { const xa = rX(PR.r1), xb = t > T2.c2 ? rX(PR.r2) : clamp(CURSOR_CONTENT_X(t), xa, 940), y0 = iY(.66), y1 = iY(1.0) + 14, yb = iY(PR.barY);
    g.strokeStyle = C.navy; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(xa, y0); g.lineTo(xa, y1); if (t > T2.c2) { g.moveTo(xb, y0); g.lineTo(xb, y1); } g.stroke(); g.setLineDash([]);
    g.lineWidth = 3.5; g.beginPath(); g.moveTo(xa - 4, yb); g.lineTo(xb + 4, yb); g.stroke(); }
  // form card
  g.fillStyle = '#fff'; rr(20, PR.form, 920, PR.h - PR.form - 20, 22); g.fill();
  for (const s of STEPS) {
    text(String(s.n), 50, s.y + 34, 30, { wt: 700, col: C.teal }); text(s.title, 104, s.y + 34, 31, { wt: 600, col: C.navy });
    if (s.hint) text(s.hint, 104, s.y + 68, 22, { it: 1, col: C.muted });
    const done = stepVal(s, t);
    for (const it of s.items) {
      if (s.kind === 'input') { g.strokeStyle = C.line; g.lineWidth = 2; rr(it.x, it.y, it.w, it.h, 10); g.stroke(); const typed = done ? s.val.slice(0, Math.min(s.val.length, 1 + Math.floor((t - s.act) / .11))) : '';
        text(typed || (s.n === 1 ? 'e.g. 75' : ''), it.x + 16, it.y + 37, 26, { col: typed ? C.ink : '#A9B0BC' }); mono(s.unit, it.x + it.w + 14, it.y + 36, 20); if (s.extra && (s.n !== 6 || done)) mono(s.extra, it.x + it.w + 80, it.y + 36, s.n === 6 ? 17 : 20, s.n === 6 ? C.ink : C.muted); }
      else if (it.sel) { g.strokeStyle = C.line; g.lineWidth = 2; rr(it.x, it.y, it.w, it.h, 10); g.stroke(); text(done ? it.label : (s.ph || 'Choose…'), it.x + 16, it.y + 37, 24, { col: done ? C.ink : '#A9B0BC' }); g.strokeStyle = C.ink; g.beginPath(); g.moveTo(it.x + it.w - 34, it.y + 24); g.lineTo(it.x + it.w - 26, it.y + 32); g.lineTo(it.x + it.w - 18, it.y + 24); g.stroke(); }
      else { const sel = done && it.label === s.pick, k = sel ? outQ(seg(t, s.act, s.act + .15)) : 0; g.fillStyle = sel ? C.navy : '#fff'; rr(it.x, it.y, it.w, it.h, s.kind === 'list' ? 12 : 24); g.fill(); if (!sel) { g.strokeStyle = C.line; g.lineWidth = 2; g.stroke(); }
        text(it.label, it.x + (s.kind === 'list' ? 18 : 18), it.y + it.h / 2 + 8, s.kind === 'list' ? 22 : 21, { wt: s.kind === 'list' ? 400 : 600, col: sel ? '#fff' : C.ink }); if (k && k < 1) { g.strokeStyle = `rgba(32,166,147,${1 - k})`; g.lineWidth = 3; rr(it.x - 6 * k, it.y - 6 * k, it.w + 12 * k, it.h + 12 * k, 24); g.stroke(); } }
    }
    g.fillStyle = C.line; g.fillRect(40, s.bottom, 880, 2);
  }
  const ck = PR.check, pr = t > T3.check && t < T3.check + .25 ? 4 : 0;
  g.fillStyle = C.navy; rr(ck.x, ck.y + pr, ck.w, ck.h, 12); g.fill(); text('Check my read', ck.x + ck.w / 2, ck.y + pr + 41, 25, { wt: 600, col: '#fff', al: 'center' });
}
// ───────── RESULT ─────────
const RES = [['Rate', '59/min'], ['Regularity', 'Regular'], ['Rhythm', 'Sinus rhythm'], ['Axis', 'Normal'], ['PR', '208 ms'], ['QRS', '92 ms'], ['QT', '428 ms'], ['ST–T and extras', 'High QRS voltage'], ['Diagnosis', 'LV hypertrophy'], ['Next step', 'No emergency: treat the cause…']];
const RS = { row0: 430, rh: 60, tickX: 890, card: 110 };
const T4 = { hop0: 40.95, hopDt: .16, up0: 42.65, up1: 43.0 };
const tickT = i => T4.hop0 + i * T4.hopDt + .1;
function drawResult(t) {
  g.fillStyle = C.bg; g.fillRect(0, 0, WW, 1400);
  text('Your read', 24, 72, 50, { wt: 700, col: C.navy });
  g.fillStyle = '#fff'; rr(20, RS.card, 920, 240, 16); g.fill(); g.fillStyle = C.teal; g.fillRect(20, RS.card, 6, 240);
  mono('SCORE · 10 OF 10 STEPS', 50, RS.card + 46, 21, C.muted, null, 600); text('LV hypertrophy', 50, RS.card + 98, 40, { wt: 600, col: C.navy });
  for (const [i, s] of ['Typical pattern: High QRS voltage (S V1 + R V5/V6 of', '35 mm or more), often with lateral strain.', 'Confirm on echo.'].entries()) text(s, 50, RS.card + 144 + i * 32, 23, { wt: i === 0 ? 400 : 400, col: C.ink });
  mono('STEP', 24, RS.row0 - 22, 18, C.muted, null, 600); mono('YOU', 300, RS.row0 - 22, 18, C.muted, null, 600);
  RES.forEach(([a, b], i) => { const y = RS.row0 + i * RS.rh; g.fillStyle = C.line; g.fillRect(20, y, 920, 1.5); mono(a, 24, y + 38, 19, C.ink); text(b, 300, y + 38, 24, { col: C.ink });
    const k = stepR(t - tickT(i), { w: 22, z: .5 }); if (k > .01) { g.save(); g.translate(RS.tickX, y + 30); g.scale(k, k); g.strokeStyle = C.green; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-6, 0); g.lineTo(-1.5, 5); g.lineTo(7, -5); g.stroke(); g.restore(); } });
  text('ECG: PTB-XL record 10590_lr, F, 67 y. Licensed CC BY 4.0 via PhysioNet.', 24, RS.row0 + 10 * RS.rh + 44, 19, { col: C.muted });
}
// ───────── SPOT IT ─────────
const SP = { img: { x: 20, y: 130, w: 920 }, opt0: 0, pick: 48.0 };
SP.img.h = SP.img.w * 940 / 2240; SP.opt0 = SP.img.y + SP.img.h + 26;
const OPTS = ['LV hypertrophy with strain', 'Right ventricular hypertrophy', 'Mobitz II'];
const optY = i => SP.opt0 + i * 92;
function drawSpot(t) {
  g.fillStyle = C.bg; g.fillRect(0, 0, WW, 1400);
  text('What does this 12-lead show?', 24, 72, 40, { wt: 700, col: C.navy }); mono(t > SP.pick ? 'Streak 1' : 'Streak 0', 24, 108, 19, C.muted, null, 600);
  g.drawImage(IMG.ecg2, SP.img.x, SP.img.y, SP.img.w, SP.img.h);
  OPTS.forEach((o, i) => { const y = optY(i), ok = t > SP.pick && i === 1, dim = t > SP.pick && i !== 1;
    g.fillStyle = ok ? '#E3F4EC' : '#fff'; rr(20, y, 920, 78, 14); g.fill(); g.strokeStyle = ok ? C.green : C.line; g.lineWidth = 2; g.stroke();
    mono(String(i + 1), 50, y + 48, 20, '#A9B0BC'); text(o, 90, y + 50, 28, { col: ok ? C.green : dim ? '#A9B0BC' : C.ink, wt: ok ? 600 : 400 });
    if (ok) { g.strokeStyle = C.green; g.lineWidth = 3; g.beginPath(); g.moveTo(880, y + 40); g.lineTo(888, y + 48); g.lineTo(904, y + 30); g.stroke(); } });
  if (t > SP.pick + .15) { g.save(); g.globalAlpha = outQ(seg(t, SP.pick + .15, SP.pick + .4)); const y = optY(3) + 10; let w = text('Correct.', 24, y + 20, 25, { wt: 700, col: C.green }); text(' Taught in Module 6, Chamber enlargement', 24 + w, y + 20, 25, { col: C.ink }); text('(Student).', 24, y + 56, 25, { col: C.ink });
    g.fillStyle = '#fff'; rr(24, y + 84, 220, 58, 10); g.fill(); g.strokeStyle = C.line; g.stroke(); text('See the module', 134, y + 121, 22, { wt: 600, col: C.ink, al: 'center' }); g.fillStyle = C.navy; rr(256, y + 84, 130, 58, 10); g.fill(); text('Next →', 321, y + 121, 22, { wt: 600, col: '#fff', al: 'center' }); g.restore(); }
}
// ───────── LIBRARY ─────────
const LB = { box: { x: 20, y: 300, w: 920, h: 76 }, q: 'STEMI or mimic', k0: 51.1, kd: .11, res: 52.85 };
const typedN = t => clamp(Math.floor((t - LB.k0) / LB.kd) + 1, 0, LB.q.length);
const caretX = t => LB.box.x + 70 + tw(LB.q.slice(0, typedN(t)), 30);
function drawLibrary(t) {
  g.fillStyle = C.bg; g.fillRect(0, 0, WW, 1400);
  text('Look up any ECG finding', 24, 72, 46, { wt: 700, col: C.navy });
  for (const [i, s] of ['Every wave, interval and diagnosis on one page each:', 'what to look for, why it happens, what to do, real', 'ECG examples, and a link to the lesson that teaches it.'].entries()) text(s, 24, 128 + i * 38, 25, { col: C.muted });
  const b = LB.box, foc = t > LB.k0 - .25; g.fillStyle = '#fff'; rr(b.x, b.y, b.w, b.h, 16); g.fill(); g.strokeStyle = foc ? C.teal : C.line; g.lineWidth = foc ? 3.5 : 2; g.stroke();
  g.strokeStyle = C.muted; g.lineWidth = 2.5; g.beginPath(); g.arc(b.x + 38, b.y + 36, 10, 0, 7); g.moveTo(b.x + 45, b.y + 43); g.lineTo(b.x + 52, b.y + 50); g.stroke();
  const n = typedN(t); text(n ? LB.q.slice(0, n) : 'Search: STEMI, Wellens, AV block…', b.x + 70, b.y + 48, 30, { col: n ? C.ink : '#A9B0BC' });
  if (foc && Math.floor(t * 2.2) % 2 === 0) { g.fillStyle = C.ink; g.fillRect(caretX(t) + 2, b.y + 20, 2.5, 38); }
  if (t > LB.res) { const k = outQ(seg(t, LB.res, LB.res + .25)); g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 14); g.fillStyle = '#fff'; rr(20, 400, 920, 108, 16); g.fill(); g.strokeStyle = C.line; g.lineWidth = 2; g.stroke();
    text('STEMI or mimic?', 48, 446, 30, { wt: 600, col: C.navy }); text('STEMI or mimic?', 48, 484, 24, { col: C.muted }); g.strokeStyle = C.line; rr(752, 432, 130, 46, 23); g.stroke(); text('Compare', 817, 462, 21, { wt: 600, col: C.ink, al: 'center' }); g.restore(); }
  text('For education only, not for clinical decisions. Real ECGs from PTB-XL and', 24, 560, 19, { col: C.muted }); text('Chapman–Shaoxing (CC BY 4.0); animated tracings are teaching models.', 24, 588, 19, { col: C.muted });
}
// ───────── COURSE (end) ─────────
const CO = { btn: { x: 20, y: 470, w: 920, h: 86 } };
function drawCourse(t) {
  g.fillStyle = C.bg; g.fillRect(0, 0, WW, 1400);
  g.fillStyle = C.gold; g.beginPath(); g.arc(30, 56, 6, 0, 7); g.fill(); mono('COURSE · 12 MODULES', 46, 63, 21, C.muted, null, 600);
  text('Watch the heart', 24, 140, 62, { wt: 700, col: C.navy }); text('write its own ECG', 24, 214, 62, { wt: 700, col: C.navy });
  for (const [i, s] of ['12 modules, from the first P wave to bedside cases.', 'Each module runs a live heart model: the conduction', 'system fires, the vector swings, and all twelve leads', 'draw it in step. Slow it down, measure with calipers,', 'then test yourself.'].entries()) text(s, 24, 272 + i * 36, 25, { col: C.muted });
  const b = CO.btn; g.fillStyle = C.navy; rr(b.x, b.y, b.w, b.h, 14); g.fill(); text('Start: Waves and intervals  →', 480, b.y + 54, 31, { wt: 600, col: '#fff', al: 'center' });
  mono('0 of 12 modules complete · 2 open to you', 24, b.y + 140, 21, C.muted);
}
const DRAW = { home: drawHome, lesson: drawLesson, practise: drawPractise, result: drawResult, spot: drawSpot, library: drawLibrary, course: drawCourse };
const NAV_ON = { home: 'Home', lesson: 'Course', practise: 'Practise', result: 'Practise', spot: 'Course', library: 'Library', course: 'Course' };

// ───────── window chrome ─────────
function chrome(scr) {
  g.fillStyle = '#EEF1F4'; rr(0, 0, WW, 50, 26); g.fill(); g.fillRect(0, 26, WW, 24);
  ['#E46A5E', '#E8B84A', '#5CBF6A'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(28 + i * 22, 25, 6.5, 0, 7); g.fill(); });
  g.fillStyle = '#fff'; rr(120, 10, 720, 30, 15); g.fill(); mono('medwiseee.netlify.app/ecg', 480, 31, 17, C.muted, 'center');
  g.fillStyle = '#fff'; g.fillRect(0, 50, WW, 100); g.fillStyle = C.line; g.fillRect(0, 149, WW, 1.5);
  const im = IMG.mark; g.drawImage(im, 24, 76, 50, 50 * im.height / im.width);
  g.fillStyle = C.mint; rr(88, 82, 72, 38, 19); g.fill(); mono('ECG', 124, 108, 19, C.tealD, 'center', 700);
  g.strokeStyle = C.line; g.lineWidth = 2; rr(566, 74, 54, 54, 12); g.stroke(); g.strokeStyle = C.ink; g.beginPath(); g.arc(590, 98, 9, 0, 7); g.moveTo(597, 105); g.lineTo(604, 112); g.stroke();
  g.fillStyle = '#FBEFD0'; rr(634, 80, 140, 42, 21); g.fill(); text('Upgrade', 704, 108, 21, { wt: 600, col: '#8A6A1F', al: 'center' });
  g.fillStyle = C.navy; rr(788, 74, 150, 54, 12); g.fill(); text('Sign in', 863, 108, 23, { wt: 600, col: '#fff', al: 'center' });
  // bottom nav
  g.fillStyle = '#fff'; g.fillRect(0, CB, WW, WH - CB); g.fillStyle = C.line; g.fillRect(0, CB, WW, 1.5);
  const items = ['Home', 'Course', 'Library', 'Practise', 'Me', 'About us'];
  items.forEach((l, i) => { const cx = 80 + i * 160, on = NAV_ON[scr] === l; if (on) { g.fillStyle = C.mint; rr(cx - 36, CB + 14, 72, 40, 20); g.fill(); }
    g.strokeStyle = on ? C.tealD : C.muted; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); const y = CB + 34;
    if (i === 0) { g.moveTo(cx - 11, y + 10); g.lineTo(cx - 11, y - 2); g.lineTo(cx, y - 11); g.lineTo(cx + 11, y - 2); g.lineTo(cx + 11, y + 10); g.closePath(); }
    if (i === 1) { g.moveTo(cx - 5, y - 11); g.lineTo(cx - 5, y - 2); g.lineTo(cx - 12, y + 10); g.lineTo(cx + 12, y + 10); g.lineTo(cx + 5, y - 2); g.lineTo(cx + 5, y - 11); }
    if (i === 2) { for (const d of [-9, -3]) { g.moveTo(cx + d, y - 11); g.lineTo(cx + d, y + 10); } g.moveTo(cx + 3, y - 10); g.lineTo(cx + 11, y + 10); }
    if (i === 3) { g.moveTo(cx - 13, y); g.lineTo(cx - 6, y); g.lineTo(cx - 2, y - 10); g.lineTo(cx + 3, y + 10); g.lineTo(cx + 7, y); g.lineTo(cx + 13, y); }
    if (i === 4) { g.arc(cx, y - 5, 6, 0, 7); g.moveTo(cx - 11, y + 11); g.quadraticCurveTo(cx, y - 2, cx + 11, y + 11); }
    if (i === 5) { g.arc(cx, y, 11, 0, 7); g.moveTo(cx, y - 1); g.lineTo(cx, y + 6); }
    g.stroke(); text(l, cx, CB + 88, 20, { wt: on ? 700 : 400, col: on ? C.navy : C.muted, al: 'center' }); });
}

// ───────── Spark's performance ─────────
const A = new Actor(6), MINI = [new Actor(4), new Actor(4)];
// home: born from the logo's pulse line, lands on the heading on the downbeat
const logoTop = { x: HOME.logo.x + 150, y: HOME.logo.y + 44 }, headTop = { x: 640, y: 420 - 50 };
A.hide(0, 2.9).stand(2.9, 3.45, logoTop, { eyes: 'wide', still: 1 }).jump(3.45, 4.0, logoTop, headTop, 150, { big: 1 })
  .stand(4.0, 5.75, headTop, { eyes: t => t < 4.6 ? 'happy' : t < 5.2 ? 'l' : 'r', arms: t => t > 4.15 && t < 4.9 ? 'wave' : 'down' }).hide(5.75, 7.0);
ev(2.9, 'born'); ev(4.0, 'downbeat');
// lesson: drop onto the SA node, run the conduction path, hold at the AV node, split down both bundles
const above = { x: PATH.sa[0], y: PATH.sa[1] - 260 }, sa = { x: PATH.sa[0], y: PATH.sa[1] };
A.jump(7.0, T1.sa, above, sa, 10).stand(T1.sa, 8.0, sa, { eyes: 'r' })
  .walk(8.0, T1.avIn, [PATH.sa, PATH.mid, PATH.av]).stand(T1.avIn, T1.avOut, { x: PATH.av[0], y: PATH.av[1] }, { eyes: t => (t * 3 | 0) % 2 ? 'u' : 'd', still: 1 })
  .walk(T1.avOut, T1.his, [PATH.av, PATH.his]).hide(T1.split, T1.trace0 - .15);
MINI[0].walk(T1.split, T1.bund, RBB).hide(T1.bund, 99); MINI[1].walk(T1.split, T1.bund, LBB).hide(T1.bund, 99);
ev(T1.sa, 'zap'); ev(T1.avIn, 'hold'); ev(T1.split, 'split'); ev(T1.bund, 'pop');
// the strip: Spark rides the trace tip as lead II is drawn
A.ride(T1.trace0 - .15, T1.trace1 + .05, t => { const x = tipX(Math.max(t, T1.trace0)), y = stripY(x), sl = (stripY(x + 4) - stripY(x - 4)) / 8;
  return { x, y, legs: Math.abs(sl) > .6 ? 'tuck' : Math.floor(t * 8) % 2 ? 'walkA' : 'walkB', arms: Math.abs(sl) > .6 ? 'up' : 'down', eyes: sl < -.6 ? 'u' : 'r' }; })
  .stand(T1.trace1 + .05, 19.3, { x: STRIP.x1, y: stripY(STRIP.x1) }, { eyes: 'happy', arms: 'up' }).hide(19.3, 20.2);
for (const [u, n] of [[.12, 0], [.3, 1], [.56, 2], [1.12, 0], [1.3, 1], [1.56, 2]]) ev(lerp(T1.trace0, T1.trace1, (u * STRIP.bw) / (STRIP.x1 - STRIP.x0)), 'wave', { n });
// practise: watch the ECG from the title, then ride the caliper bar, then stand on the readout
const titleTop = { x: 420, y: 70 - 34 }, barL = () => ({ x: rX(PR.r1) + 26, y: iY(PR.barY) - 2 });
A.jump(20.2, 20.65, { x: 420, y: -120 }, titleTop, 20).stand(20.65, 22.15, titleTop, { eyes: t => t < 21.0 ? 'n' : 'd' })
  .jump(22.15, 22.6, titleTop, barL, 90)
  .ride(22.6, T2.c2 + .05, t => ({ x: clamp(CURSOR_CONTENT_X(t), rX(PR.r1) + 30, rX(PR.r2)) - 18, y: iY(PR.barY) - 2, legs: 'stand', eyes: 'r' }))
  .stand(T2.c2 + .05, 24.55, { x: rX(PR.r2) - 18, y: iY(PR.barY) - 2 }, { eyes: 'u' })
  .jump(24.55, 25.05, { x: rX(PR.r2) - 18, y: iY(PR.barY) - 2 }, () => ({ x: PR.Calipers[0], y: 140 }), 120)
  .stand(25.05, 29.2, () => ({ x: PR.Calipers[0], y: 140 }), { eyes: t => t < 26 ? 'happy' : 'l', arms: t => t < 25.8 ? 'up' : 'down' });
// 9 steps: hop from step number to step number, then stomp "Check my read"
const numTop = s => ({ x: 64, y: s.y + 12 });
A.jump(29.2, T3.s0, () => ({ x: PR.Calipers[0], y: 140 }), () => numTop(STEPS[0]), 140);
STEPS.forEach((s, i) => { const nx = STEPS[i + 1]; A.stand(s.t, nx ? nx.t - .32 : T3.check - .4, () => numTop(s), { eyes: 'r' }); if (nx) A.jump(nx.t - .32, nx.t, () => numTop(s), () => numTop(nx), 60); });
const ckTop = () => ({ x: PR.check.x + PR.check.w / 2, y: PR.check.y });
A.jump(T3.check - .4, T3.check, () => numTop(STEPS[8]), ckTop, 110, { big: 1 }).stand(T3.check, T3.whip, ckTop, { eyes: 'happy', arms: 'up' }).hide(T3.whip, T4.hop0 - .05);
// result: hop down the tick column, then up onto the score card for the freeze
const tickTop = i => ({ x: RS.tickX, y: RS.row0 + i * RS.rh + 14 });
A.jump(T4.hop0 - .3, T4.hop0 - .05, { x: RS.tickX, y: RS.row0 - 160 }, tickTop(0), 20);
for (let i = 0; i < 10; i++) { const t0 = T4.hop0 + i * T4.hopDt; if (i) A.jump(t0 - .12, t0, tickTop(i - 1), tickTop(i), 26); A.stand(t0, t0 + T4.hopDt - .12, tickTop(i), { eyes: 'd', still: 1 }); ev(tickT(i), 'tick', { i }); }
const cardTop = { x: 600, y: RS.card };
A.stand(T4.hop0 + 9 * T4.hopDt, T4.up0, tickTop(9), { eyes: 'u' }).jump(T4.up0, T4.up1, tickTop(9), cardTop, 200, { big: 1 })
  .stand(T4.up1, 45.0, cardTop, { eyes: 'happy', arms: t => Math.floor(t * 4) % 2 ? 'up' : 'wave' });
// spot it: worried on top of option 1 with a "!", cheers on the right answer
const opTop = i => ({ x: 640, y: optY(i) });
A.jump(45.5, 46.0, { x: 640, y: -100 }, opTop(0), 20).stand(46.0, SP.pick + .05, opTop(0), { eyes: t => ['l', 'r', 'u'][(t * 2.5 | 0) % 3] })
  .jump(SP.pick + .05, SP.pick + .45, opTop(0), opTop(1), 70).stand(SP.pick + .45, 50.4, opTop(1), { eyes: 'happy', arms: t => Math.floor(t * 4) % 2 ? 'up' : 'down' });
// library: ride the caret as the search is typed, hop onto the result
const boxTop = t => ({ x: caretX(t) + 28, y: LB.box.y });
A.jump(50.85, 51.15, { x: 140, y: -100 }, { x: LB.box.x + 98, y: LB.box.y }, 20).ride(51.15, LB.res + .15, t => ({ ...boxTop(t), legs: Math.floor(t * 9) % 2 ? 'walkA' : 'walkB', eyes: 'r' }))
  .jump(LB.res + .15, LB.res + .5, () => boxTop(LB.res + .15), { x: 520, y: 400 }, 60).stand(LB.res + .5, 55.0, { x: 520, y: 400 }, { eyes: 'happy', arms: 'wave' });
// course: drops onto the heading, walks to the Start button, falls asleep
const coHead = { x: 300, y: 214 - 46 }, btnTop = { x: 760, y: CO.btn.y };
A.jump(55.35, 55.8, { x: 300, y: -100 }, coHead, 20).stand(55.8, 56.3, coHead, { eyes: 'r' }).jump(56.3, 56.75, coHead, btnTop, 90)
  .stand(56.75, 57.4, btnTop, { eyes: t => t < 57.1 ? 'u' : 'shut' }).stand(57.4, 61, btnTop, { eyes: 'shut', legs: 'sit', still: 1 });
ev(57.1, 'yawn'); for (let t = 57.8; t < 60; t += 1.0) ev(t, 'snore');
for (const t of WIPES) ev(t - .3, 'wipe');
ev(12.35, 'whip'); ev(29.3, 'whip'); ev(T3.whip, 'whip'); ev(43.0, 'freeze'); ev(SP.pick + .1, 'correct'); ev(LB.res, 'pop'); ev(T2.readout, 'pop');
ev(46.0, 'bang');

// ───────── cursor (the user) ─────────
// [t_click, screen, target(t) in content coords, kind]
const CLK = [];
const click = (t, scr, fn, kind = 'click') => CLK.push({ t, scr, fn, kind });
click(T1.click, 'lesson', () => ({ x: LESSON_BTN['0.1×'][0], y: LESSON_BTN['0.1×'][1] }));
click(T2.calBtn, 'practise', () => ({ x: PR.Calipers[0], y: PR.Calipers[1] }));
click(T2.c1, 'practise', () => ({ x: rX(PR.r1), y: iY(PR.rowY) }));
click(T2.c2, 'practise', () => ({ x: rX(PR.r2), y: iY(PR.rowY) }));
STEPS.forEach(s => { click(s.act - .02, 'practise', () => ({ x: s.target.x + Math.min(s.target.w, 300) / 2, y: s.target.y + s.target.h / 2 })); if (s.kind === 'input') for (let k = 0; k < s.val.length; k++) ev(s.act + .06 + k * .11, 'key', { k: s.val[k] }); });
STEPS.filter(s => s.kind === 'chips+select').forEach(s => click(s.act + .35, 'practise', () => ({ x: s.items[2].x + 200, y: s.items[2].y + 28 })));
click(SP.pick, 'spot', () => ({ x: 400, y: optY(1) + 40 }));
click(LB.k0 - .3, 'library', () => ({ x: 400, y: LB.box.y + 38 }));
for (let k = 0; k < LB.q.length; k++) ev(LB.k0 + k * LB.kd, 'key', { k: LB.q[k] });
CLK.sort((a, b) => a.t - b.t); for (const c of CLK) ev(c.t, 'click');
const CVIS = [[12.45, 13.6], [20.1, 24.3], [29.85, 39.0], [47.2, 48.8], [50.6, 51.3]];
function cursorAt(t) {
  const vis = CVIS.find(([a, b]) => t >= a - .2 && t < b + .2); if (!vis) return null;
  const op = Math.min(seg(t, vis[0] - .2, vis[0]), 1 - seg(t, vis[1], vis[1] + .2)), scr = screenAt(t);
  const cl = CLK.filter(c => c.scr === scr && c.t >= vis[0] - .5 && c.t <= vis[1] + .5); if (!cl.length) return null;
  let nx = cl.find(c => c.t >= t - .08) || cl[cl.length - 1], pv = [...cl].reverse().find(c => c.t < t - .08);
  const P = c => { const p = c.fn(t); return toStage(scr, t, p.x, p.y); };
  const to = P(nx), from = pv ? P(pv) : { x: to.x + 160, y: to.y + 260 };
  const t0 = pv ? pv.t + .08 : vis[0] - .2, u = eio(seg(t, t0, Math.max(t0 + .2, nx.t - .06)));
  const dx = to.x - from.x, dy = to.y - from.y, L = Math.hypot(dx, dy) || 1, arc = Math.min(40, L * .15) * Math.sin(Math.PI * u);
  let x = lerp(from.x, to.x, u) - dy / L * arc, y = lerp(from.y, to.y, u) + dx / L * arc;
  if (scr === 'practise' && t > T2.c1 && t < T2.c2) { const k = eio(seg(t, T2.c1 + .1, T2.c2 - .08)), a = toStage(scr, t, rX(PR.r1), iY(PR.rowY)), b = toStage(scr, t, rX(PR.r2), iY(PR.rowY)); x = lerp(a.x, b.x, k); y = a.y; }
  const press = Math.max(...cl.map(c => Math.exp(-(((t - c.t) / .06) ** 2))));
  return { x, y, op, press, cl };
}
function CURSOR_CONTENT_X(t) { const c = cursorAt(t); return c ? c.x - WX : rX(PR.r2); }

// ───────── camera (stage coords; zoom ≥ 1, never past the stage) ─────────
const CAM = { x: new Track(540), y: new Track(870), z: new Track(1) };
function cam(t, x, y, z, sp = CAMS) { CAM.x.to(t, x, sp); CAM.y.to(t, y, sp); CAM.z.to(t, z, sp); }
cam(1.6, 540, 640, 1.55); cam(3.5, 540, 760, 1.3); cam(5.6, 540, 870, 1.0);
cam(6.2, 540, 820, 1.32); cam(8.0, 520, 760, 1.42); cam(10.2, 540, 830, 1.38); cam(12.3, 540, 1080, 1.32, WHIP); cam(19.1, 540, 870, 1.0);
cam(20.0, 640, 520, 1.5); cam(21.3, 520, 960, 1.85); cam(24.4, 560, 690, 1.45); cam(26.8, 540, 760, 1.2);
cam(29.4, 520, 830, 1.2, WHIP);
cam(40.3, 540, 870, 1.0, WHIP); cam(40.7, 700, 1100, 1.35); cam(42.6, 600, 640, 1.25); cam(43.0, 400, 640, 1.6, { w: 9, z: 1 }); cam(44.7, 540, 870, 1.0);
cam(45.6, 540, 920, 1.18); cam(47.5, 540, 1040, 1.4); cam(49.6, 540, 870, 1.0);
cam(50.6, 540, 700, 1.45); cam(53.0, 540, 760, 1.3); cam(54.7, 540, 870, 1.0);
cam(55.5, 540, 860, 1.12); cam(57.2, 540, 900, 1.22, { w: 3.5, z: 1 });
// form: camera follows the step being read
function camAt(t) { const z = Math.max(1, CAM.z.at(t)), hw = 540 / z, hh = 960 / z; return { z, x: clamp(CAM.x.at(t), hw, W - hw), y: clamp(CAM.y.at(t), hh, H - hh) }; }
const camPt = (k, x, y) => ({ x: (x - k.x) * k.z + 540, y: (y - k.y) * k.z + 960 });

// ───────── overlays ─────────
function frostPill(x, y, w, h, r = h / 2) { g.save(); g.shadowColor = 'rgba(10,14,40,.25)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = 'rgba(255,255,255,.86)'; rr(x, y, w, h, r); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.5; rr(x, y, w, h, r); g.stroke(); }
function captions(t) {
  for (const [a, b, s, s2] of CAPS) { const k = stepR(t - a, TXT) * (1 - seg(t, b - .15, b)); if (k <= .01) continue;
    g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 12);
    g.font = '600 34px Chivo'; const w = Math.max(g.measureText(s).width, s2 ? tw(s2, 26, 500, 'ChivoMono') + 20 : 0) + 72, h = s2 ? 118 : 78, y = 1472;
    frostPill(540 - w / 2, y, w, h, 39); text(s, 540, y + 50, 34, { wt: 600, col: C.navy, al: 'center' }); if (s2) mono(s2, 540, y + 94, 24, C.tealD, 'center', 600); g.restore(); }
}
function chapterPill(t) {
  for (let i = 0; i < CH.length; i++) { const [a, n, s] = CH[i], b = (CH[i + 1] || [55.0])[0]; const k = stepR(t - (a + .15), TXT) * (1 - seg(t, b - .3, b)); if (k <= .01) continue;
    g.save(); g.globalAlpha = k; const w = tw(s, 26, 600) + 120, x = 60 - (1 - k) * 40; frostPill(x, 206, w, 62);
    g.fillStyle = C.navy; rr(x + 10, 216, 62, 42, 21); g.fill(); mono(n, x + 41, 245, 22, '#fff', 'center', 700); text(s, x + 88, 247, 26, { wt: 600, col: C.navy }); g.restore(); }
}
function keyHud(t) {
  const keys = EVENTS.filter(e => e.type === 'key' && e.t <= t && e.t > t - 1.4); if (!keys.length) return;
  const s = keys.map(k => k.k === ' ' ? '␣' : k.k).join('').slice(-10), op = 1 - seg(t, keys[keys.length - 1].t + .9, keys[keys.length - 1].t + 1.3);
  g.save(); g.globalAlpha = op; g.font = '600 30px ChivoMono'; const w = Math.max(90, g.measureText(s).width + 70); g.fillStyle = 'rgba(20,24,52,.82)'; rr(1020 - w, 206, w, 62, 16); g.fill();
  mono(s, 1020 - w / 2, 248, 30, '#fff', 'center', 600); g.restore();
}
function pixelWipe(t) {
  for (const a of WIPES) { const u = seg(t, a - .3, a + .3); if (u <= 0 || u >= 1) continue; const s = 48;
    for (let gy = 0; gy < Math.ceil(WH / s); gy++) for (let gx = 0; gx < Math.ceil(WW / s); gx++) { const d = (gx + gy) / (WW / s + WH / s), on = u < .5 ? d < u * 2 * 1.15 : d > (u - .5) * 2 * 1.15 - .15;
      if (on) { g.fillStyle = (gx + gy) % 3 ? SPK.body : SPK.bolt; g.fillRect(gx * s, gy * s, s + .5, s + .5); } } }
}

// ───────── frame ─────────
function drawWorld(t) {
  g.drawImage(WALL, 0, 0);
  g.save(); g.translate(WX, WY);
  g.save(); g.shadowColor = 'rgba(5,8,30,.45)'; g.shadowBlur = 70; g.shadowOffsetY = 26; g.fillStyle = '#fff'; rr(0, 0, WW, WH, 26); g.fill(); g.restore();
  g.save(); rr(0, 0, WW, WH, 26); g.clip();
  const scr = screenAt(t); chrome(scr);
  // content, with a whip smear when the scroll moves fast
  g.save(); g.beginPath(); g.rect(0, CT, WW, VH); g.clip();
  const sc = SCROLL[scr].at(t), v = (sc - SCROLL[scr].at(t - 1 / 30)) * 30, hw = scr === 'result' || (scr === 'practise' && t > T3.whip - .25) ? clamp(seg(t, T3.whip - .25, T3.whip + .25)) : -1;
  const whipping = (t > 12.3 && t < 12.65) || (t > 29.2 && t < 29.6), passes = whipping && Math.abs(v) > 900 ? 4 : 1;
  for (let p = 0; p < passes; p++) { g.save(); g.globalAlpha = passes > 1 ? .3 : 1; g.translate(0, CT - sc - (p - 1.5) * v / 30 * .35 * (passes > 1)); DRAW[scr](t); g.restore(); }
  // horizontal whip practise → result
  if (t > T3.whip - .25 && t < T3.whip + .25) { const u = seg(t, T3.whip - .25, T3.whip + .25), off = eio(u) * WW; g.fillStyle = C.bg; g.fillRect(0, CT, WW, VH);
    for (let p = 0; p < 4; p++) { g.save(); g.globalAlpha = .3; g.translate(-off - p * 24, CT - SCROLL.practise.at(t)); drawPractise(t); g.restore(); g.save(); g.globalAlpha = .3; g.translate(WW - off - p * 24, CT - SCROLL.result.at(t)); drawResult(t); g.restore(); } }
  // Spark lives in content space
  g.translate(0, CT - sc);
  const sp = A.eval(t);
  if (sp && !(t > T3.whip - .25 && t < T3.whip + .25)) {
    drawSpark(sp);
    // props
    if (t > T1.avIn && t < T1.avOut) DOTS(sp.x, sp.y - 100, 5, 1 + (((t - T1.avIn) * 4) | 0) % 3);
    if (t > 46.0 && t < SP.pick) BANG(sp.x + 46, sp.y - 70, 5, outQ(seg(t, 46.0, 46.2)));
    if (t > SP.pick + .5 && t < 50.4) HEART(sp.x + 50, sp.y - 76 - 10 * Math.sin(t * 6), 5);
    if (t > 57.6) for (let i = 0; i < 3; i++) { const u = ((t - 57.6) * .7 + i / 3) % 1; ZZ(sp.x + 30 + u * 50, sp.y - 90 - u * 90, 4 + i, (1 - u) * .9); }
  }
  for (const m of MINI) { const s = m.eval(t); if (s) drawSpark({ ...s, shadow: 0 }); }
  // born: pixels gather out of the logo; split/merge bursts
  if (t > 2.4 && t < 2.95) { const u = seg(t, 2.4, 2.95); for (let i = 0; i < 24; i++) { const a = hash(i) * 7, d = (1 - eio(u)) * (60 + hash(i * 3) * 120); g.fillStyle = i % 3 ? SPK.body : SPK.bolt; g.fillRect(logoTop.x + Math.cos(a) * d - 3, logoTop.y - 36 + Math.sin(a) * d - 3, 6, 6); } }
  if (scr === 'home' && t > 2.9 && t < 3.6) { g.strokeStyle = `rgba(255,212,59,${1 - seg(t, 2.9, 3.6)})`; g.lineWidth = 3; g.strokeRect(logoTop.x - 45, logoTop.y - 75, 90, 75); }
  burst(PATH.his[0], PATH.his[1] + 36, seg(t, T1.split, T1.split + .45), 5);
  for (const p of [RBB[3], LBB[3]]) burst(p[0], p[1] + 36, seg(t, T1.bund, T1.bund + .5), 5, 10, C.red);
  if (scr === 'lesson') burst(STRIP.x0, STRIP.base + 36, seg(t, T1.trace0 - .15, T1.trace0 + .3), 5);
  if (sp) for (const j of A.jumps) dust(sp.x, sp.y, seg(t, j.t1, j.t1 + .4), 5);
  g.restore();
  g.restore(); g.restore();
  // window dims to a spotlight on the sleeping Spark at the end
  const dim = seg(t, 57.5, 58.3);
  if (dim > 0) { const b = toStage('course', t, CO.btn.x + CO.btn.w / 2, CO.btn.y); const gr = g.createRadialGradient(b.x + 200, b.y - 10, 60, b.x + 200, b.y - 10, 520); gr.addColorStop(0, 'rgba(10,12,35,0)'); gr.addColorStop(1, `rgba(10,12,35,${.62 * dim})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  // pixel wipes over the window
  g.save(); g.translate(WX, WY); rr(0, 0, WW, WH, 26); g.clip(); pixelWipe(t); g.restore();
}
function seek(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
  const k = camAt(t); g.translate(540, 960); g.scale(k.z, k.z); g.translate(-k.x, -k.y);
  drawWorld(t);
  // cursor (world space, so it pushes in with the camera)
  const c = cursorAt(t);
  if (c && c.op > .01) { g.save(); g.globalAlpha = c.op; for (const cc of c.cl) { const v = (t - cc.t) / .4; if (v > 0 && v < 1) { const p = cc.fn(t), s = toStage(screenAt(t), t, p.x, p.y); g.strokeStyle = `rgba(32,166,147,${(1 - v) * .8})`; g.lineWidth = 3; g.beginPath(); g.arc(s.x, s.y, 10 + v * 36, 0, 7); g.stroke(); } }
    g.translate(c.x, c.y); const sc = 1.05 * (1 - .16 * c.press); g.scale(sc, sc); g.fillStyle = '#111'; g.strokeStyle = '#fff'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 36); g.lineTo(9, 27); g.lineTo(16, 42); g.lineTo(23, 39); g.lineTo(16, 24); g.lineTo(28, 24); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  // freeze: vignette on the score card
  const fz = seg(t, 43.0, 43.25) * (1 - seg(t, 44.5, 44.9));
  if (fz > 0) { const k2 = camAt(t), p = camPt(k2, WX + 300, WY + CT + RS.card + 100 - SCROLL.result.at(t)); const gr = g.createRadialGradient(p.x, p.y, 200, p.x, p.y, 760); gr.addColorStop(0, 'rgba(10,12,35,0)'); gr.addColorStop(1, `rgba(10,12,35,${.55 * fz})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  chapterPill(t); keyHud(t); captions(t);
}
window.DUR = DUR;
window.render = t => seek(t);
(async () => {
  await Promise.all(['400 40px Chivo', '600 40px Chivo', '700 40px Chivo', 'italic 400 40px Chivo', '500 30px ChivoMono', '600 30px ChivoMono', '700 30px ChivoMono', "700 30px 'Liberation Serif'"].map(f => document.fonts.load(f)));
  for (const [k, s] of [['mark', 'brand/logo-mark.png'], ['ecg1', 'src/ecg_ptbxl.jpg'], ['ecg2', 'src/ecg_spot.jpg']]) { const im = new Image(); im.src = s; await im.decode(); IMG[k] = im; }
  WALL = makeWall(); layoutSteps();
  // re-aim the form scroll now that the layout is known
  SCROLL.practise = new Track(0); SCROLL.practise.to(29.2, Math.max(0, STEPS[0].y - 300), WHIP);
  STEPS.forEach(s => SCROLL.practise.to(s.t - .4, Math.max(0, s.y - 300), SCR)); SCROLL.practise.to(T3.check - .8, PR.check.y - 560, SCR);
  seek(0); window.EVENTS = EVENTS.sort((a, b) => a.t - b.t); window.READY = true;
})();

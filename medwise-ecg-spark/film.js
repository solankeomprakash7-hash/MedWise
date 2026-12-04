// MedWise ECG · "Spark: a beat, letter by letter" — Mascot Screencast launch reel. 60 s, 1080×1920, 30 fps, captions only.
// The MedWise ECG web app is redrawn in 2D (canvas). The live heart model writes one normal beat wave by wave while Spark,
// a square-pixel electrical impulse, travels the conduction system; then the same beat in all 12 leads; then one thing
// breaks (right bundle branch block, V1); then the learning path from basics to bedside. The cursor is the user. See TREATMENT.md.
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
    if (s.legs) legs = typeof s.legs === 'function' ? s.legs(t) : s.legs;
    const px = s.px || this.px;
    return { x: Math.round(pos.x / (px / 2)) * (px / 2), y: pos.y, px, flip, sq, legs, arms, eyes, op: s.op ? s.op(t) : 1, shadow: s.k === 'jump' || s.k === 'ride' ? 0 : 1 };
  }
}

// ───────── timeline: "A beat, letter by letter" ─────────
const CH = [[5.0, '01', 'A beat, letter by letter'], [35.0, '02', 'Same beat, twelve leads'], [41.8, '03', 'Normal first, then abnormal'], [50.0, '04', 'From basics to bedside']];
const CH_END = 55.0;
const WIPES = [5.0, 35.0, 41.8, 50.0, 55.0];
const SCREENS = [[0, 'home'], [5.0, 'lesson'], [35.0, 'twelve'], [41.8, 'lesson'], [50.0, 'path'], [55.0, 'course']];
const CAPS = [[.6, 4.7, 'Every ECG is written by the heart.'], [5.6, 8.9, 'Watch it write one beat. Slowly.'],
  [9.8, 13.5, 'The atria fire: P wave.'], [13.7, 17.5, 'The AV node holds it: PR segment.'], [17.8, 22.9, 'The ventricles fire: QRS.'],
  [23.2, 28.7, 'They recover: ST and T wave.'], [29.2, 34.8, "That's normal. Learn it once."],
  [35.4, 41.6, 'Same beat. Twelve angles.'], [43.2, 49.8, 'Break one thing. Now you see it.'],
  [50.3, 54.8, 'From the first P wave to the bedside.']];
const screenAt = t => { let s = SCREENS[0][1]; for (const [a, n] of SCREENS) if (t >= a) s = n; return s; };
const RB = 41.8;                 // from here the lesson is in "Right bundle branch block · V1"
const SCROLL = { home: new Track(0), lesson: new Track(0), twelve: new Track(0), path: new Track(0), course: new Track(0) };
SCROLL.lesson.to(8.6, 375, SCR).to(39.0, 160, SCR).to(43.1, 375, SCR);
const toStage = (scr, t, x, y) => ({ x: WX + x, y: WY + CT + y - SCROLL[scr].at(t) });

// ───────── the beat: one clock drives the heart, Spark and the trace ─────────
const KN = [[9.0, 0], [9.8, .07], [13.6, .17], [17.6, .255], [23.0, .36], [28.6, .66], [29.0, .75]];               // normal beat
const KR = [[43.4, 0], [43.7, .07], [44.9, .17], [45.5, .255], [48.4, .46], [49.4, .75]];                         // RBBB beat
function clock(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; }
const G_ = (u, c, w, a) => a * Math.exp(-(((u - c) / w) ** 2));
const vNorm = u => G_(u, .12, .028, .11) + G_(u, .265, .009, -.07) + G_(u, .3, .011, 1) + G_(u, .33, .01, -.2) + G_(u, .56, .045, .26);
const vRBBB = u => G_(u, .12, .028, .08) + G_(u, .285, .01, .3) + G_(u, .322, .012, -.4) + G_(u, .39, .022, .8) + G_(u, .6, .05, -.22);
const STRIP = { x0: 40, x1: 920, top: 892, h: 236, base: 1048, amp: 118 };
const rb = t => t >= RB;
const beatU = t => rb(t) ? clock(KR, t) : clock(KN, t);
const sv = (t, u) => (rb(t) ? vRBBB : vNorm)(u);
const sX = u => STRIP.x0 + u / .75 * (STRIP.x1 - STRIP.x0);
const sY = (t, u) => STRIP.base - STRIP.amp * sv(t, u);
const traceOn = t => (t >= 9.0 && t < 35) || t >= 43.4;
const PHASES = [[0, .07, 'Electrical diastole (TP segment)'], [.07, .12, 'Right atrium depolarises'], [.12, .17, 'Left atrium depolarises'], [.17, .255, 'AV node delays the impulse'],
  [.255, .32, 'Apex and anterior walls depolarise'], [.32, .36, 'Basal walls depolarise last'], [.36, .48, 'Plateau: the ST segment'], [.48, .66, 'Ventricles repolarise'], [.66, 1.01, 'Electrical diastole (TP segment)']];

// ───────── LESSON (Module 1) ─────────
const HS = .8, H2C = p => [(p[0] - 575) * HS + 480, (p[1] - 630) * HS + 380];
const PATH = { sa: H2C([380, 668]), mid: H2C([450, 735]), av: H2C([532, 800]), his: H2C([552, 862]) };
const RBB = [[552, 862], [540, 960], [522, 1040], [470, 1002]].map(H2C), LBB = [[552, 862], [582, 962], [612, 1060], [705, 1010]].map(H2C);
const APEX = H2C([600, 1100]);
const PILLS = [['Normal beat · II', 0, 0], ['Normal beat · V1', 0, 1], ['Normal beat · V6', 0, 2], ['Normal beat · aVR', 1, 0], ['Right bundle branch block · V1', 1, 1]];
const PILL = {};
function along(pts, f) { const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; } let a = clamp(f) * tot, i = 0; while (i < L.length - 1 && a > L[i]) { a -= L[i]; i++; } const k = L[i] ? a / L[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), i, k]; }
function polyTo(pts, f) { const [x, y, i] = along(pts, f); g.beginPath(); g.moveTo(...pts[0]); for (let j = 1; j <= i; j++) g.lineTo(...pts[j]); g.lineTo(x, y); }
function drawLesson(t) {
  g.fillStyle = C.cream; g.fillRect(0, 0, WW, 1500);
  mono('MODULE 1 · WAVES AND INTERVALS', 24, 48, 20, '#8A7F70', null, 600);
  serif('A beat, letter by letter', 24, 122, 60);
  text('Watch one heartbeat being written, one wave at a time.', 24, 172, 26, { col: '#5E554A' });
  // presets
  const act = rb(t) && t > 42.5 ? 'Right bundle branch block · V1' : 'Normal beat · II'; let x = 24, row = 0;
  for (const [p, r] of PILLS) { if (r !== row) { row = r; x = 24; } const w = tw(p, 21, 600, 'ChivoMono') + 38, y = 214 + r * 58, on = p === act;
    g.fillStyle = on ? C.brown : '#fff'; rr(x, y, w, 46, 23); g.fill(); if (!on) { g.strokeStyle = '#D9CFBF'; g.lineWidth = 2; g.stroke(); }
    mono(p, x + 19, y + 30, 21, on ? '#fff' : '#5E554A', null, 600); PILL[p] = [x + w / 2, y + 23]; x += w + 10; }
  mono('FRONT VIEW · LIMB LEADS LOOK FROM HERE', 24, 358, 19, '#8A7F70');
  const u = traceOn(t) ? beatU(t) : 0, R = rb(t);
  const atr = traceOn(t) ? ss(seg(u, .07, .17)) * (1 - ss(seg(u, .26, .36))) : 0;
  const lv = traceOn(t) ? ss(seg(u, .255, R ? .34 : .36)) * (1 - ss(seg(u, .48, .66))) : 0, rv = traceOn(t) ? ss(seg(u, R ? .34 : .255, R ? .46 : .36)) * (1 - ss(seg(u, .5, .7))) : 0;
  g.save(); g.translate(480, 380); g.scale(HS, HS); g.translate(-575, -630);
  const atria = new Path2D(); atria.ellipse(445, 716, 122, 86, 0, 0, 7); atria.ellipse(655, 706, 122, 86, 0, 0, 7);
  const vent = new Path2D('M 320 808 C 360 768, 800 758, 830 808 C 860 968, 720 1088, 610 1122 C 470 1068, 320 968, 320 808 Z');
  const cav = new Path2D('M 372 838 C 420 808, 518 808, 540 848 L 556 1052 C 470 1014, 382 946, 372 838 Z M 590 848 C 630 812, 760 812, 776 856 C 776 966, 690 1064, 616 1080 Z');
  g.fillStyle = '#E7B3A3'; g.fill(vent);
  // the right ventricle (viewer's left) and the left ventricle light separately, so a late right side shows in RBBB
  g.save(); g.clip(vent); g.fillStyle = `rgba(214,72,56,${rv * .75})`; g.fillRect(300, 760, 250, 380); g.fillStyle = `rgba(214,72,56,${lv * .75})`; g.fillRect(550, 760, 300, 380); g.restore();
  g.strokeStyle = '#8C3B2E'; g.lineWidth = 3; g.stroke(vent); g.fillStyle = '#F7E4DC'; g.fill(cav);
  g.fillStyle = '#EDC3B5'; g.fill(atria); g.fillStyle = `rgba(214,72,56,${atr * .7})`; g.fill(atria); g.stroke(atria);
  g.restore();
  for (const [l, p] of [['RA', [285, 745]], ['LA', [815, 745]], ['RV', [300, 900]], ['LV', [810, 900]]]) { const q = H2C(p); mono(l, q[0], q[1], 19, '#8C3B2E', null, 700); }
  const cond = [[PATH.sa, PATH.mid, PATH.av], [PATH.av, PATH.his], RBB, LBB];
  g.lineCap = 'round'; g.lineJoin = 'round';
  cond.forEach((p, i) => { g.strokeStyle = R && i === 2 ? '#B8AFA3' : C.gold; g.lineWidth = 7; g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); });
  if (traceOn(t)) { const lit = [[cond[0], seg(u, .07, .17)], [cond[1], seg(u, .17, .26)], [cond[2], R ? 0 : seg(u, .255, .32)], [cond[3], seg(u, .255, .32)]], fade = 1 - seg(u, .5, .66);
    for (const [p, f] of lit) if (f > 0 && fade > 0) { g.globalAlpha = fade; g.strokeStyle = C.red; g.lineWidth = 9; polyTo(p, f); g.stroke(); g.globalAlpha = 1; } }
  if (R) { const [bx, by] = along(RBB, .22); g.strokeStyle = C.red; g.lineWidth = 6; g.beginPath(); g.moveTo(bx - 13, by - 13); g.lineTo(bx + 13, by + 13); g.moveTo(bx + 13, by - 13); g.lineTo(bx - 13, by + 13); g.stroke(); }
  for (const [p, l] of [[PATH.sa, 'SA'], [PATH.av, 'AV']]) { const glow = l === 'AV' && traceOn(t) && u > .17 && u < .255 ? .5 + .5 * Math.sin(t * 16) : 0; g.fillStyle = glow ? `rgba(194,65,47,${.5 + .5 * glow})` : '#B07A1E'; g.beginPath(); g.arc(p[0], p[1], 13 + glow * 5, 0, 7); g.fill(); mono(l, p[0] + (l === 'SA' ? -60 : 24), p[1] + 6, 20, '#6E5A3C', null, 700); }
  // phase card
  g.fillStyle = '#fff'; rr(20, 790, 920, 88, 16); g.fill(); g.fillStyle = C.red; g.fillRect(20, 802, 6, 64);
  if (R) { serif('Right bundle branch block', 48, 832, 32); mono('LEAD V1 · THE RIGHT VENTRICLE FIRES LATE', 48, 864, 17, '#8A7F70'); }
  else { serif((PHASES.find(p => u >= p[0] && u < p[1]) || PHASES[0])[2], 48, 832, 32); mono('LEAD II · 0.1×', 48, 864, 17, '#8A7F70'); }
  // strip
  g.fillStyle = '#FFF8F4'; rr(20, STRIP.top, 920, STRIP.h, 16); g.fill(); g.save(); rr(20, STRIP.top, 920, STRIP.h, 16); g.clip();
  for (let xx = 20; xx < 940; xx += 22) { g.fillStyle = (xx - 20) % 110 ? '#F6D9D2' : '#EDB8AC'; g.fillRect(xx, STRIP.top, 1.2, STRIP.h); }
  for (let yy = STRIP.top; yy < STRIP.top + STRIP.h; yy += 22) { g.fillStyle = (yy - STRIP.top) % 110 ? '#F6D9D2' : '#EDB8AC'; g.fillRect(20, yy, 920, 1.2); }
  g.restore(); mono(R ? 'V1' : 'II', 36, STRIP.top + 32, 22, '#6E5A3C', null, 700);
  if (traceOn(t) && u > .001) { g.strokeStyle = '#2B2A26'; g.lineWidth = 3.6; g.beginPath(); for (let uu = 0; uu <= u; uu += .0015) { const X = sX(uu), Y = sY(t, uu); uu === 0 ? g.moveTo(X, Y) : g.lineTo(X, Y); } g.stroke();
    g.fillStyle = 'rgba(194,65,47,.25)'; g.fillRect(sX(u) - 1, STRIP.top + 8, 3, STRIP.h - 16); }
  // letters appear as they are written
  const labs = R ? [[.12, 'P', -1], [.39, 'R′', -1]] : [[.12, 'P', -1], [.3, 'QRS', -1], [.56, 'T', -1]];
  if (traceOn(t)) for (const [lu, l] of labs) if (u >= lu) { const k = outQ(seg(u, lu, lu + .03)), X = sX(lu), Y = Math.min(sY(t, lu), STRIP.base) - 20 - 10 * k; g.save(); g.globalAlpha = k; serif(l, X - tw(l, 34, 700, "'Liberation Serif', serif") / 2 + (l === 'QRS' ? 34 : 0), l === 'QRS' ? STRIP.top + 44 : Y, 34, C.red); g.restore(); }
  // brackets for the intervals once the beat is complete
  const br = (a, b, l, k, y) => { if (k <= 0) return; g.save(); g.globalAlpha = k; g.strokeStyle = C.brown; g.lineWidth = 3; const xa = sX(a), xb = sX(b); g.beginPath(); g.moveTo(xa, y - 8); g.lineTo(xa, y); g.lineTo(xb, y); g.lineTo(xb, y - 8); g.stroke(); mono(l, (xa + xb) / 2, y + 26, 20, C.brown, 'center', 700); g.restore(); };
  if (!R) { br(.07, .255, 'PR', outQ(seg(t, 29.2, 29.6)), STRIP.base + 28); br(.33, .48, 'ST', outQ(seg(t, 29.6, 30.0)), STRIP.base + 28); }
  else br(.255, .46, 'WIDE QRS', outQ(seg(t, 48.5, 48.9)), STRIP.base + 28);
}
// ───────── TWELVE LEADS ─────────
const LEADS = [['I', 'aVR', 'V1', 'V4'], ['II', 'aVL', 'V2', 'V5'], ['III', 'aVF', 'V3', 'V6']];
const LK = { I: { r: .7 }, II: { r: 1 }, III: { r: .4 }, aVR: { r: -.7, s: -.15, t: -.25, p: -1 }, aVL: { r: .45, p: .4 }, aVF: { r: .7 }, V1: { r: .25, s: .9, t: .12 }, V2: { r: .45, s: 1, t: .3 },
  V3: { r: .75, s: .7 }, V4: { r: 1.1, s: .45 }, V5: { r: 1.15, s: .25 }, V6: { r: .95, s: .12 } };
const TW = { x0: 20, y0: 100, w: 223, h: 236, gx: 9, gy: 12, u0: 35.7, u1: 39.9 };
const twU = t => clamp(seg(t, TW.u0, TW.u1)) * .75;
function leadV(L, u) { const k = LK[L], p = k.p ?? 1, r = k.r, s = k.s ?? .2, tt = k.t ?? .26 * Math.sign(r);
  return p * G_(u, .12, .028, .11) + G_(u, .265, .009, -.07 * Math.abs(r)) + r * G_(u, .3, .011, 1) - s * G_(u, .33, .012, 1) + tt * G_(u, .56, .045, 1); }
function drawTwelve(t) {
  g.fillStyle = C.cream; g.fillRect(0, 0, WW, 1500);
  mono('SAME MOMENT, ALL 12 ELECTRODES', 24, 60, 22, '#8A7F70', null, 700);
  const u = twU(t);
  LEADS.forEach((row, r) => row.forEach((L, c) => { const x = TW.x0 + c * (TW.w + TW.gx), y = TW.y0 + r * (TW.h + TW.gy);
    g.fillStyle = '#FFF8F4'; rr(x, y, TW.w, TW.h, 12); g.fill(); g.save(); rr(x, y, TW.w, TW.h, 12); g.clip();
    for (let xx = x; xx < x + TW.w; xx += 15) { g.fillStyle = '#F6D9D2'; g.fillRect(xx, y, 1, TW.h); } for (let yy = y; yy < y + TW.h; yy += 15) { g.fillStyle = '#F6D9D2'; g.fillRect(x, yy, TW.w, 1); } g.restore();
    mono(L, x + 12, y + 28, 20, '#6E5A3C', null, 700);
    const X = uu => x + 10 + uu / .75 * (TW.w - 20), Y = uu => y + TW.h * .62 - 78 * leadV(L, uu);
    if (u > .001) { g.strokeStyle = '#2B2A26'; g.lineWidth = 2.6; g.beginPath(); for (let uu = 0; uu <= u; uu += .003) uu === 0 ? g.moveTo(X(uu), Y(uu)) : g.lineTo(X(uu), Y(uu)); g.stroke();
      g.fillStyle = 'rgba(194,65,47,.3)'; g.fillRect(X(u) - 1, y + 6, 2.5, TW.h - 12); } }));
}
// ───────── LEARNING PATH ─────────
const LEVELS = [['Foundations', 'Students and anyone starting from zero', 'Name every wave, measure every interval'],
  ['Reading', 'Final-year students and interns', 'Read an unknown ECG in order, unaided'],
  ['Emergencies', 'Interns and residents', 'The right action in 30 s for ECGs that kill'],
  ['Advanced', 'Residents and exam aspirants', 'Mimics, pre-excitation, pacing, inherited']];
const LV = { y0: 100, h: 168, gap: 18 }; const lvY = i => LV.y0 + i * (LV.h + LV.gap);
const T5 = { hop0: 50.7, dt: 1.1 };
function drawPath(t) {
  g.fillStyle = C.bg; g.fillRect(0, 0, WW, 1500);
  mono('LEARNING PATH · 4 LEVELS · 24 UNITS', 24, 60, 22, C.teal, null, 700);
  LEVELS.forEach(([n, who, out], i) => { const y = lvY(i), on = t > T5.hop0 + i * T5.dt - .05, k = on ? outQ(seg(t, T5.hop0 + i * T5.dt, T5.hop0 + i * T5.dt + .25)) : 0;
    g.fillStyle = '#fff'; rr(20, y, 920, LV.h, 18); g.fill(); g.strokeStyle = on ? C.teal : C.line; g.lineWidth = on ? 3 : 2; g.stroke();
    g.fillStyle = on ? C.navy : C.mint; g.beginPath(); g.arc(70, y + 56, 28, 0, 7); g.fill(); text(String(i + 1), 70, y + 67, 30, { wt: 700, col: on ? '#fff' : C.tealD, al: 'center' });
    text(n, 120, y + 66, 36, { wt: 700, col: C.navy }); text(who, 120, y + 106, 24, { col: C.muted }); text(out, 120, y + 142, 24, { col: C.ink, wt: 500 });
    if (i === 1) { g.drawImage(IMG.ecg1, 700, y + 18, 220, 106); g.strokeStyle = '#E8CFC8'; g.lineWidth = 1.5; g.strokeRect(700, y + 18, 220, 106); }
    if (k > 0 && k < 1) { g.strokeStyle = `rgba(32,166,147,${1 - k})`; g.lineWidth = 4; rr(20 - 10 * k, y - 10 * k, 920 + 20 * k, LV.h + 20 * k, 22); g.stroke(); } });
}
const DRAW = { home: drawHome, lesson: drawLesson, twelve: drawTwelve, path: drawPath, course: drawCourse };
const NAV_ON = { home: 'Home', lesson: 'Course', twelve: 'Course', path: 'Course', course: 'Course' };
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
const CO = { btn: { x: 20, y: 470, w: 920, h: 86 } };
function drawCourse(t) {
  g.fillStyle = C.bg; g.fillRect(0, 0, WW, 1400);
  g.fillStyle = C.gold; g.beginPath(); g.arc(30, 56, 6, 0, 7); g.fill(); mono('COURSE · 12 MODULES', 46, 63, 21, C.muted, null, 600);
  text('Watch the heart', 24, 140, 62, { wt: 700, col: C.navy }); text('write its own ECG', 24, 214, 62, { wt: 700, col: C.navy });
  for (const [i, s] of ['12 modules, from the first P wave to bedside cases.', 'Each module runs a live heart model: the conduction', 'system fires, the vector swings, and all twelve leads', 'draw it in step. Slow it down, measure with calipers,', 'then test yourself.'].entries()) text(s, 24, 272 + i * 36, 25, { col: C.muted });
  const b = CO.btn; g.fillStyle = C.navy; rr(b.x, b.y, b.w, b.h, 14); g.fill(); text('Start: Waves and intervals  →', 480, b.y + 54, 31, { wt: 600, col: '#fff', al: 'center' });
  mono('0 of 12 modules complete · 2 open to you', 24, b.y + 140, 21, C.muted);
}// ───────── window chrome ─────────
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
// ───────── overlays ─────────
function frostPill(x, y, w, h, r = h / 2) { g.save(); g.shadowColor = 'rgba(10,14,40,.25)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = 'rgba(255,255,255,.86)'; rr(x, y, w, h, r); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.5; rr(x, y, w, h, r); g.stroke(); }
function captions(t) {
  for (const [a, b, s, s2] of CAPS) { const k = stepR(t - a, TXT) * (1 - seg(t, b - .15, b)); if (k <= .01) continue;
    g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 12);
    g.font = '600 34px Chivo'; const w = Math.max(g.measureText(s).width, s2 ? tw(s2, 26, 500, 'ChivoMono') + 20 : 0) + 72, h = s2 ? 118 : 78, y = 1472;
    frostPill(540 - w / 2, y, w, h, 39); text(s, 540, y + 50, 34, { wt: 600, col: C.navy, al: 'center' }); if (s2) mono(s2, 540, y + 94, 24, C.tealD, 'center', 600); g.restore(); }
}
function chapterPill(t) {
  for (let i = 0; i < CH.length; i++) { const [a, n, s] = CH[i], b = (CH[i + 1] || [CH_END])[0]; const k = stepR(t - (a + .15), TXT) * (1 - seg(t, b - .3, b)); if (k <= .01) continue;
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

// ───────── Spark's performance ─────────
const A = new Actor(6), MINI = [new Actor(4), new Actor(4)];
const logoTop = { x: HOME.logo.x + 150, y: HOME.logo.y + 44 }, headTop = { x: 640, y: 420 - 50 };
A.hide(0, 2.9).stand(2.9, 3.45, logoTop, { eyes: 'wide', still: 1 }).jump(3.45, 4.0, logoTop, headTop, 150, { big: 1 })
  .stand(4.0, 4.75, headTop, { eyes: 'happy', arms: t => t < 4.5 ? 'wave' : 'down' }).hide(4.75, 5.4);
ev(2.9, 'born'); ev(4.0, 'downbeat');
// lesson: land on the title, then become the impulse
const titleTop = { x: 560, y: 122 - 44 };
const P = p => ({ x: p[0], y: p[1] }), tAt = u => { for (let i = 1; i < KN.length; i++) if (u <= KN[i][1]) return lerp(KN[i - 1][0], KN[i][0], (u - KN[i - 1][1]) / (KN[i][1] - KN[i - 1][1])); return KN[KN.length - 1][0]; };
const tR = u => { for (let i = 1; i < KR.length; i++) if (u <= KR[i][1]) return lerp(KR[i - 1][0], KR[i][0], (u - KR[i - 1][1]) / (KR[i][1] - KR[i - 1][1])); return KR[KR.length - 1][0]; };
const stripTop = { x: 820, y: STRIP.top };
A.jump(5.4, 5.9, { x: 560, y: -120 }, titleTop, 20).stand(5.9, 8.5, titleTop, { eyes: t => t < 7 ? 'happy' : 'd' })
  .jump(8.5, 9.2, titleTop, P(PATH.sa), 60).stand(9.2, tAt(.07), P(PATH.sa), { eyes: 'r' })
  .walk(tAt(.07), tAt(.17), [PATH.sa, PATH.mid, PATH.av]).stand(tAt(.17), tAt(.24), P(PATH.av), { eyes: t => (t * 3 | 0) % 2 ? 'u' : 'd', still: 1 })
  .walk(tAt(.24), tAt(.255), [PATH.av, PATH.his]).hide(tAt(.255), tAt(.32) + .15)
  .stand(tAt(.32) + .15, 28.6, P(APEX), { eyes: t => t > tAt(.48) ? 'shut' : 'happy', legs: t => t > tAt(.48) ? 'sit' : 'stand' })
  .jump(28.6, 29.15, P(APEX), stripTop, 150, { big: 1 }).stand(29.15, 34.7, stripTop, { eyes: 'happy', arms: t => Math.floor(t * 4) % 2 ? 'up' : 'wave' });
MINI[0].walk(tAt(.255), tAt(.32), RBB).hide(tAt(.32), 99); MINI[1].walk(tAt(.255), tAt(.32), LBB).hide(tAt(.32), 99);
ev(tAt(.07), 'zap'); ev(tAt(.17), 'hold'); ev(tAt(.255), 'split'); ev(tAt(.32), 'merge');
for (const [u, n] of [[.12, 0], [.3, 1], [.56, 2]]) ev(tAt(u), 'wave', { n });
ev(29.2, 'pop'); ev(29.6, 'pop');
// twelve leads: walk the top edge of the grid, in step with the shared time cursor
const gridTop = t => ({ x: TW.x0 + 30 + twU(t) / .75 * (920 - 60), y: TW.y0 });
A.jump(35.25, 35.7, { x: 50, y: -100 }, () => gridTop(35.7), 20)
  .ride(35.7, TW.u1, t => ({ ...gridTop(t), legs: Math.floor(t * 7) % 2 ? 'walkA' : 'walkB', eyes: 'd' }))
  .stand(TW.u1, 41.6, () => gridTop(TW.u1), { eyes: 'happy', arms: 'up', flip: true });
for (let i = 0; i < 12; i++) ev(lerp(TW.u0, TW.u1, (i + .5) / 12), 'tick', { i: i % 10 });
// RBBB: the right bundle is blocked; Spark bumps, goes down the left, then crawls the slow way round to the right ventricle
const rbStart = along(RBB, .14), SLOW = [LBB[2], H2C([560, 1090]), H2C([470, 1060]), RBB[2], RBB[3]];
A.jump(42.0, 42.45, { x: 300, y: -100 }, { x: 300, y: 214 }, 20).stand(42.45, 43.3, { x: 300, y: 214 }, { eyes: 'r' })
  .jump(43.3, 43.7, { x: 300, y: 214 }, P(PATH.sa), 40)
  .walk(43.7, tR(.17), [PATH.sa, PATH.mid, PATH.av]).stand(tR(.17), tR(.24), P(PATH.av), { eyes: 'd', still: 1 })
  .walk(tR(.24), tR(.26), [PATH.av, PATH.his]).walk(tR(.26), tR(.26) + .25, [PATH.his, [rbStart[0], rbStart[1]]])
  .stand(tR(.26) + .25, tR(.26) + .75, { x: rbStart[0], y: rbStart[1] }, { eyes: 'wide', still: 1 })
  .walk(tR(.26) + .75, tR(.34), [PATH.his, ...LBB.slice(1, 3)]).walk(tR(.34), tR(.46), SLOW, { ease: x => x })
  .stand(tR(.46), 50.0, P(RBB[3]), { eyes: 'happy', arms: 'up' });
ev(42.5, 'click'); ev(tR(.26) + .25, 'bonk'); ev(tR(.07), 'zap'); for (const [u, n] of [[.12, 0], [.39, 1]]) ev(tR(u), 'wave', { n }); ev(48.5, 'pop');
// path: hop down the four levels
const lvTop = i => ({ x: 820, y: lvY(i) });
A.jump(T5.hop0 - .45, T5.hop0, { x: 820, y: -100 }, lvTop(0), 20);
for (let i = 0; i < 4; i++) { const t0 = T5.hop0 + i * T5.dt; if (i) A.jump(t0 - .4, t0, lvTop(i - 1), lvTop(i), 50); A.stand(t0, i < 3 ? t0 + T5.dt - .4 : 55.0, lvTop(i), { eyes: i === 3 ? 'happy' : 'd', arms: i === 3 ? 'up' : 'down' }); ev(t0 + .02, 'tick', { i: i * 2 + 2 }); }
// end: lands on the Start button and falls asleep
const btnTop = { x: 760, y: CO.btn.y };
A.jump(55.3, 55.75, { x: 760, y: -100 }, btnTop, 20).stand(55.75, 61, btnTop, { eyes: t => t < 56.0 ? 'happy' : 'u', arms: 'wave' });
ev(56.7, 'downbeat'); ev(58.1, 'pop');
for (const t of WIPES) ev(t - .3, 'wipe');
ev(8.6, 'whip');

// ───────── cursor (the user): picks the RBBB preset ─────────
const CLK = [{ t: 42.5, scr: 'lesson', fn: () => ({ x: PILL['Right bundle branch block · V1'][0], y: PILL['Right bundle branch block · V1'][1] }) }];
const CVIS = [[41.95, 43.0]];
function cursorAt(t) {
  const vis = CVIS.find(([a, b]) => t >= a - .2 && t < b + .2); if (!vis) return null;
  const op = Math.min(seg(t, vis[0] - .2, vis[0]), 1 - seg(t, vis[1], vis[1] + .2)), c = CLK[0];
  const tg = c.fn(), to = toStage('lesson', t, tg.x, tg.y), from = { x: to.x + 180, y: to.y + 300 }, u = eio(seg(t, vis[0], c.t - .06));
  return { x: lerp(from.x, to.x, u) - 30 * Math.sin(Math.PI * u), y: lerp(from.y, to.y, u), op, press: Math.exp(-(((t - c.t) / .06) ** 2)), cl: CLK };
}

// ───────── camera ─────────
const CAM = { x: new Track(540), y: new Track(870), z: new Track(1) };
function cam(t, x, y, z, sp = CAMS) { CAM.x.to(t, x, sp); CAM.y.to(t, y, sp); CAM.z.to(t, z, sp); }
cam(1.6, 540, 620, 1.5); cam(3.5, 540, 760, 1.3); cam(4.6, 540, 870, 1.0);
cam(5.2, 540, 660, 1.3); cam(8.5, 540, 880, 1.06); cam(13.4, 540, 800, 1.14); cam(17.4, 540, 880, 1.08); cam(28.4, 540, 1000, 1.3); cam(34.6, 540, 870, 1.0);
cam(35.2, 540, 820, 1.08); cam(41.5, 540, 870, 1.0);
cam(41.9, 540, 700, 1.28); cam(43.2, 540, 880, 1.06); cam(47.0, 500, 860, 1.14); cam(49.6, 540, 870, 1.0);
cam(50.2, 540, 820, 1.06); cam(54.7, 540, 870, 1.0); cam(55.2, 540, 860, 1.1);
function camAt(t) { const z = Math.max(1, CAM.z.at(t)), hw = 540 / z, hh = 960 / z; return { z, x: clamp(CAM.x.at(t), hw, W - hw), y: clamp(CAM.y.at(t), hh, H - hh) }; }

// ───────── frame ─────────
function drawWorld(t) {
  g.drawImage(WALL, 0, 0);
  g.save(); g.translate(WX, WY);
  g.save(); g.shadowColor = 'rgba(5,8,30,.45)'; g.shadowBlur = 70; g.shadowOffsetY = 26; g.fillStyle = '#fff'; rr(0, 0, WW, WH, 26); g.fill(); g.restore();
  g.save(); rr(0, 0, WW, WH, 26); g.clip();
  const scr = screenAt(t); chrome(scr);
  g.save(); g.beginPath(); g.rect(0, CT, WW, VH); g.clip();
  const sc = SCROLL[scr].at(t), v = (sc - SCROLL[scr].at(t - 1 / 30)) * 30, whip = t > 8.55 && t < 9.0 && Math.abs(v) > 700, passes = whip ? 4 : 1;
  for (let p = 0; p < passes; p++) { g.save(); g.globalAlpha = passes > 1 ? .3 : 1; g.translate(0, CT - sc - (passes > 1 ? (p - 1.5) * v / 30 * .35 : 0)); DRAW[scr](t); g.restore(); }
  g.translate(0, CT - sc);
  const sp = A.eval(t);
  if (sp) {
    drawSpark(sp);
    const R = rb(t), hold = R ? (t > tR(.17) && t < tR(.24)) : (t > tAt(.17) && t < tAt(.24));
    if (hold) DOTS(sp.x, sp.y - 100, 5, 1 + ((t * 4) | 0) % 3);
    if (R && t > tR(.26) + .25 && t < tR(.26) + .9) BANG(sp.x + 46, sp.y - 70, 5);
    if (!R && t > tAt(.48) && t < 28.5 && scr === 'lesson') for (let i = 0; i < 2; i++) { const q = ((t - tAt(.48)) * .6 + i / 2) % 1; ZZ(sp.x + 30 + q * 40, sp.y - 80 - q * 70, 4, (1 - q) * .8); }
    if (scr === 'path' && t > T5.hop0 + 3 * T5.dt) HEART(sp.x + 50, sp.y - 76 - 10 * Math.sin(t * 6), 5);
  }
  for (const m of MINI) { const s = m.eval(t); if (s) drawSpark({ ...s, shadow: 0 }); }
  if (t > 2.4 && t < 2.95) { const u = seg(t, 2.4, 2.95); for (let i = 0; i < 24; i++) { const a = hash(i) * 7, d = (1 - eio(u)) * (60 + hash(i * 3) * 120); g.fillStyle = i % 3 ? SPK.body : SPK.bolt; g.fillRect(logoTop.x + Math.cos(a) * d - 3, logoTop.y - 36 + Math.sin(a) * d - 3, 6, 6); } }
  if (scr === 'home' && t > 2.9 && t < 3.6) { g.strokeStyle = `rgba(255,212,59,${1 - seg(t, 2.9, 3.6)})`; g.lineWidth = 3; g.strokeRect(logoTop.x - 45, logoTop.y - 75, 90, 75); }
  if (scr === 'lesson') { burst(PATH.his[0], PATH.his[1] + 36, seg(t, tAt(.255), tAt(.255) + .45), 5); burst(APEX[0], APEX[1], seg(t, tAt(.32), tAt(.32) + .5), 5, 16); }
  if (sp) for (const j of A.jumps) dust(sp.x, sp.y, seg(t, j.t1, j.t1 + .4), 5);
  g.restore();
  g.restore(); g.restore();
  const dim = 0;
  if (dim > 0) { const b = toStage('course', t, CO.btn.x + CO.btn.w / 2, CO.btn.y); const gr = g.createRadialGradient(b.x + 200, b.y - 10, 60, b.x + 200, b.y - 10, 520); gr.addColorStop(0, 'rgba(10,12,35,0)'); gr.addColorStop(1, `rgba(10,12,35,${.62 * dim})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  g.save(); g.translate(WX, WY); rr(0, 0, WW, WH, 26); g.clip(); pixelWipe(t); g.restore();
}
function seek(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
  const k = camAt(t); g.translate(540, 960); g.scale(k.z, k.z); g.translate(-k.x, -k.y);
  drawWorld(t);
  const c = cursorAt(t);
  if (c && c.op > .01) { g.save(); g.globalAlpha = c.op; const cc = c.cl[0], v = (t - cc.t) / .4; if (v > 0 && v < 1) { const p = cc.fn(), s = toStage('lesson', t, p.x, p.y); g.strokeStyle = `rgba(32,166,147,${(1 - v) * .8})`; g.lineWidth = 3; g.beginPath(); g.arc(s.x, s.y, 10 + v * 36, 0, 7); g.stroke(); }
    g.translate(c.x, c.y); const sc = 1.05 * (1 - .16 * c.press); g.scale(sc, sc); g.fillStyle = '#111'; g.strokeStyle = '#fff'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 36); g.lineTo(9, 27); g.lineTo(16, 42); g.lineTo(23, 39); g.lineTo(16, 24); g.lineTo(28, 24); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  chapterPill(t); keyHud(t); captions(t); endCard(t);
}
// ───────── end card: Meet MedWise ECG + CTA ─────────
const T6 = { in: 56.3, title: 56.7, sub: 57.2, cta: 58.0, url: 58.4 };
function endCard(t) {
  const a = eio(seg(t, T6.in, T6.in + .45)); if (a <= 0) return;
  g.fillStyle = `rgba(20,23,60,${.97 * a})`; g.fillRect(0, 0, W, H);
  const show = (t0, fn) => { const k = stepR(t - t0, TXT); if (k <= .01) return; g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 18); fn(); g.restore(); };
  show(T6.in + .15, () => { const im = IMG.mark, w = 120, h = w * im.height / im.width; g.fillStyle = '#fff'; rr(540 - 95, 580, 190, 190, 44); g.fill(); g.drawImage(im, 540 - w / 2, 675 - h / 2, w, h); });
  show(T6.title, () => { text('Meet', 540, 870, 56, { wt: 600, col: C.mint, al: 'center' }); text('MedWise ECG', 540, 960, 92, { wt: 700, col: '#fff', al: 'center' }); });
  show(T6.sub, () => { text('Learn ECG from the basics', 540, 1050, 42, { wt: 500, col: '#fff', al: 'center' }); text('to the bedside.', 540, 1104, 42, { wt: 500, col: '#fff', al: 'center' });
    text('Watch the heart write its own ECG.', 540, 1170, 32, { col: '#B9C3E6', al: 'center' }); });
  const e = stepR(t - T6.cta, { w: 16, z: .6 });
  if (e > .01) { g.save(); g.translate(540, 1330); g.scale(e, e); g.fillStyle = C.teal; rr(-300, -58, 600, 116, 58); g.fill(); text('Start free · Module 1', 0, 14, 42, { wt: 700, col: '#fff', al: 'center' }); g.restore();
    drawSpark({ x: 540 + 230, y: 1330 - 58 * e, px: 7, eyes: 'happy', arms: Math.floor(t * 4) % 2 ? 'up' : 'wave', legs: 'stand', op: clamp(e), shadow: 0 }); }
  show(T6.url, () => mono('MEDWISEEE.NETLIFY.APP/ECG', 540, 1450, 28, C.mint, 'center', 600));
}
window.DUR = DUR;
window.render = t => seek(t);
(async () => {
  await Promise.all(['400 40px Chivo', '500 40px Chivo', '600 40px Chivo', '700 40px Chivo', '500 30px ChivoMono', '600 30px ChivoMono', '700 30px ChivoMono', "700 30px 'Liberation Serif'"].map(f => document.fonts.load(f)));
  for (const [k, s] of [['mark', 'brand/logo-mark.png'], ['ecg1', 'src/ecg_ptbxl.jpg']]) { const im = new Image(); im.src = s; await im.decode(); IMG[k] = im; }
  WALL = makeWall(); seek(0); window.EVENTS = EVENTS.sort((a, b) => a.t - b.t); window.READY = true;
})();

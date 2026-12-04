// An original low-poly man (a young doctor: short hair, teal stethoscope) sitting in the dark with a phone.
// Before the drop he looks down at the phone: we never see its screen, only its light on his face, pulsing
// with each heartbeat of the ECG on it. The heart speeds up, flatlines in the silence, he looks up; on the drop
// the trace spikes, he turns the phone to us and the camera dives into the screen, which becomes the app.
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const DROP = 36.70, FLAT = 34.9, LOOKUP = [35.15, 36.35];
const W = 720, H = 1280, PR = 1.5;
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(PR); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85;
RectAreaLightUniformsLib.init();
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, W / H, 0.02, 50);

// backdrop: the reference's dark room, a faint pool of navy behind him
{ const c = document.createElement('canvas'); c.width = 360; c.height = 640; const g = c.getContext('2d');
  const r = g.createRadialGradient(180, 290, 10, 180, 300, 330); r.addColorStop(0, '#121833'); r.addColorStop(0.55, '#0a0d1b'); r.addColorStop(1, '#04060b');
  g.fillStyle = r; g.fillRect(0, 0, 360, 640); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }

const composer = new EffectComposer(renderer);
composer.setPixelRatio(PR); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.45, 0.45, 0.93); composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- heart: 72 bpm, speeding to 118 under "TAIYAAR?", flat from FLAT ----------
const DT = 0.001, N = Math.ceil(48 / DT), PH = new Float64Array(N + 1);
const bpm = t => t < 28 ? 72 : t < FLAT ? 72 + 46 * ((t - 28) / (FLAT - 28)) ** 1.6 : 118;
for (let i = 0; i < N; i++) PH[i + 1] = PH[i] + bpm(i * DT) / 60 * DT;
const phaseAt = t => PH[Math.max(0, Math.min(N, Math.round(t / DT)))];
const QRS = 0.36; // where the R wave sits in a beat
export function sinceQRS(t) { // seconds since the last R wave, Infinity when flat
  if (t >= FLAT) return Infinity; const p = phaseAt(t), last = Math.floor(p - QRS) + QRS;
  return (p - last) / (bpm(t) / 60); }
export function qrsTimes(from, to) { const out = []; for (let t = from; t < Math.min(to, FLAT); t += DT) {
  const a = phaseAt(t) - QRS, b = phaseAt(t + DT) - QRS; if (Math.floor(a) !== Math.floor(b)) out.push(t); } return out; }
function beat(x) { const g = (c, w, a) => a * Math.exp(-((x - c) ** 2) / (2 * w * w));
  return g(0.18, 0.025, 0.15) + g(0.335, 0.007, -0.12) + g(QRS, 0.009, 1.15) + g(0.385, 0.008, -0.28) + g(0.62, 0.045, 0.3); }
const ecgAt = tau => tau >= DROP && tau < DROP + 0.09 ? 2.4 * Math.sin(Math.PI * (tau - DROP) / 0.09) // the spike on the drop
  : tau >= FLAT && tau < DROP ? 0 : beat(phaseAt(tau) % 1);

// ---------- phone screen: a monitor (pre-drop) or an app screenshot, drawn each frame ----------
const sc = document.createElement('canvas'); sc.width = 390; sc.height = 844; const sg = sc.getContext('2d');
const screenTex = new THREE.CanvasTexture(sc); screenTex.colorSpace = THREE.SRGBColorSpace;
const imgs = {};
export function preload(names) { return Promise.all(names.map(n => new Promise(res => {
  const i = new Image(); i.onload = i.onerror = () => res(); i.src = `screens/${n}.jpg`; imgs[n] = i; }))); }
function drawMonitor(t) {
  sg.fillStyle = '#03080a'; sg.fillRect(0, 0, 390, 844);
  sg.strokeStyle = 'rgba(24,171,151,.12)'; sg.lineWidth = 1;
  for (let x = 0; x < 390; x += 26) { sg.beginPath(); sg.moveTo(x, 0); sg.lineTo(x, 844); sg.stroke(); }
  for (let y = 0; y < 844; y += 26) { sg.beginPath(); sg.moveTo(0, y); sg.lineTo(390, y); sg.stroke(); }
  const speed = 260, head = (t * speed) % 390, base = 470;
  sg.lineWidth = 5; sg.lineJoin = sg.lineCap = 'round'; sg.strokeStyle = '#3ff2d6'; sg.shadowColor = '#18ab97'; sg.shadowBlur = 14;
  sg.beginPath(); let pen = false;
  for (let x = 0; x < 390; x += 2) {
    const back = ((head - x) % 390 + 390) % 390; if (back < 22) { pen = false; continue; } // sweep gap
    const y = base - ecgAt(t - back / speed) * 190; pen ? sg.lineTo(x, y) : sg.moveTo(x, y); pen = true; }
  sg.stroke(); sg.shadowBlur = 0;
  sg.fillStyle = t >= FLAT ? '#e8344a' : '#3ff2d6'; sg.font = '600 64px Oswald, sans-serif';
  sg.fillText(t >= FLAT && t < DROP ? '---' : String(Math.round(bpm(Math.min(t, FLAT - 0.01)))), 30, 120);
  sg.font = '500 24px Oswald, sans-serif'; sg.fillText('HR', 30, 160); screenTex.needsUpdate = true;
}
function drawApp(name) { sg.fillStyle = '#f4f6f8'; sg.fillRect(0, 0, 390, 844); if (imgs[name]?.complete) sg.drawImage(imgs[name], 0, 0, 390, 844); screenTex.needsUpdate = true; }

// ---------- the man ----------
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.8, ...o });
const SKIN = mat(0x9a6446, { roughness: 0.62 }), SHIRT = mat(0x1c2233), PANTS = mat(0x161a26), HAIR = mat(0x15110e, { roughness: 0.7 }),
  DARK = mat(0x07080b, { roughness: 0.2 }), SHOE = mat(0x101114), STETH = mat(0x18ab97, { roughness: 0.35, metalness: 0.4 }),
  METAL = mat(0xb8c2c8, { roughness: 0.25, metalness: 0.9 }), CHAIR = mat(0x0f1218);
const man = new THREE.Group(); scene.add(man);
const add = (geo, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], parent = man) => {
  const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); parent.add(o); return o; };
function limb(a, b, r1, r2, m, seg = 6, parent = man) {
  a = new THREE.Vector3(...a); b = new THREE.Vector3(...b);
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, a.distanceTo(b), seg), m);
  o.position.copy(a).add(b).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); parent.add(o); return o; }
const joint = (p, r, m, parent = man) => add(new THREE.IcosahedronGeometry(r, 0), m, p, [0, 0, 0], [1, 1, 1], parent);

add(new THREE.BoxGeometry(0.95, 0.08, 0.7), CHAIR, [0, 0.5, 0.05]);
add(new THREE.BoxGeometry(0.95, 1.0, 0.08), CHAIR, [0, 1.0, -0.33]);
for (const x of [-0.42, 0.42]) for (const z of [-0.25, 0.35]) add(new THREE.BoxGeometry(0.06, 0.5, 0.06), CHAIR, [x, 0.25, z]);
for (const s of [-1, 1]) {
  limb([s * 0.17, 0.62, 0.0], [s * 0.19, 0.6, 0.52], 0.13, 0.11, PANTS); joint([s * 0.19, 0.6, 0.52], 0.11, PANTS);
  limb([s * 0.19, 0.6, 0.54], [s * 0.2, 0.1, 0.58], 0.1, 0.085, PANTS);
  add(new THREE.BoxGeometry(0.15, 0.09, 0.3), SHOE, [s * 0.2, 0.05, 0.64]); }
add(new THREE.CylinderGeometry(0.44, 0.36, 0.92, 7), SHIRT, [0, 1.07, 0], [0, Math.PI / 7, 0]);
add(new THREE.IcosahedronGeometry(0.4, 0), SHIRT, [0, 1.5, 0], [0, 0, 0], [1.15, 0.4, 0.75]);
add(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 6), SKIN, [0, 1.62, 0]);
// head pivots at the neck so looking down/up reads naturally
const neck = new THREE.Group(); neck.position.set(0, 1.66, 0.0); man.add(neck);
const head = new THREE.Group(); head.position.set(0, 0.22, 0.02); neck.add(head);
add(new THREE.IcosahedronGeometry(0.3, 1), SKIN, [0, 0, 0], [0, 0, 0], [0.9, 1.12, 0.95], head);
add(new THREE.IcosahedronGeometry(0.31, 1), HAIR, [0, 0.11, -0.03], [-0.25, 0, 0], [0.95, 0.82, 1.0], head);
add(new THREE.ConeGeometry(0.05, 0.13, 4), SKIN, [0, -0.02, 0.29], [Math.PI / 2 + 0.25, 0, Math.PI / 4], [1, 1, 0.7], head);
const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
for (const s of [-1, 1]) {
  add(new THREE.BoxGeometry(0.06, 0.1, 0.04), SKIN, [s * 0.275, 0, 0.0], [0, 0, 0], [1, 1, 1], head);
  add(new THREE.BoxGeometry(0.1, 0.022, 0.03), HAIR, [s * 0.1, 0.1, 0.27], [0, 0, -s * 0.12], [1, 1, 1], head);
  add(new THREE.SphereGeometry(0.03, 10, 8), DARK, [s * 0.1, 0.035, 0.265], [0, 0, 0], [1, 0.8, 0.5], head);
  add(new THREE.SphereGeometry(0.0062, 6, 4), glintMat, [s * 0.1 + 0.01, 0.045, 0.283], [0, 0, 0], [1, 1, 1], head); }
add(new THREE.BoxGeometry(0.11, 0.022, 0.03), mat(0x5a3022), [0, -0.15, 0.255], [0, 0, 0], [1, 1, 1], head);
add(new THREE.TorusGeometry(0.2, 0.018, 5, 14, Math.PI * 1.25), STETH, [0, 1.56, 0.05], [Math.PI / 2 - 0.35, 0, Math.PI * 0.375 + Math.PI], [1, 1.1, 1]);
limb([0.17, 1.5, 0.16], [0.13, 1.2, 0.33], 0.017, 0.017, STETH, 5);
add(new THREE.CylinderGeometry(0.045, 0.045, 0.025, 10), METAL, [0.13, 1.18, 0.34], [Math.PI / 2 - 0.4, 0, 0]);
for (const s of [-1, 1]) {
  joint([s * 0.44, 1.45, 0], 0.12, SHIRT);
  limb([s * 0.45, 1.44, 0], [s * 0.42, 1.03, 0.14], 0.11, 0.09, SHIRT);
  joint([s * 0.42, 1.03, 0.14], 0.085, SKIN);
  limb([s * 0.42, 1.03, 0.14], [s * 0.17, 1.13, 0.47], 0.08, 0.065, SKIN); }
// phone: pivots in the hands. Screen normal is local +z.
const phone = new THREE.Group(); phone.position.set(0, 1.24, 0.5); man.add(phone);
add(new THREE.BoxGeometry(0.21, 0.43, 0.022), mat(0x0a0b0e, { roughness: 0.35, metalness: 0.3 }), [0, 0, 0], [0, 0, 0], [1, 1, 1], phone);
const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });
const screen = add(new THREE.PlaneGeometry(0.19, 0.41), screenMat, [0, 0, 0.0115], [0, 0, 0], [1, 1, 1], phone);
for (const s of [-1, 1]) add(new THREE.IcosahedronGeometry(0.075, 0), SKIN, [s * 0.13, -0.08, -0.01], [0, 0, 0], [0.9, 1.25, 0.85], phone);
// the screen's own light: a soft panel just in front of the glass
const screenLight = new THREE.RectAreaLight(0x9ff5e6, 0, 0.19, 0.41);
screenLight.position.set(0, 0, 0.02); screenLight.rotation.y = Math.PI; phone.add(screenLight);
const bounce = new THREE.PointLight(0x5fe0cc, 0, 1.2, 2); bounce.position.set(0, 0, 0.12); phone.add(bounce); // fills nose/chin shadows

// the phone's light on the face only: a soft cone from the glass up to the head
const faceSpot = new THREE.SpotLight(0x8ff0e0, 0, 2.2, 0.24, 1, 1.6); faceSpot.position.set(0, 1.3, 0.64); faceSpot.target = head; man.add(faceSpot);
// room lights
const amb = new THREE.AmbientLight(0x8090c0, 0.035); scene.add(amb);
const rimL = new THREE.DirectionalLight(0x3b5bd6, 0); rimL.position.set(-3, 2.5, -2.5); scene.add(rimL);
const rimR = new THREE.DirectionalLight(0x18ab97, 0); rimR.position.set(3, 2.2, -2.5); scene.add(rimR);
const hairLight = new THREE.SpotLight(0x9fb8ff, 0, 6, 0.4, 0.9, 1.5); hairLight.position.set(0, 4, -1.5); hairLight.target = head; scene.add(hairLight);
const key = new THREE.SpotLight(0xffc896, 0, 8, 0.32, 0.95, 1.4); key.position.set(1.6, 2.4, 2.4); key.target = head; scene.add(key);
const side = new THREE.PointLight(0xff3344, 0, 5, 1.2); side.position.set(1.4, 1.9, 1.0); scene.add(side);

const CAM = {
  wide: [[0, 1.3, 4.6], [0, 1.12, 0]], mid: [[0, 1.55, 2.9], [0, 1.45, 0]], close: [[0, 1.8, 2.05], [0, 1.74, 0]],
  xclose: [[0, 1.86, 1.3], [0, 1.84, 0]], phone: [[0.04, 1.32, 1.25], [0, 1.26, 0.5]], left: [[-1.3, 1.6, 2.4], [0, 1.5, 0]],
  right: [[1.25, 1.78, 2.0], [0, 1.72, 0]] };
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => x * x * (3 - 2 * x), easeOut = x => 1 - (1 - x) ** 3, easeInOut = x => x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
const V = a => new THREE.Vector3(...a), VL = (a, b, k) => V(a).lerp(V(b), k);
const DOWN = 0.42, TOWARD_FACE = -1.75, TOWARD_CAM = -0.2; // head pitch looking at the phone; phone pitch before/after the turn

// shot: null for the continuous take up to the reveal, or {cam, color, screen, t0, dim} for the cuts after it
export function update(t, shot) {
  const take = !shot;
  man.position.y = Math.sin(t * 1.6) * 0.006;
  const up = ease(clamp((t - LOOKUP[0]) / (LOOKUP[1] - LOOKUP[0])));
  neck.rotation.x = take ? DOWN * (1 - up) + Math.sin(t * 0.7) * 0.012 * (1 - up) : -0.02;
  neck.rotation.y = take ? Math.sin(t * 0.33) * 0.05 * (1 - up) : Math.sin(t * 0.35) * 0.03;
  phone.rotation.x = take ? lerp(TOWARD_FACE, TOWARD_CAM, easeOut(clamp((t - DROP) / 0.17))) : TOWARD_CAM;
  canvas.style.opacity = t < 13.2 ? 0 : shot && shot.dim ? 0.22 : 1;
  if (t < 13.2) return;                                         // nothing of him is visible yet
  const since = sinceQRS(t), pulse = since === Infinity ? 0 : Math.exp(-since / 0.11);
  const fadeIn = ease(clamp((t - 13.2) / 1.5)), lit = ease(clamp((t - 30) / 1.4));
  const dying = 1 - ease(clamp((t - FLAT) / 0.5));              // the phone's light on the face only: a soft cone from the glass up to the head
const faceSpot = new THREE.SpotLight(0x8ff0e0, 0, 2.2, 0.24, 1, 1.6); faceSpot.position.set(0, 1.3, 0.64); faceSpot.target = head; man.add(faceSpot);
// room lights die into the silence
  glintMat.color.setRGB(0.8 + 0.2 * pulse, 1, 0.96);

  if (take) {
    // camera: wide -> mid (13.2-30), mid -> close (30-34.5), hold; then the dive into the screen on the drop
    const a = clamp((t - 13.2) / 16.8), b = clamp((t - 30) / 4.5);
    const camPos = t < 30 ? VL(CAM.wide[0], CAM.mid[0], ease(a)) : VL(CAM.mid[0], CAM.close[0], easeInOut(b));
    const camLook = t < 30 ? VL(CAM.wide[1], CAM.mid[1], ease(a)) : VL(CAM.mid[1], CAM.close[1], easeInOut(b));
    const dive = easeInOut(clamp((t - (DROP + 0.05)) / 0.5));
    if (dive > 0) {
      man.updateMatrixWorld(true);
      const c = new THREE.Vector3(), q = new THREE.Quaternion(); screen.getWorldPosition(c); screen.getWorldQuaternion(q);
      const n = new THREE.Vector3(0, 0, 1).applyQuaternion(q), sUp = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
      camera.up.lerpVectors(new THREE.Vector3(0, 1, 0), sUp, dive).normalize();
      camera.position.lerpVectors(camPos, c.clone().addScaledVector(n, 0.5), dive);
      camera.lookAt(camLook.lerp(c, dive));
    } else { camera.up.set(0, 1, 0); camera.position.copy(camPos); camera.lookAt(camLook); }
    // the phone is the main light on his face, pulsing with every R wave; flat, colder and steady in the silence
    const toFace = t < DROP ? 1 : 1 - clamp((t - DROP) / 0.12);
    const glow = t < FLAT ? 0.42 + 1.1 * pulse : 0.36;
    screenLight.intensity = 6 * glow * fadeIn * toFace;
    faceSpot.intensity = 2.2 * glow * fadeIn * toFace; faceSpot.color.copy(screenLight.color);
    bounce.intensity = 0;
    screenLight.color.set(t >= FLAT && t < DROP ? 0xbfe2ff : 0x9ff5e6);
    rimL.intensity = 1.0 * fadeIn * dying; rimR.intensity = 0.6 * fadeIn * dying;
    hairLight.intensity = 9 * fadeIn * dying;
    key.intensity = 4.5 * lit * dying;                              // warm key for "TAIYAAR?"
    side.intensity = 0; amb.intensity = 0.035 * dying + 0.01;
    bloom.strength = t >= DROP && t < DROP + 0.12 ? 0.9 : 0.45;
    screenMat.color.setScalar(t < DROP + 0.04 ? 1 : 0.8);
    if (t < DROP + 0.04) drawMonitor(t); else drawApp('home');
  } else {
    const k = clamp((t - shot.t0) / 0.6), c = CAM[shot.cam];
    camera.up.set(0, 1, 0); camera.position.set(c[0][0], c[0][1], c[0][2] - 0.08 * ease(k)); camera.lookAt(...c[1]);
    rimL.intensity = 1.1; rimR.intensity = 0.7; hairLight.intensity = 8; key.intensity = shot.dim ? 1.5 : 3.5;
    side.color.set(shot.color || 0x18ab97); side.intensity = shot.dim ? 0 : 3.5; amb.intensity = 0.035;
    screenLight.intensity = 0; faceSpot.intensity = 0; bounce.intensity = 0; bloom.strength = 0.45; screenMat.color.setScalar(0.8);
    drawApp(shot.screen || 'home');
  }
  composer.render();
}

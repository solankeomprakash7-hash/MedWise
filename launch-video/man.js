// An original low-poly man (a young doctor: short hair, teal stethoscope) sitting in the dark,
// holding a phone whose screen shows the MedWise ECG app. update(t, shot) poses lights and camera.
import * as THREE from './node_modules/three/build/three.module.js';

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1.5); renderer.setSize(720, 1280, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.8;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 720 / 1280, 0.05, 50);

const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, flatShading: true, roughness: 0.85, metalness: 0, ...o });
const SKIN = mat(0x9a6446), SHIRT = mat(0x1c2233), PANTS = mat(0x161a26), HAIR = mat(0x15110e),
  DARK = mat(0x0b0c10), SHOE = mat(0x101114), STETH = mat(0x18ab97, { roughness: 0.35, metalness: 0.4 }),
  METAL = mat(0xb8c2c8, { roughness: 0.3, metalness: 0.9 }), CHAIR = mat(0x0f1218);
const man = new THREE.Group(); scene.add(man);
const add = (geo, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], parent = man) => {
  const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); parent.add(o); return o; };
// a cylinder from a to b
function limb(a, b, r1, r2, m, seg = 6) {
  a = new THREE.Vector3(...a); b = new THREE.Vector3(...b);
  const len = a.distanceTo(b), o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, len, seg), m);
  o.position.copy(a).add(b).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); man.add(o); return o; }
const joint = (p, r, m) => add(new THREE.IcosahedronGeometry(r, 0), m, p);

// chair
add(new THREE.BoxGeometry(0.95, 0.08, 0.7), CHAIR, [0, 0.5, 0.05]);
add(new THREE.BoxGeometry(0.95, 1.0, 0.08), CHAIR, [0, 1.0, -0.33]);
for (const x of [-0.42, 0.42]) for (const z of [-0.25, 0.35]) add(new THREE.BoxGeometry(0.06, 0.5, 0.06), CHAIR, [x, 0.25, z]);
// legs
for (const s of [-1, 1]) {
  limb([s * 0.17, 0.62, 0.0], [s * 0.19, 0.6, 0.52], 0.13, 0.11, PANTS);
  joint([s * 0.19, 0.6, 0.52], 0.11, PANTS);
  limb([s * 0.19, 0.6, 0.54], [s * 0.2, 0.1, 0.58], 0.1, 0.085, PANTS);
  add(new THREE.BoxGeometry(0.15, 0.09, 0.3), SHOE, [s * 0.2, 0.05, 0.64]);
}
// torso
add(new THREE.CylinderGeometry(0.44, 0.36, 0.92, 7), SHIRT, [0, 1.07, 0], [0, Math.PI / 7, 0]);
add(new THREE.IcosahedronGeometry(0.4, 0), SHIRT, [0, 1.5, 0], [0, 0, 0], [1.15, 0.4, 0.75]);
// neck and head
add(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 6), SKIN, [0, 1.62, 0]);
const head = new THREE.Group(); head.position.set(0, 1.88, 0.02); man.add(head);
add(new THREE.IcosahedronGeometry(0.3, 1), SKIN, [0, 0, 0], [0, 0, 0], [0.9, 1.12, 0.95], head);
add(new THREE.IcosahedronGeometry(0.31, 1), HAIR, [0, 0.11, -0.03], [-0.25, 0, 0], [0.95, 0.82, 1.0], head);
add(new THREE.ConeGeometry(0.05, 0.13, 4), SKIN, [0, -0.02, 0.29], [Math.PI / 2 + 0.25, 0, Math.PI / 4], [1, 1, 0.7], head);
for (const s of [-1, 1]) {
  add(new THREE.BoxGeometry(0.06, 0.1, 0.04), SKIN, [s * 0.275, 0, 0.0], [0, 0, 0], [1, 1, 1], head);           // ears
  add(new THREE.BoxGeometry(0.1, 0.022, 0.03), HAIR, [s * 0.1, 0.1, 0.27], [0, 0, -s * 0.12], [1, 1, 1], head);  // brows
  add(new THREE.SphereGeometry(0.03, 8, 6), DARK, [s * 0.1, 0.035, 0.265], [0, 0, 0], [1, 0.8, 0.5], head);   // eyes
  add(new THREE.SphereGeometry(0.009, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), [s * 0.1 + 0.01, 0.045, 0.285], [0, 0, 0], [1, 1, 1], head); // glints
}
add(new THREE.BoxGeometry(0.11, 0.022, 0.03), mat(0x5a3022), [0, -0.15, 0.255], [0, 0, 0], [1, 1, 1], head);  // mouth
// stethoscope round the neck, chest piece on the shirt
const st = add(new THREE.TorusGeometry(0.2, 0.018, 5, 14, Math.PI * 1.25), STETH, [0, 1.56, 0.05], [Math.PI / 2 - 0.35, 0, Math.PI * 0.375 + Math.PI], [1, 1.1, 1]);
limb([0.17, 1.5, 0.16], [0.13, 1.2, 0.33], 0.017, 0.017, STETH, 5);
add(new THREE.CylinderGeometry(0.045, 0.045, 0.025, 10), METAL, [0.13, 1.18, 0.34], [Math.PI / 2 - 0.4, 0, 0]);
// arms: shoulders -> elbows -> hands holding the phone in front of the chest
const phoneC = new THREE.Vector3(0, 1.26, 0.5);
for (const s of [-1, 1]) {
  joint([s * 0.44, 1.45, 0], 0.12, SHIRT);
  limb([s * 0.45, 1.44, 0], [s * 0.42, 1.03, 0.14], 0.11, 0.09, SHIRT);
  joint([s * 0.42, 1.03, 0.14], 0.085, SKIN);
  limb([s * 0.42, 1.03, 0.14], [s * 0.17, 1.13, 0.47], 0.08, 0.065, SKIN);
  add(new THREE.IcosahedronGeometry(0.075, 0), SKIN, [s * 0.15, 1.13, 0.5], [0, 0, 0], [0.9, 1.2, 0.8]);
}
// phone, screen facing the camera
const phone = new THREE.Group(); phone.position.copy(phoneC); phone.rotation.x = -0.22; man.add(phone);
add(new THREE.BoxGeometry(0.21, 0.43, 0.022), mat(0x0a0b0e, { roughness: 0.4 }), [0, 0, 0], [0, 0, 0], [1, 1, 1], phone);
const loader = new THREE.TextureLoader(), tex = {};
export function preload(names) {
  return Promise.all(names.map(n => new Promise(res => loader.load(`screens/${n}.jpg`, t => {
    t.colorSpace = THREE.SRGBColorSpace; tex[n] = t; res(); }, undefined, res)))); }
const screenMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
add(new THREE.PlaneGeometry(0.19, 0.41), screenMat, [0, 0, 0.0115], [0, 0, 0], [1, 1, 1], phone);

// lights
scene.add(new THREE.AmbientLight(0x8090c0, 0.04));
const rimL = new THREE.DirectionalLight(0x3b5bd6, 0); rimL.position.set(-3, 2.5, -2.5); scene.add(rimL);
const rimR = new THREE.DirectionalLight(0x18ab97, 0); rimR.position.set(3, 2.2, -2.5); scene.add(rimR);
const key = new THREE.SpotLight(0xffd2a8, 0, 8, 0.5, 0.6, 1.2); key.position.set(1.2, 2.6, 2.8); key.target = head; scene.add(key);
const glow = new THREE.PointLight(0xcfe6ff, 0, 1.6, 1.6); glow.position.set(0, 1.4, 0.75); scene.add(glow);
const side = new THREE.PointLight(0xff3344, 0, 5, 1.2); side.position.set(1.4, 1.9, 1.0); scene.add(side);

const CAM = { // [position, look-at]
  wide: [[0, 1.3, 4.6], [0, 1.12, 0]], mid: [[0, 1.55, 2.9], [0, 1.45, 0]], close: [[0, 1.8, 2.05], [0, 1.74, 0]],
  xclose: [[0, 1.86, 1.3], [0, 1.84, 0]], phone: [[0.04, 1.32, 1.25], [0, 1.26, 0.5]], left: [[-1.3, 1.6, 2.4], [0, 1.5, 0]],
  right: [[1.25, 1.78, 2.0], [0, 1.72, 0]] };
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => x * x * (3 - 2 * x);
const V = (a, b, k) => new THREE.Vector3(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
function setCam(from, to, k) { const A = CAM[from], B = CAM[to]; camera.position.copy(V(A[0], B[0], k)); camera.lookAt(V(A[1], B[1], k)); }

// t: seconds. shot: null before the drop, or {cam, color, screen, t0} after it.
export function update(t, shot) {
  const breathe = Math.sin(t * 1.6) * 0.006; man.position.y = breathe; head.rotation.y = Math.sin(t * 0.35) * 0.04;
  let screen = 'emergency_run';
  if (!shot) {
    // 13.2 -> 30: silhouette, slow push-in. 30 -> 34.9: face lights up, push to close. 34.9 -> 36.7: lights die.
    const vis = t >= 13.2;
    canvas.style.opacity = vis ? 1 : 0;
    if (t < 30) setCam('wide', 'mid', ease(clamp((t - 13.2) / 16.8)));
    else setCam('mid', 'close', ease(clamp((t - 30) / 4.5)));
    const fadeIn = ease(clamp((t - 13.2) / 1.5)), lit = ease(clamp((t - 30) / 1.2)), die = 1 - ease(clamp((t - 34.9) / 1.2));
    rimL.intensity = 1.1 * fadeIn * die; rimR.intensity = 0.7 * fadeIn * die;
    key.intensity = 6 * lit * die; glow.intensity = (0.35 + 0.5 * lit) * fadeIn * die; side.intensity = 0;
    screenMat.color.setScalar(0.5 * fadeIn * die + 0.03);
    screen = t < 22.7 ? 'emergency_run' : t < 28.2 ? 'practice2' : 'ecglab';
  } else {
    canvas.style.opacity = shot.dim ? 0.22 : 1;
    const k = clamp((t - shot.t0) / 0.6);
    const c = CAM[shot.cam]; camera.position.set(c[0][0], c[0][1], c[0][2] - 0.08 * ease(k)); camera.lookAt(...c[1]);
    rimL.intensity = 1.2; rimR.intensity = 0.8; key.intensity = shot.dim ? 2 : 4; glow.intensity = 0.7;
    side.color.set(shot.color || 0x18ab97); side.intensity = shot.dim ? 0 : 3.5;
    screenMat.color.setScalar(0.85); screen = shot.screen || screen;
  }
  if (tex[screen]) { screenMat.map = tex[screen]; screenMat.needsUpdate = true; }
  renderer.render(scene, camera);
}

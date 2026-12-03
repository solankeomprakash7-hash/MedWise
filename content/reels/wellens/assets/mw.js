// Shared helpers for the Wellens reel. Waveforms come from the MedWise ECG lab engine
// (public/ecg-lab.html, ECG.build at 70/min), exported to assets/waves.js. Teaching model, not patient data.
window.MW = (function () {
  const W = window.WAVES, DT = W.dt; // ms per sample
  // Samples of one lead from t0 (ms) for dur (ms).
  function pts(pattern, lead, t0, dur) {
    const s = W[pattern][lead], i0 = Math.round(t0 / DT), n = Math.round(dur / DT);
    return s.slice(i0, i0 + n + 1);
  }
  // SVG path through the samples: width w px, baseline at y=mid, gain px per mV.
  function d(arr, w, mid, gain) {
    const n = arr.length - 1; let s = '';
    for (let i = 0; i <= n; i++) s += (i ? 'L' : 'M') + (i / n * w).toFixed(1) + ' ' + (mid - arr[i] * gain).toFixed(1);
    return s;
  }
  function mix(a, b, k) { return a.map((v, i) => v + (b[i] - v) * k); }
  // Draw `el` as a blend of two traces; returns a setter for k in [0,1] (call from a tween's onUpdate).
  function morph(el, A, B, w, mid, gain) {
    const set = k => el.setAttribute('d', d(mix(A, B, k), w, mid, gain));
    set(0); return set;
  }
  return { W, pts, d, mix, morph };
})();

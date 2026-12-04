// Records the ECG Lab wave studio on an iPad-portrait viewport (820x1180) with a time warp, for the 16:9 launch film.
// The page clock (performance.now and requestAnimationFrame timestamps) runs at a rate that changes on a schedule, so
// each phase of the beat (P, PR, QRS, ST, T) is drawn over exactly the seconds its narration line needs. The studio
// runs at 1x; the warp rate k is the beat-ms advanced per real ms. Schedule file (JSON):
//   { "normal": [[beat_ms_to, real_s], ...], "stemi": [[beat_ms_to, real_s], ...] }
// Each pair advances the beat from the previous beat_ms to beat_ms_to over real_s seconds (k = 0 holds the frame).
// Writes <outdir>/warp.webm and warp.json (marks: real start of each beat; rects: crop rectangles; phases).
// Usage (dev server running): node record-warp.cjs <schedule.json> <outdir>
const { chromium } = require('playwright'); const fs = require('fs');
const W = 820, H = 1180, U = 'http://localhost:3000/ecg-lab.html#wave-P';
const sched = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = process.argv[3] || 'rec-warp';
const WARP = `(() => { const rn = performance.now.bind(performance); let lr = rn(), v = lr; window.__k = 1; window.__plan = null;
  const vt = () => { const r = rn(); let k = window.__k; const p = window.__plan;
    if (p) { const e = r - p.t0; k = 0; for (const s of p.segs) if (e >= s[0] && e < s[1]) { k = s[2]; break; } }
    v += (r - lr) * k; lr = r; return v; };
  performance.now = vt; const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(() => cb(vt())); })();`;
const plan = list => { let b = 0, t = 0; return list.map(([to, s]) => { const seg = [t * 1000, (t + s) * 1000, s ? (to - b) / (s * 1000) : 0]; b = to; t += s; return seg; }); };
const total = list => list.reduce((a, [, s]) => a + s, 0);
(async () => {
  fs.mkdirSync(out, { recursive: true }); const dir = `${out}/tmp`; fs.rmSync(dir, { recursive: true, force: true });
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir, size: { width: W, height: H } } });
  await ctx.addInitScript(WARP);
  const p = await ctx.newPage(); const tap = sel => p.evaluate(s => document.querySelector(s).click(), sel); const v0 = Date.now(); const T = () => +((Date.now() - v0) / 1000).toFixed(2); const marks = {};
  await p.goto(U); await p.addStyleTag({ content: '#stNow{box-sizing:border-box;min-height:252px} .st-leadinfo{min-height:47px}' });
  await p.waitForTimeout(800);
  await tap('#stRestart'); await tap('#stPlay'); await tap('.st-ctl .seg button[data-sp="0.05"]');
  await p.waitForTimeout(1500);
  await p.evaluate(() => { window.__log = []; const box = document.querySelector('#stNow');
    const note = () => { const h = box.querySelector('h4'), w = box.querySelector('.st-wtag'), bd = box.querySelector('.st-pbadge');
      window.__log.push([Date.now(), bd && bd.textContent, w && w.textContent, h && h.textContent]); };
    new MutationObserver(note).observe(box, { childList: true }); });
  const y = await p.evaluate(() => document.querySelector('#stFigF').getBoundingClientRect().top + scrollY - 16);
  marks.scroll = T(); await p.evaluate(y => window.scrollTo({ top: y, behavior: 'smooth' }), y); await p.waitForTimeout(2600);
  const rect = () => p.evaluate(() => Object.fromEntries(['#stFigF', '#stFigX', '#stTrace', '#stNow'].map(s => { const e = document.querySelector(s).getBoundingClientRect(); return [s, [e.left, e.top, e.right, e.bottom].map(Math.round)]; })));
  const rects = {};
  // The studio speed buttons stop at 0.05x; the warp scales from there (k is relative to 0.05x, so divide by 0.05).
  const run = async (name, list) => {
    const segs = plan(list).map(([a, z, k]) => [a, z, k / 0.05]);
    await p.evaluate(() => { window.__plan = null; window.__k = 0; }); await tap('#stRestart'); await p.waitForTimeout(name === 'normal' ? 4000 : 300); rects[name] = await rect();
    marks[name] = T(); await p.evaluate(segs => { window.__plan = { t0: Performance.prototype.now.call(performance), segs }; }, segs);
    await p.waitForTimeout(total(list) * 1000 + 400);
    await p.evaluate(() => { window.__plan = null; window.__k = 0; });
  };
  await run('normal', sched.normal);
  await p.evaluate(() => { const e = document.querySelector('#stSel'); e.value = 'stemi'; e.dispatchEvent(new Event('change')); });
  await tap('#stLeads button[data-l="V2"]'); await tap('.st-ctl .seg button[data-sp="0.05"]'); await p.waitForTimeout(1200);
  await run('stemi', sched.stemi);
  await p.waitForTimeout(1500);
  const log = await p.evaluate(() => window.__log); await ctx.close(); await b.close();
  fs.renameSync(`${dir}/${fs.readdirSync(dir)[0]}`, `${out}/warp.webm`); fs.rmSync(dir, { recursive: true });
  const phases = log.map(([t, badge, wave, label]) => ({ t: +((t - v0) / 1000).toFixed(2), badge, wave, label }));
  fs.writeFileSync(`${out}/warp.json`, JSON.stringify({ marks, rects, phases }, null, 1));
})();

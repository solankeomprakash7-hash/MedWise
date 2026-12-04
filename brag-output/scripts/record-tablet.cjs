// Records the ECG Lab wave studio on an iPad-portrait viewport (820x1180) in one session: lab title, scroll to the
// heart, a normal beat at 0.05x, then the Anterior STEMI beat at 0.05x (normal shown dashed). The heart, phase card
// and lead trace are on screen together. Logs every phase change in seconds from video start, for caption timing.
// Usage (dev server running): node record-tablet.cjs <outdir>
const { chromium } = require('playwright'); const fs = require('fs');
const W = 820, H = 1180, U = 'http://localhost:3000/ecg-lab.html#wave-P', out = process.argv[2] || 'rec-tab';
(async () => {
  fs.mkdirSync(out, { recursive: true }); const dir = `${out}/tmp`; fs.rmSync(dir, { recursive: true, force: true });
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir, size: { width: W, height: H } } });
  const p = await ctx.newPage(); const v0 = Date.now(); const T = () => +((Date.now() - v0) / 1000).toFixed(2); const marks = {};
  await p.goto(U); await p.waitForTimeout(800);
  await p.click('#stRestart'); await p.click('#stPlay');            // hold the beat at t = 0 while we look around
  await p.click('.st-ctl .seg button[data-sp="0.05"]');
  await p.waitForTimeout(2000);
  await p.evaluate(() => { window.__log = []; const box = document.querySelector('#stNow');
    const note = () => { const h = box.querySelector('h4'), w = box.querySelector('.st-wtag'), bd = box.querySelector('.st-pbadge');
      window.__log.push([Date.now(), bd && bd.textContent, w && w.textContent, h && h.textContent]); };
    new MutationObserver(note).observe(box, { childList: true }); });
  const y = await p.evaluate(() => document.querySelector('#stFigF').getBoundingClientRect().top + scrollY - 16);
  marks.scroll = T(); await p.evaluate(y => window.scrollTo({ top: y, behavior: 'smooth' }), y); await p.waitForTimeout(2600);
  marks.normal = T(); await p.click('#stPlay'); await p.waitForTimeout(12500);
  await p.click('#stPlay'); await p.selectOption('#stSel', 'stemi'); await p.click('#stLeads button[data-l="V2"]'); await p.click('#stRestart'); await p.click('#stPlay');
  await p.click('.st-ctl .seg button[data-sp="0.05"]'); await p.waitForTimeout(1500);
  marks.stemi = T(); await p.click('#stPlay'); await p.waitForTimeout(14000);
  const log = await p.evaluate(() => window.__log); await ctx.close(); await b.close();
  fs.renameSync(`${dir}/${fs.readdirSync(dir)[0]}`, `${out}/lab.webm`); fs.rmSync(dir, { recursive: true });
  const phases = log.map(([t, badge, wave, label]) => ({ t: +((t - v0) / 1000).toFixed(2), badge, wave, label }));
  fs.writeFileSync(`${out}/lab.json`, JSON.stringify({ marks, phases }, null, 1));
})();

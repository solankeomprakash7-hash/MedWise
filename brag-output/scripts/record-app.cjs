// Records app clips at exactly the phone-screen size (472x1022 CSS px, 1x), so no crop or upscale is needed.
const { chromium } = require('playwright'); const fs = require('fs');
const W = 472, H = 1022, U = 'http://localhost:3000';
const sc = async (p, y, ms) => { await p.evaluate(y => window.scrollBy({ top: y, behavior: 'smooth' }), y); await p.waitForTimeout(ms); };
const clips = {
  roles: async p => { await p.goto(U + '/ecg#/home'); await p.waitForTimeout(4500); await sc(p, 420, 2200); await sc(p, 260, 2200); },
  wavep: async p => { await p.goto(U + '/ecg-lab.html#wave-P'); await p.waitForTimeout(4200); await sc(p, 560, 3600); await sc(p, 800, 6000); },
  learn: async p => { await p.goto(U + '/ecg#/learn'); await p.waitForTimeout(1500); for (let i = 0; i < 14; i++) await sc(p, 300, 900); },
  drill: async p => { await p.goto(U + '/ecg#/practice'); await p.waitForTimeout(2000); await sc(p, 120, 800);
    const inp = p.locator('input').first(); await inp.click(); await inp.type('75', { delay: 180 }); await p.waitForTimeout(600);
    await p.getByText('Regular', { exact: true }).first().click(); await p.waitForTimeout(1500); await sc(p, 300, 2000); },
  emergency: async p => { await p.goto(U + '/ecg#/emergency'); await p.waitForTimeout(1200); await p.getByText('Start', { exact: true }).first().click(); await p.waitForTimeout(4500); await sc(p, 300, 2500); },
};
(async () => {
  const b = await chromium.launch(); const only = process.argv.slice(2);
  for (const [name, fn] of Object.entries(clips)) {
    if (only.length && !only.includes(name)) continue;
    const dir = 'rec2/' + name; fs.rmSync(dir, { recursive: true, force: true });
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, recordVideo: { dir, size: { width: W, height: H } } });
    const p = await ctx.newPage(); const t0 = Date.now();
    try { await fn(p); await p.waitForTimeout(2500); } catch (e) { console.log(name, 'ERR', e.message.split('\n')[0]); }
    await ctx.close();
    const f = fs.readdirSync(dir)[0]; fs.renameSync(dir + '/' + f, 'rec2/' + name + '.webm'); console.log(name, 'ok', (Date.now() - t0) / 1000);
  }
  await b.close();
})();

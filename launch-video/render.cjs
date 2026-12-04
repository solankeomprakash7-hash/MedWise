// Renders index.html to video: node render.cjs <out.mp4> [audio-source] [from] [to]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const FAST = process.env.FAST === '1';
(async () => {
  const [out, audio, from = 0, to = 1434] = process.argv.slice(2);
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: FAST ? 1 : 1.5 });
  if (FAST) await pg.addInitScript(() => { window.__PR = 1; });
  await pg.goto('http://127.0.0.1:8123/index.html');
  pg.on('pageerror', e => console.log('ERR', e.message)); await pg.evaluate(() => window.ready);
  // warm every screen into the cache
  const args = ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-'];
  if (audio) args.push('-ss', String(from / 30), '-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-shortest');
  if (FAST) args.push('-vf', 'scale=1080:1920:flags=lanczos');
  args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let n = +from; n < +to; n++) {
    await pg.evaluate(t => render(t), n / 30);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (n % 150 === 0) console.log('frame', n);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
})();

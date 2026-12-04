// dumps window.EVENTS (sound cues) from the film to events.json
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = process.argv[2];
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(d); } }); }).listen(0, async () => {
  const b = await chromium.launch(); const p = await b.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await p.waitForFunction(() => window.READY); fs.writeFileSync(path.join(root, 'events.json'), JSON.stringify(await p.evaluate(() => window.EVENTS)));
  await b.close(); srv.close(); console.log('events ok');
});

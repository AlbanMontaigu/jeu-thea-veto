// Captures d'écran pour relecture : node tools/shot.js [dossier] → un PNG par animal × bobo (paysage) + portrait + carnet.
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright-core');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || '/tmp/veto-shots'); fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const cases = [['chien', 'coupure', 'patte'], ['chat', 'fievre'], ['lapin', 'triste'], ['ours', 'faim'], ['lapin', 'coupure', 'oreille']];
  for (const [w, h, tag] of [[1280, 800, 'paysage'], [768, 1024, 'portrait']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(url); await p.evaluate(() => { gsap.globalTimeline.timeScale(20); });
    for (const [a, bo, z] of (tag === 'paysage' ? cases : cases.slice(0, 1))) {
      await p.evaluate(hh => { location.hash = hh; }, `a=${a}&b=${bo}${z ? '&z=' + z : ''}&n=${Math.random()}`);
      await p.waitForFunction(() => game.phase === 'soin'); await p.waitForTimeout(80);
      await p.screenshot({ path: path.join(OUT, `${tag}-${a}-${bo}.png`) });
    }
    if (tag === 'paysage') {
      await p.evaluate(() => { game.carnet = [{ a: 'chien', t: 'pansement', r: 5 }, { a: 'chat', t: 'thermometre', r: -8 }, { a: 'lapin', t: 'calin', r: 0 }, { a: 'ours', t: 'biberon', r: 10 }]; openCarnet(); });
      await p.waitForTimeout(150); await p.screenshot({ path: path.join(OUT, 'carnet.png') });
      await p.evaluate(() => { closeCarnet(); setFace('content'); }); await p.screenshot({ path: path.join(OUT, 'content.png') });
    }
    await p.close();
  }
  await b.close(); server.close(); console.log('captures :', OUT);
})().catch(e => { console.error(e); process.exit(1); });

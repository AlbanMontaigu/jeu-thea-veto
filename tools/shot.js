// Captures d'écran pour relecture : node tools/shot.js [dossier] → un PNG par cas (indice, bulle d'examen, bobo) en paysage, + portrait, téléphone, carnet.
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright-core');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || '/tmp/veto-shots'); fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ executablePath: CHROME, headless: true });
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  // [animal, bobo, zone, niveau, examen à montrer]
  const cases = [['chien', 'coupure', 'patte', 3], ['cochon', 'echarde', null, 2], ['cochon', 'echarde', null, 2, 'loupe'], ['souris', 'puces', null, 1],
    ['chat', 'boutons', null, 1], ['lapin', 'gorge', null, 2, 'lampe'], ['ours', 'dent', null, 1], ['chien', 'peur', null, 2, 'stetho'],
    ['souris', 'fievre', null, 2, 'thermometre'], ['chat', 'oreille', null, 1], ['lapin', 'bosse', null, 1], ['ours', 'foulure', null, 1],
    ['cochon', 'fatigue', null, 1], ['chien', 'faim', null, 2], ['souris', 'gorge', null, 2, 'loupe']];
    // un de chaque doudou (aux autres tailles), puis le même guéri (visage content)
  const six = [['chien', 'coupure', 'patte', 1], ['chat', 'fievre', null, 1], ['lapin', 'triste', null, 1], ['ours', 'coupure', 'ventre', 3], ['cochon', 'oreille', null, 1], ['souris', 'echarde', null, 2]];
  for (const [w, h, tag] of [[1280, 800, 'paysage'], [800, 1280, 'tablette-portrait'], [390, 844, 'telephone'], [844, 390, 'telephone-paysage']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(url); await p.evaluate(() => { gsap.globalTimeline.timeScale(20); });
    for (const [a, bo, z, n, ex] of (tag === 'paysage' ? cases.concat(six) : six)) {
      await p.evaluate(hh => { location.hash = hh; }, `a=${a}&b=${bo}${z ? '&z=' + z : ''}&n=${n}&r=${Math.random()}`);
      await p.waitForFunction(() => game.phase === 'soin' || game.phase === 'examen'); await p.waitForTimeout(80);
      if (ex) { await p.evaluate(t => { examine(t, document.querySelector(`.outil[data-tool="${t}"]`)); gsap.globalTimeline.timeScale(1); }, ex);
        await p.waitForTimeout(900); await p.evaluate(() => { gsap.globalTimeline.timeScale(20); }); }
      await p.screenshot({ path: path.join(OUT, `${tag}-${a}-${bo}${ex ? '-' + ex : ''}.png`) });
      if (ex) await p.waitForFunction(() => game.phase !== 'examine');
      if (!ex) { await p.evaluate(() => { setFace('content');
          $$('.bras', animalEl).forEach((n, i) => gsap.set(n, { rotation: i ? -120 : 120, svgOrigin: n.dataset.o }));   // bras en l'air, comme à la fête
          gsap.globalTimeline.pause(); });
        await p.screenshot({ path: path.join(OUT, `${tag}-${a}-${bo}-gueri.png`) });
        await p.evaluate(() => { $$('.bras', animalEl).forEach(n => gsap.set(n, { rotation: 0 })); gsap.globalTimeline.resume(); }); }
    }
    if (tag === 'paysage') {
      await p.evaluate(() => { game.carnet = [{ a: 'chien', t: 'pansement', r: 5 }, { a: 'chat', t: 'linge', r: -8 }, { a: 'lapin', t: 'calin', r: 0 }, { a: 'cochon', t: 'pince', r: 10 }, { a: 'souris', t: 'bain', r: 3 }]; openCarnet(); });
      await p.waitForTimeout(150); await p.screenshot({ path: path.join(OUT, 'carnet.png') });
      await p.evaluate(() => { closeCarnet(); setFace('content'); }); await p.screenshot({ path: path.join(OUT, 'content.png') });
    }
    await p.close();
  }
  await b.close(); server.close(); console.log('captures :', OUT);
})().catch(e => { console.error(e); process.exit(1); });

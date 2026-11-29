// Joue comme un enfant (tapes et glissés à la souris), pour chaque animal × bobo demandé :
//  - un mauvais outil d'abord → il secoue la tête, l'outil revient sur le plateau, rien de « faux », le bobo est toujours là ;
//  - puis le bon outil (une tape ; une fois sur deux en le glissant sur le doudou) → soin, fête, un tampon de plus
//    dans le carnet, et un nouveau doudou arrive ;
//  - le pansement se pose sur la bonne partie du corps (à moins de 6 % de la taille du doudou de la tache) ;
//  - chevauchements : doudou, plateau, outils et bande du haut ne se touchent pas ; outils ≥ 12 vmin ;
//  - le carnet s'ouvre (un tampon par doudou soigné) et se referme d'une tape.
// node tools/play-check.js [--only chien:coupure,chat] [--size 1280x800,768x1024]. Dernière ligne : VERDICT: OK|FAIL.
const path = require('path'), fs = require('fs'), http = require('http');
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) { console.error('playwright-core manquant'); process.exit(2); }
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ONLY = (opt('--only') || '').split(',').filter(Boolean);
const SIZES = (opt('--size') || '1280x800,768x1024').split(',').map(s => s.split('x').map(Number));
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => fs.existsSync(p));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
const src = fs.readFileSync(path.join(ROOT, 'content.js'), 'utf8');
const ANIMALS = [...src.matchAll(/^\s{2}(\w+):\s*\{ fur:/gm)].map(m => m[1]);
const BOBOS = { coupure: 'pansement', fievre: 'thermometre', triste: 'calin', faim: 'biberon' };
const ZONES = ['patte', 'tete', 'oreille', 'ventre', 'queue'];

const cases = [];
ANIMALS.forEach((a, i) => Object.keys(BOBOS).forEach((b, j) => {
  const z = b === 'coupure' ? ZONES[(i + j) % ZONES.length] : null;
  if (ONLY.length && !ONLY.some(o => { const [oa, ob] = o.split(':'); return (oa === a || oa === '*') && (!ob || ob === b); })) return;
  cases.push({ a, b, z });
}));
// chaque zone au moins une fois sur le pansement
if (!ONLY.length) ZONES.forEach((z, k) => cases.push({ a: ANIMALS[k % ANIMALS.length], b: 'coupure', z }));

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  let bad = 0, played = 0;
  for (const [w, h] of SIZES) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
    await page.evaluate(() => { gsap.globalTimeline.timeScale(20); try { localStorage.clear(); } catch (e) {} });
    const fail = msg => { bad++; console.log(`  ✗ ${w}x${h} ${msg}`); };
    const C = sel => page.evaluate(s => { const n = document.querySelector(s); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
    const tapAt = async (x, y) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up(); };
    const tap = async sel => { const c = await C(sel); if (c) await tapAt(c.x, c.y); return !!c; };
    const dragTo = async (sel, to) => { const c = await C(sel); await page.mouse.move(c.x, c.y); await page.mouse.down();
      for (let k = 1; k <= 8; k++) await page.mouse.move(c.x + (to.x - c.x) * k / 8, c.y + (to.y - c.y) * k / 8); await page.mouse.up(); };
    const S = () => page.evaluate(() => ({ phase: game.phase, round: game.round, animal: game.animal, bobo: game.bobo, zone: game.zone,
      refus: game.refus, carnet: game.carnet.length, boboOp: +getComputedStyle(document.querySelector('#animal g.bobo')).opacity,
      faux: document.querySelectorAll('.faux, .croix, .erreur, .nope').length }));
    const waitSoin = () => page.waitForFunction(() => game.phase === 'soin', null, { timeout: 6000 }).then(() => true).catch(() => false);

    // --- chevauchements et tailles (au repos, un doudou installé)
    await page.evaluate(() => { location.hash = 'a=chien&b=fievre'; });
    await waitSoin();
    const lay = await page.evaluate(() => {
      const R = n => n.getBoundingClientRect();
      const boxes = [['bande', R(document.querySelector('.bar'))], ['doudou', R(document.querySelector('#animal'))], ['plateau', R(document.querySelector('#plateau'))]];
      const vmin = Math.min(innerWidth, innerHeight) / 100, out = [];
      const inter = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) if (inter(boxes[i][1], boxes[j][1])) out.push(`${boxes[i][0]} ∩ ${boxes[j][0]}`);
      document.querySelectorAll('.outil').forEach(o => { const r = R(o); if (Math.min(r.width, r.height) < 12 * vmin) out.push(`outil ${o.dataset.tool} trop petit`);
        if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) out.push(`outil ${o.dataset.tool} hors écran`); });
      const a = R(document.querySelector('#animal')); if (a.top < R(document.querySelector('.bar')).bottom - 1 || a.bottom > innerHeight) out.push('doudou hors de sa case');
      return out;
    });
    lay.forEach(m => fail(`mise en page : ${m}`));

    let k = 0;
    for (const c of cases) {
      k++;
      await page.evaluate(h => { location.hash = h; }, `a=${c.a}&b=${c.b}${c.z ? '&z=' + c.z : ''}&n=${Math.random()}`);
      if (!await waitSoin()) { fail(`${c.a}/${c.b} : le doudou n'est jamais prêt`); continue; }
      const s0 = await S();
      if (s0.animal !== c.a || s0.bobo !== c.b) { fail(`${c.a}/${c.b} : mauvais cas (${s0.animal}/${s0.bobo})`); continue; }
      // 1) un mauvais outil
      const wrong = Object.values(BOBOS).find(t => t !== BOBOS[c.b]);
      await tap(`.outil[data-tool="${wrong}"]`);
      await page.waitForTimeout(150);
      const s1 = await S();
      if (s1.refus !== 1) fail(`${c.a}/${c.b} : le mauvais outil (${wrong}) n'a pas été refusé`);
      if (s1.phase !== 'soin' || s1.boboOp < .9) fail(`${c.a}/${c.b} : après un mauvais outil le bobo devrait rester (phase ${s1.phase})`);
      if (s1.faux) fail(`${c.a}/${c.b} : un élément « faux » est apparu`);
      const back = await page.evaluate(t => gsap.getProperty(document.querySelector(`.outil[data-tool="${t}"]`), 'x'), wrong);
      if (Math.abs(back) > 2) fail(`${c.a}/${c.b} : l'outil refusé n'est pas revenu (x=${back})`);
      // 2) le bon outil : une tape, ou un glisser sur le doudou une fois sur deux
      const tool = BOBOS[c.b];
      if (k % 2) await tap(`.outil[data-tool="${tool}"]`); else await dragTo(`.outil[data-tool="${tool}"]`, await C('#animal'));
      const healed = await page.waitForFunction(r => game.round !== r && game.phase !== 'guerison', s0.round, { timeout: 9000 }).then(() => true).catch(() => false);
      if (!healed) { fail(`${c.a}/${c.b} : pas guéri / pas de doudou suivant (${JSON.stringify(await S())})`); continue; }
      const s2 = await S();
      if (s2.carnet !== s0.carnet + 1) fail(`${c.a}/${c.b} : carnet ${s0.carnet} → ${s2.carnet} (attendu +1)`);
      played++;
    }
    // le pansement tombe sur la bonne partie du corps
    for (const z of ZONES) {
      await page.evaluate(h => { location.hash = h; }, `a=chat&b=coupure&z=${z}&n=${Math.random()}`);
      await waitSoin();
      await tap('.outil[data-tool="pansement"]');
      await page.waitForFunction(() => document.querySelector('#animal g.soins').children.length > 0, null, { timeout: 4000 }).catch(() => {});
      const d = await page.evaluate(() => {
        const p = document.querySelector('#animal g.soins .plaster'); if (!p) return null;
        const [x, y] = ZONES[game.zone](game.animal);
        return Math.hypot(+p.dataset.x - x, +p.dataset.y - y) / 200;
      });
      if (d == null || d > .06) fail(`pansement ${z} : posé à côté (${d})`);
      await page.waitForFunction(() => game.phase === 'soin', null, { timeout: 9000 }).catch(() => {});
    }
    // le carnet
    await tap('#carnet-btn'); await page.waitForTimeout(100);
    const nb = await page.evaluate(() => ({ open: !document.querySelector('#carnet').classList.contains('hidden'),
      stamps: document.querySelectorAll('#carnet .case:not(.vide)').length, n: game.carnet.length }));
    if (!nb.open) fail('le carnet ne s\'ouvre pas');
    if (nb.stamps !== Math.min(nb.n, 24)) fail(`carnet : ${nb.stamps} tampons affichés pour ${nb.n} soins`);
    await tapAt(5, h - 5); await page.waitForTimeout(50);
    if (!await page.evaluate(() => document.querySelector('#carnet').classList.contains('hidden'))) fail('le carnet ne se referme pas');
    errs.forEach(e => fail(`erreur JS : ${e}`));
    await page.close();
  }
  await browser.close(); server.close();
  console.log(`${played} soins joués, ${bad} problème(s)`);
  console.log(`VERDICT: ${bad ? 'FAIL' : 'OK'}`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); console.log('VERDICT: FAIL'); process.exit(1); });

// Joue comme un enfant (tapes et glissés à la souris), pour chaque bobo × niveau où il sort :
//  - bobo caché (niveaux 2-3) : un soin avant d'examiner → il secoue la tête ; un mauvais examen → la bulle « tout va bien »,
//    rien de « faux », l'outil revient, le bobo reste caché ; le bon examen (tape ou glisser) → le bobo est révélé ;
//  - un mauvais soin → refusé, l'outil revient, le bobo reste ; deux soins : le 2e d'abord → refusé (ordre) ;
//  - les bons soins dans l'ordre (tape ou glisser) → guéri, un tampon de plus (avec l'outil principal), un nouveau doudou ;
//  - le pansement se pose sur la bonne partie du corps ; le niveau se choisit aux pastilles et reste gardé ;
//  - mise en page (plateau le plus chargé, niveau 3, et niveaux 1-2) : bande, mallette, doudou, plateau et outils ne se
//    chevauchent pas, outils ≥ 12 vmin et dans l'écran, bouton 👆 ≥ 12 vmin dans la bande ; le carnet s'ouvre et se referme ;
//  - aide : rien ne brille tout seul, après 10 s seul le bouton 👆 bouge, une tape dessus fait briller le bon outil.
// node tools/play-check.js [--only coupure,echarde:2] [--size 1280x800,...] [--layout] (mise en page seule)
// Les parties se jouent à la première taille ; la mise en page à toutes. Dernière ligne : VERDICT: OK|FAIL.
const path = require('path'), fs = require('fs'), http = require('http');
let chromium;
try { ({ chromium } = require('playwright-core')); } catch (e) { console.error('playwright-core manquant'); process.exit(2); }
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ONLY = (opt('--only') || '').split(',').filter(Boolean);
const LAYOUT_ONLY = args.includes('--layout');
const SIZES = (opt('--size') || '1280x800,768x1024,1024x768,800x1280,1366x768,1920x1080,360x640,390x844,412x915,640x360,844x390').split(',').map(s => s.split('x').map(Number));
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => fs.existsSync(p));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  let bad = 0, played = 0;
  const base = `http://127.0.0.1:${server.address().port}/index.html`;
  for (const [si, [w, h]] of SIZES.entries()) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto(base);
    await page.evaluate(() => { gsap.globalTimeline.timeScale(20); try { localStorage.clear(); } catch (e) {} });
    const fail = msg => { bad++; console.log(`  ✗ ${w}x${h} ${msg}`); };
    const C = sel => page.evaluate(s => { const n = document.querySelector(s); if (!n) return null; const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
    const tapAt = async (x, y) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up(); };
    const tap = async sel => { const c = await C(sel); if (c) await tapAt(c.x, c.y); return !!c; };
    const dragTo = async (sel, to) => { const c = await C(sel); await page.mouse.move(c.x, c.y); await page.mouse.down();
      for (let k = 1; k <= 8; k++) await page.mouse.move(c.x + (to.x - c.x) * k / 8, c.y + (to.y - c.y) * k / 8); await page.mouse.up(); };
    const use = async (tool, byDrag) => byDrag ? dragTo(`.outil[data-tool="${tool}"]`, await C('#animal')) : tap(`.outil[data-tool="${tool}"]`);
    const S = () => page.evaluate(() => ({ phase: game.phase, round: game.round, animal: game.animal, bobo: game.bobo, zone: game.zone, level: game.level,
      hidden: game.hidden, revealed: game.revealed, step: game.step, soins: game.soins, refus: game.refus, vus: game.vus,
      carnet: game.carnet.length, last: (game.carnet[game.carnet.length - 1] || {}).t,
      boboOp: +getComputedStyle(document.querySelector('#animal .calque-bobo')).opacity, // le bobo et ses calques animés
      tray: [...document.querySelectorAll('#plateau .outil')].map(n => n.dataset.tool),
      faux: document.querySelectorAll('.faux, .croix, .erreur, .nope').length }));
    const waitFor = (fn, arg, t = 8000) => page.waitForFunction(fn, arg, { timeout: t }).then(() => true).catch(() => false);
    const waitReady = () => waitFor(() => game.phase === 'soin' || game.phase === 'examen');
    const go = h => page.evaluate(hh => { location.hash = hh; }, `${h}&r=${Math.random()}`);
    const xOf = t => page.evaluate(t => gsap.getProperty(document.querySelector(`.outil[data-tool="${t}"]`), 'x'), t);

    // --- aide (première taille) : rien ne brille tout seul ; après 10 s seul le bouton 👆 bouge ; une tape dessus = le bon outil brille
    if (si === 0) {
      await go('a=chien&b=coupure&n=1');
      if (!await waitReady()) fail('aide : le doudou n\'est jamais prêt');
      else {
        await page.evaluate(() => { gsap.globalTimeline.timeScale(20); });
        await page.waitForTimeout(1000);   // 10 s à ×20 = 0,5 s
        const pre = await page.evaluate(() => ({ nudge: !!document.querySelector('.bar .tk-help.tk-nudge'), aide: document.querySelectorAll('.outil.aide').length }));
        if (!pre.nudge) fail('aide : le bouton 👆 ne bouge pas après 10 s');
        if (pre.aide) fail('aide : un outil brille tout seul');
        await page.click('.bar .tk-help', { force: true }); await page.waitForTimeout(150);
        const post = await page.evaluate(() => ({ nudge: !!document.querySelector('.bar .tk-help.tk-nudge'), ok: !!document.querySelector(`.outil.aide[data-tool="${game.soins[game.step]}"]`) }));
        if (!post.ok) fail('aide : le bon outil ne brille pas après la tape sur 👆');
        if (post.nudge) fail('aide : le bouton bouge encore après la tape');
      }
    }
    // --- mise en page : plateau le plus chargé (niveau 3, deux soins), puis niveaux 2 et 1
    for (const [lv, b] of [[3, 'coupure'], [2, 'echarde'], [1, 'triste']]) {
      await go(`a=chien&b=${b}&n=${lv}`);
      if (!await waitReady()) { fail(`mise en page n${lv} : le doudou n'est jamais prêt`); continue; }
      const lay = await page.evaluate(() => {
        const R = n => n.getBoundingClientRect(), vis = n => n && getComputedStyle(n).display !== 'none';
        const boxes = [['bande', R(document.querySelector('.bar'))], ['doudou', R(document.querySelector('#animal'))], ['plateau', R(document.querySelector('#plateau'))]];
        const mal = document.querySelector('#mallette'); if (vis(mal)) boxes.push(['mallette', R(mal)]);
        const vmin = Math.min(innerWidth, innerHeight) / 100, out = [];
        const inter = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        const inside = (a, b) => a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
        for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) if (inter(boxes[i][1], boxes[j][1])) out.push(`${boxes[i][0]} ∩ ${boxes[j][0]}`);
        const tools = [...document.querySelectorAll('.outil')].filter(o => vis(o.parentElement));
        tools.forEach((o, i) => { const r = R(o), box = R(o.parentElement);
          if (Math.min(r.width, r.height) < 12 * vmin) out.push(`outil ${o.dataset.tool} trop petit (${(Math.min(r.width, r.height) / vmin).toFixed(1)} vmin)`);
          if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) out.push(`outil ${o.dataset.tool} hors écran`);
          if (!inside(r, box)) out.push(`outil ${o.dataset.tool} déborde de sa case`);
          tools.slice(i + 1).forEach(p => { if (inter(r, R(p))) out.push(`outils ${o.dataset.tool} ∩ ${p.dataset.tool}`); }); });
        document.querySelectorAll('.tk-help').forEach(e => e.style.animation = 'none');   // dandinement du bouton d'aide : mesurer au repos
        document.querySelectorAll('.bar .niveau, #carnet-btn, .bar .tk-btn').forEach(n => { if (!inside(R(n), R(document.querySelector('.bar')))) out.push('bouton hors de la bande'); });
        const hb = document.querySelector('.bar .tk-help'); if (!hb || Math.min(R(hb).width, R(hb).height) < 12 * vmin - 1) out.push('bouton 👆 absent ou < 12 vmin');
        const de = document.documentElement; if (de.scrollWidth > innerWidth + 1 || de.scrollHeight > innerHeight + 1) out.push(`la page défile (${de.scrollWidth}x${de.scrollHeight})`);
        document.querySelectorAll('.bar .niveau, #carnet-btn, .bar .tk-btn, .outil').forEach(n => { if (vis(n.parentElement) && Math.min(R(n).width, R(n).height) < 44 - .5) out.push(`cible < 44 px (${n.dataset.tool || n.className})`); });
        const tz = R(document.querySelector('.table-zone')), an = R(document.querySelector('#animal'));
        if (an.left < tz.left - 1 || an.right > tz.right + 1 || an.top < tz.top - 1) out.push('le doudou déborde de sa case');
        const a = R(document.querySelector('#animal')); if (a.left < 0 || a.right > innerWidth) out.push('doudou coupé sur le côté'); if (a.top < R(document.querySelector('.bar')).bottom - 1 || a.bottom > innerHeight) out.push('doudou hors de sa case');
        return { out, n: tools.length };
      });
      lay.out.forEach(m => fail(`mise en page n${lv} : ${m}`));
      if (lv === 1) {   // glisser le bon outil jusqu'au doudou marche à cette taille
        await dragTo('.outil[data-tool="calin"]', await C('#animal'));
        if (!await waitFor(() => game.phase !== 'soin' && game.phase !== 'examen', null, 3000)) fail('glisser le câlin sur le doudou ne fait rien');
      }
      if (lv === 3 && lay.n < 10) fail(`mise en page n3 : ${lay.n} outils (attendu 6 soins + 4 examens)`);
    }
    // rotation (portrait → paysage) : tout se recalcule (CSS), rien ne déborde, le glisser marche encore
    if (h > w) {
      await go('a=chat&b=triste&n=3'); await waitReady();
      await page.setViewportSize({ width: h, height: w }); await page.waitForTimeout(150);
      const rot = await page.evaluate(() => { const R = n => n.getBoundingClientRect(), out = [];
        document.querySelectorAll('.outil, #animal, #carnet-btn').forEach(n => { const r = R(n); if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(n.dataset.tool || n.id); });
        return out; });
      rot.forEach(m => fail(`après rotation : ${m} hors écran`));
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(100);
    }
    if (si > 0 || LAYOUT_ONLY) { errs.forEach(e => fail(`erreur JS : ${e}`)); await page.close(); continue; }

    // --- les cas : chaque bobo à chaque niveau où il sort
    const data = await page.evaluate(() => ({ animals: Object.keys(ANIMALS), bobos: BOBOS, levels: Object.keys(LEVELS).map(Number), pools: Object.keys(LEVELS).map(n => poolFor(+n)), exams: Object.keys(EXAMS), zones: BOBOS.coupure.zones }));
    const cases = [];
    let k = 0;
    data.levels.forEach((lv, li) => data.pools[li].forEach(b => {
      if (ONLY.length && !ONLY.some(o => { const [ob, on] = o.split(':'); return ob === b && (!on || +on === lv); })) return;
      const B = data.bobos[b]; k++;
      cases.push({ lv, b, a: data.animals[k % data.animals.length], z: B.zones ? B.zones[k % B.zones.length] : null, B });
    }));
    k = 0;
    for (const c of cases) {
      k++;
      const tag = `n${c.lv} ${c.a}/${c.b}${c.z ? '/' + c.z : ''}`;
      await go(`a=${c.a}&b=${c.b}${c.z ? '&z=' + c.z : ''}&n=${c.lv}`);
      if (!await waitReady()) { fail(`${tag} : le doudou n'est jamais prêt`); continue; }
      let s = await S();
      const s0 = s;
      if (s.animal !== c.a || s.bobo !== c.b || s.level !== c.lv) { fail(`${tag} : mauvais cas (${s.level} ${s.animal}/${s.bobo})`); continue; }
      const hidden = c.lv >= 2 && !!c.B.exam;
      if (s.hidden !== hidden) fail(`${tag} : caché=${s.hidden}, attendu ${hidden}`);
      const main = c.B.main || c.B.soins[0], soins = c.lv === 3 ? c.B.soins : [main];
      if (JSON.stringify(s.soins) !== JSON.stringify(soins)) fail(`${tag} : soins ${s.soins} (attendu ${soins})`);
      if (!soins.every(t => s.tray.includes(t))) fail(`${tag} : un soin manque au plateau (${s.tray})`);
      if (hidden) {
        // un soin avant d'examiner : il secoue la tête
        await use(main, false); await page.waitForTimeout(120);
        s = await S();
        if (s.refus !== 1 || s.phase !== 'examen') fail(`${tag} : soigner avant d'examiner devrait être refusé (refus ${s.refus}, ${s.phase})`);
        // un mauvais examen : tout va bien, l'outil revient, le bobo reste caché
        const wrongExam = data.exams.find(t => !c.B.exam[t]);
        await use(wrongExam, k % 2 === 0);
        if (!await waitFor(() => game.phase === 'examine')) fail(`${tag} : l'examen ${wrongExam} ne se lance pas`);
        if (!await waitFor(() => game.phase === 'examen')) { fail(`${tag} : après l'examen ${wrongExam}, on n'est pas revenu`); continue; }
        await page.waitForTimeout(150);
        s = await S();
        if (s.vus !== 1 || s.revealed) fail(`${tag} : mauvais examen ${wrongExam} : vus ${s.vus}, révélé ${s.revealed}`);
        if (s.faux) fail(`${tag} : un élément « faux » est apparu`);
        if (Math.abs(await xOf(wrongExam)) > 2) fail(`${tag} : l'outil d'examen ${wrongExam} n'est pas revenu`);
        if (!await page.evaluate(t => !document.querySelector(`.outil[data-tool="${t}"]`).classList.contains('utilise'), wrongExam)) fail(`${tag} : ${wrongExam} reste grisé`);
        // le bon examen
        const exam = Object.keys(c.B.exam)[k % Object.keys(c.B.exam).length];
        await use(exam, k % 2 === 1);
        if (!await waitFor(() => game.phase === 'soin' && game.revealed)) { fail(`${tag} : l'examen ${exam} ne révèle pas le bobo (${JSON.stringify(await S())})`); continue; }
        await page.waitForTimeout(100);
        s = await S();
        if (s.boboOp < .9) fail(`${tag} : bobo révélé mais invisible`);
      }
      // un mauvais soin : refusé, l'outil revient, le bobo reste
      const refus0 = s.refus;
      const wrong = s.tray.find(t => !soins.includes(t));
      await use(wrong, k % 3 === 0);
      await page.waitForTimeout(150);
      s = await S();
      if (s.refus !== refus0 + 1) fail(`${tag} : le mauvais soin (${wrong}) n'a pas été refusé`);
      if (s.phase !== 'soin' || s.boboOp < .9) fail(`${tag} : après un mauvais soin le bobo devrait rester (${s.phase}, ${s.boboOp})`);
      if (s.faux) fail(`${tag} : un élément « faux » est apparu`);
      await page.waitForTimeout(300);
      if (Math.abs(await xOf(wrong)) > 2) fail(`${tag} : l'outil refusé ${wrong} n'est pas revenu`);
      // deux soins : le deuxième d'abord → refusé
      if (soins.length > 1) {
        await use(soins[1], false); await page.waitForTimeout(120);
        s = await S();
        if (s.refus !== refus0 + 2 || s.step !== 0 || s.phase !== 'soin') fail(`${tag} : ${soins[1]} avant ${soins[0]} aurait dû être refusé`);
      }
      // les bons soins, dans l'ordre
      let ok = true;
      for (let i = 0; i < soins.length; i++) {
        await use(soins[i], (k + i) % 2 === 1);
        const last = i === soins.length - 1;
        const fine = last ? await waitFor(r => game.round !== r && game.phase !== 'guerison', s0.round, 12000)
          : await waitFor(n => game.phase === 'soin' && game.step === n, i + 1);
        if (!fine) { ok = false; fail(`${tag} : soin ${soins[i]} bloqué (${JSON.stringify(await S())})`); break; }
        if (!last && (await S()).boboOp > .7) fail(`${tag} : après ${soins[i]}, rien n'a changé sur le bobo`);
      }
      if (!ok) continue;
      s = await S();
      if (s.carnet !== s0.carnet + 1) fail(`${tag} : carnet ${s0.carnet} → ${s.carnet} (attendu +1)`);
      if (s.last !== main) fail(`${tag} : tampon avec ${s.last} (attendu ${main})`);
      played++;
    }

    // le pansement tombe sur la bonne partie du corps
    if (!ONLY.length || ONLY.some(o => o.startsWith('coupure'))) for (const z of data.zones) {
      await go(`a=chat&b=coupure&z=${z}&n=1`);
      await waitReady();
      await tap('.outil[data-tool="pansement"]');
      await waitFor(() => document.querySelector('#animal g.soins .plaster'), null, 4000);
      const d = await page.evaluate(() => {
        const p = document.querySelector('#animal g.soins .plaster'); if (!p) return null;
        const [x, y] = ZONES[game.zone](game.animal);
        return Math.hypot(+p.dataset.x - x, +p.dataset.y - y) / 200;
      });
      if (d == null || d > .06) fail(`pansement ${z} : posé à côté (${d})`);
      await waitFor(() => game.phase === 'soin', null, 9000);
    }

    // le niveau : une tape sur une pastille, gardé sur la tablette
    await go('a=chien&b=triste&n=1'); await waitReady();
    await page.evaluate(() => { history.replaceState(null, '', location.pathname); });
    await tap('.niveau[data-n="2"]');
    const lvOk = await waitFor(() => game.level === 2 && (game.phase === 'examen' || game.phase === 'soin') && localStorage.getItem('veto.niveau') === '2'
      && document.querySelector('.niveau[data-n="2"]').classList.contains('on') && document.body.classList.contains('examen'));
    if (!lvOk) fail('la pastille du niveau 2 ne change pas de niveau');
    else if (!await page.evaluate(() => game.hidden)) fail('niveau 2 : le doudou devrait avoir un bobo à examiner');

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
  console.log(`${played} doudous soignés, ${bad} problème(s)`);
  console.log(`VERDICT: ${bad ? 'FAIL' : 'OK'}`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); console.log('VERDICT: FAIL'); process.exit(1); });

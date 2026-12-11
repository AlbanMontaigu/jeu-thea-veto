/* ====== Le vétérinaire des doudous : moteur ======
   Un doudou arrive avec un bobo (visible au niveau 1, sinon un indice : on l'examine avec la mallette pour le révéler).
   On choisit les bons soins sur le plateau, dans l'ordre (une tape, ou glisser sur lui) : chaque soin se joue (CURES),
   puis il sourit, danse, fait son cri, laisse un tampon dans le carnet, s'en va.
   Mauvais outil : il secoue gentiment la tête, l'outil revient. Mauvais examen : la bulle montre « tout va bien ». Jamais de « faux ».
   Pile (docs/FRAMEWORK.md § 2, 6) : GSAP (Draggable, timelines, delayedCall), Howler, canvas-confetti. */
gsap.registerPlugin(Draggable, MotionPathPlugin);
gsap.defaults({ overwrite: 'auto' });

/* ====== Raccourcis ====== */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const centerOf = node => { const r = node.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const VM = () => Math.min(innerWidth, innerHeight) / 100;
const vm = n => n * VM();
const hitTest = (x, y, target, pad = 30) => {
  const r = target.getBoundingClientRect();
  return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad;
};
const fx = $('#fx'), animalEl = $('#animal'), plateauEl = $('#plateau'), malletteEl = $('#mallette'), carnetBtn = $('#carnet-btn'),
  carnetEl = $('#carnet'), compteEl = $('#carnet-compte');

/* ====== Portée d'une manche (gsap.context, FRAMEWORK § 6.8) ====== */
const Scope = {
  ctx: gsap.context(() => {}),
  reset() { this.ctx.revert(); this.ctx = gsap.context(() => {}); fx.replaceChildren(); },
  run(fn) { let r; this.ctx.add(() => { r = fn(); }); return r; },
  bind(fn) {
    const c = this.ctx, scope = this;
    return function (...a) { if (c !== scope.ctx) return; let r; c.add(() => { r = fn.apply(this, a); }); return r; };
  },
};
const later = (s, fn) => Scope.run(() => gsap.delayedCall(s, Scope.bind(fn)));

const pop = node => Scope.run(() => gsap.fromTo(node, { scale: .6 }, { scale: 1, duration: .35, ease: 'back.out(3)', data: 'pop' }));
const bump = node => Scope.run(() =>
  gsap.to(node, { keyframes: { rotation: [0, -6, 6, 0], scale: [1, 1.04, 1.04, 1] }, duration: .45, data: 'pop' }));

const SPARK_COLORS = ['#ffd23f', '#ff8fb1', '#7ed4ff', '#9be38a', '#ffb703'];
function burst(x, y, html, n = 8, size = 5) {
  Scope.run(() => {
    for (let i = 0; i < n; i++) {
      const s = el('div', 'spark', typeof html === 'function' ? html(i) : html); fx.appendChild(s);
      s.style.width = s.style.height = size + 'vmin';
      const a = (i / n) * Math.PI * 2, d = rand(vm(8), vm(18));
      gsap.fromTo(s, { x, y, xPercent: -50, yPercent: -50 },
        { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, scale: .3, rotation: rand(-90, 90), opacity: 0, duration: .9, ease: 'power2.out', onComplete: () => s.remove() });
    }
  });
}
const sparkle = (x, y, n = 8) => burst(x, y, () => STAR(pick(SPARK_COLORS)), n, 4);
function party() {
  if (typeof confetti !== 'function') return;
  const opts = { particleCount: 60, spread: 75, startVelocity: 50, disableForReducedMotion: true,
    colors: ['#ff5c93', '#ffd23f', '#2ec4b6', '#8e6bff', '#ff9f1c', '#6ad35a', '#4fb8ee'] };
  confetti({ ...opts, angle: 60, origin: { x: 0, y: .8 } });
  confetti({ ...opts, angle: 120, origin: { x: 1, y: .8 } });
}

/* Fait voler un dessin en arc. .then(fn) : fn à l'arrivée, jamais si la manche a changé. */
function fly(html, from, to, { size = 16, dur = .55, endScale = 1, keep = false } = {}) {
  const f = el('div', 'flyer', html); fx.appendChild(f);
  f.style.width = f.style.height = size + 'vmin';
  const arrive = [];
  const lift = -Math.min(vm(25), Math.abs(to.x - from.x) * 0.3 + vm(6));
  Scope.run(() => {
    gsap.set(f, { x: from.x, y: from.y, xPercent: -50, yPercent: -50 });
    gsap.timeline({ onComplete: () => { if (!keep) f.remove(); arrive.forEach(fn => fn(f)); } })
      .to(f, { duration: dur, ease: 'power1.inOut', motionPath: { path: [{ x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) + lift }, to], curviness: 1 } }, 0)
      .to(f, { duration: dur, keyframes: { scale: [1, 1.1, endScale], rotation: [0, -10, 0] } }, 0);
  });
  return { then(fn) { arrive.push(Scope.bind(fn)); } };
}

/* Prendre un outil : une tape suffit, le glisser jusqu'au doudou marche aussi.
   Lâché ailleurs : il revient à sa place, sans punition. */
function drag(node, { target, onDrop }) {
  const back = () => gsap.to(node, { x: 0, y: 0, scale: 1, duration: .35, ease: 'back.out(2)' });
  const drop = () => { gsap.set(node, { x: 0, y: 0, scale: 1 }); if (onDrop() === false) { back(); bump(node); } };
  return Draggable.create(node, {
    type: 'x,y', zIndexBoost: true, minimumMovement: 12,
    onPress: () => gsap.to(node, { scale: 1.12, duration: .1 }),
    onRelease: function () { if (!this.isDragging) gsap.to(node, { scale: 1, duration: .15 }); },
    onClick: drop,
    onDragEnd: function () { if (hitTest(this.pointerX, this.pointerY, target())) drop(); else back(); },
  })[0];
}

/* ====== Sons : bruitages et cris (fabriqués par tools/make-sounds.py), le jeu se comprend sans ====== */
const SND = {};
function sound(n) {
  try { if (!SND[n]) SND[n] = new Howl({ src: [`sounds/${n}.wav`], volume: .6 }); SND[n].play(); } catch (e) { /* sans son, tant pis */ }
}

/* ====== État ====== */
const game = {
  phase: 'arrive',   // arrive | examen (il faut examiner) | examine | soin | guerison | fete | depart
  level: 1,          // 1, 2, 3 (LEVELS) ; gardé sur la tablette, #n=2 le force
  animal: null, bobo: null, zone: null,
  hidden: false,     // bobo caché : il montre un indice, il faut l'examiner (niveaux 2 et 3)
  revealed: false,   // l'examen l'a montré
  soins: [], step: 0, // soins à faire dans l'ordre, et où on en est
  round: 0, lastAnimal: null, lastBobo: null,
  carnet: [],        // [{a, t}] tampons gardés sur la tablette
  refus: 0,          // soins refusés cette manche (pour les tests)
  vus: 0,            // examens qui n'ont rien trouvé cette manche (pour les tests)
  forced: null,      // #a=chien&b=coupure&z=patte
};
const svgEl = () => $('svg', animalEl);
const layer = n => $(`g.${n}`, animalEl);
const boboEl = () => $('.calque-bobo', animalEl); // le bobo et ses boucles (calques HTML) : ce qu'on pâlit ou grossit
// point du dessin → transform-origin d'un élément HTML qui couvre la boîte b ([x, y, l, h] dans le repère du dessin)
const VB = s => s.getAttribute('viewBox').split(' ').map(Number);
const originIn = (b, x, y) => `${(x - b[0]) / b[2] * 100}% ${(y - b[1]) / b[3] * 100}%`;
const NS = 'http://www.w3.org/2000/svg';
function svgLayer(cls, vb) { const n = document.createElementNS(NS, 'svg'); n.setAttribute('class', cls); n.setAttribute('viewBox', vb.join(' ')); return n; }
/* Le doudou en trois calques superposés, au même repère : le corps (figé), le bobo, le dessus (visage, soins posés).
   Le corps, plein de dégradés et de poil, n'est ainsi jamais repeint quand le bobo bouge (FRAMEWORK § 17). */
function calques() {
  const vb = VB(svgEl()), w = el('div', 'calque-bobo'), b = svgLayer('bobo-svg', vb), d = svgLayer('dessus', vb);
  b.append(layer('bobo')); w.append(b); d.append(layer('face'), layer('soins'));
  animalEl.append(w, d);
}
/* point du dessin (repère du SVG) → point de l'écran */
function svgPt(x, y) {
  const s = svgEl(), m = s.getScreenCTM(), p = s.createSVGPoint(); p.x = x; p.y = y;
  const r = p.matrixTransform(m); return { x: r.x, y: r.y };
}
const P = z => ZONES[z](game.animal);
function setFace(state) { layer('face').innerHTML = FACES[state](ANIMALS[game.animal]); }
const restFace = () => game.step > 0 ? 'ok' : 'triste'; // après un premier soin, il va déjà mieux
const mainOf = b => BOBOS[b].main || BOBOS[b].soins[0];
const isLast = () => game.step >= game.soins.length - 1;
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ====== Une manche : un doudou arrive avec son bobo ====== */
// niveau 1 : tous les bobos, visibles ; niveau 2 : ceux qu'on examine ; niveau 3 : ceux qu'on examine ou à deux soins
function poolFor(level) {
  const all = Object.keys(BOBOS);
  if (level === 2) return all.filter(b => BOBOS[b].exam);
  if (level === 3) return all.filter(b => BOBOS[b].exam || BOBOS[b].soins.length > 1);
  return all;
}
function chooseCase() {
  const f = game.forced || {}, L = LEVELS[game.level];
  const animal = ANIMALS[f.a] ? f.a : pick(Object.keys(ANIMALS).filter(a => a !== game.lastAnimal));
  const bobo = BOBOS[f.b] ? f.b : pick(poolFor(game.level).filter(b => b !== game.lastBobo));
  const B = BOBOS[bobo];
  const zone = B.zones ? (B.zones.includes(f.z) ? f.z : pick(B.zones)) : (B.zone || null);
  if (!f.b) game.forced = null; // raccourci « un animal » (#a=chien) : seulement le premier, puis on varie
  return { animal, bobo, zone, hidden: L.exam && !!B.exam, soins: L.all ? B.soins.slice() : [mainOf(bobo)] };
}
// le plateau de ce doudou : ses soins + des leurres, dans l'ordre fixe de TOOLS
function trayFor(soins) {
  const n = Math.max(LEVELS[game.level].tray, soins.length);
  const leurres = shuffle(TOOLS.filter(t => !soins.includes(t))).slice(0, n - soins.length);
  return TOOLS.filter(t => soins.includes(t) || leurres.includes(t));
}

function startRound() {
  Scope.reset(); clearHelp();
  const c = chooseCase();
  Object.assign(game, c, { phase: 'arrive', refus: 0, vus: 0, step: 0, revealed: false });
  game.round++; game.lastAnimal = c.animal; game.lastBobo = c.bobo;
  document.body.classList.toggle('examen', LEVELS[game.level].exam);
  document.body.dataset.niveau = game.level;
  document.body.dataset.bobo = c.bobo;
  buildTray(trayFor(c.soins));
  gsap.set(animalEl, { clearProps: 'all' });
  animalEl.innerHTML = animalSVG(c.animal); calques();
  setFace('triste');
  showBobo(c.hidden ? HINT_ART[BOBOS[c.bobo].hint](c.animal, c.zone) : BOBO_ART[c.bobo](c.animal, c.zone), false);
  // il arrive en sautillant depuis la gauche
  Scope.run(() => {
    gsap.timeline({ onComplete: Scope.bind(ready) })
      .from(animalEl, { x: -innerWidth * .7, duration: 1.1, ease: 'power1.out' }, 0)
      .fromTo(animalEl, { y: 0 }, { y: -vm(4), duration: .18, repeat: 5, yoyo: true, ease: 'power1.out' }, 0);
  });
}

function ready() {
  game.phase = game.hidden ? 'examen' : 'soin';
  animateBobo();
  armHelp();
}

/* Le calque du bobo : l'indice (avant l'examen) ou le bobo lui-même */
function showBobo(html, animate = true) {
  const g = layer('bobo');
  gsap.killTweensOf($$('*', boboEl())); $$('.boucle', boboEl()).forEach(n => n.remove()); g.innerHTML = html;
  if (animate) animateBobo();
}

/* Le bobo bouge un peu pour attirer l'œil (sans clignoter fort).
   Chaque morceau animé part sur son propre calque (un <svg> HTML au même repère, posé sur le bobo) que le navigateur
   anime en boucle (Web Animations : transform/opacity sur le GPU, dessin rastérisé une fois). Une boucle GSAP sur un
   nœud du SVG repeignait le doudou à chaque image (FRAMEWORK § 17). Mêmes mouvements, durées et courbes qu'avant. */
const EASE = { sine: 'cubic-bezier(.37,0,.63,1)', out: 'cubic-bezier(.25,.46,.45,.94)', in: 'cubic-bezier(.55,.085,.68,.53)', none: 'linear' };
// yoyo + repeatDelay de GSAP : aller (d s, courbe e), pause r, retour (courbe inverse), pause r
function allerRetour(de, a, d, r, e) {
  const T = 2 * (d + r), back = e === 'out' ? 'in' : e;
  return [[{ ...de, offset: 0, easing: EASE[e] }, { ...a, offset: d / T }, { ...a, offset: (d + r) / T, easing: EASE[back] },
    { ...de, offset: (2 * d + r) / T }, { ...de, offset: 1 }], T];
}
// kf : images clés dans le repère du dessin (x, y, rotation, scale, opacity) ; o : centre des rotations et échelles (défaut : milieu du morceau)
function boucle(n, kf, { d, e = 'out', yoyo = true, r = 0, delay = 0, o } = {}) {
  const g = layer('bobo'), vb = VB(svgEl()), bb = n.getBBox(), m = 6;
  const box = [bb.x - m, bb.y - m, bb.width + 2 * m, bb.height + 2 * m];
  const op = parseFloat(getComputedStyle(n).opacity); // GSAP remplaçait l'opacité propre du nœud : le calque la compense
  const s = svgLayer('boucle', box), c = o || [bb.x + bb.width / 2, bb.y + bb.height / 2];
  // le calque est rastérisé une fois (will-change) : s'il grossit, on le dessine à sa taille maximale S et l'échelle animée reste ≤ 1 (net au pic)
  const S = Math.max(1, ...kf.map(f => f.scale || 1)), at = [c[0] + (box[0] - c[0]) * S, c[1] + (box[1] - c[1]) * S, box[2] * S, box[3] * S];
  Object.assign(s.style, { left: `${(at[0] - vb[0]) / vb[2] * 100}%`, top: `${(at[1] - vb[1]) / vb[3] * 100}%`,
    width: `${at[2] / vb[2] * 100}%`, height: `${at[3] / vb[3] * 100}%`, transformOrigin: originIn(box, ...c) });
  let into = s; const chain = [];
  for (let p = n.parentNode; p && p !== g; p = p.parentNode) chain.unshift(p);
  chain.forEach(p => { const c = p.cloneNode(false); c.removeAttribute('class'); into.appendChild(c); into = c; }); // fill, stroke… du groupe
  into.appendChild(n); boboEl().appendChild(s);
  const conv = f => {
    const k = { ...f };
    if ('x' in f || 'y' in f) { k.translate = `${(f.x || 0) / at[2] * 100}% ${(f.y || 0) / at[3] * 100}%`; delete k.x; delete k.y; }
    if ('rotation' in f) { k.rotate = f.rotation + 'deg'; delete k.rotation; }
    if ('scale' in f) k.scale = f.scale / S;
    if ('opacity' in f) k.opacity = op > 0 ? Math.min(1, f.opacity / op) : f.opacity;
    return k;
  };
  let frames = kf, dur = d;
  if (yoyo && r) [frames, dur] = allerRetour(kf[0], kf[1], d, r, e);
  else frames = [{ ...kf[0], easing: EASE[e] }, ...kf.slice(1)];
  s.animate(frames.map(conv), { duration: dur * 1000, delay: delay * 1000, iterations: Infinity,
    direction: yoyo && !r ? 'alternate' : 'normal', fill: 'backwards' });
}
const oOf = n => n.dataset.o.split(' ').map(Number);
function animateBobo() {
  const s = layer('bobo'), B = BOBOS[game.bobo];
  $$('.anim-pulse', s).forEach(n => boucle(n, [{ scale: 1 }, { scale: 1.25 }], { d: .6, e: 'sine', o: oOf(n) }));
  $$('.anim-beat', s).forEach(n => boucle(n, [{ scale: 1 }, { scale: 1.3 }], { d: .18, o: oOf(n) }));
  $$('.anim-spin', s).forEach(n => boucle(n, [{ rotation: 0 }, { rotation: 360 }], { d: 3, e: 'none', yoyo: false, o: oOf(n) }));
  $$('.anim-ouch', s).forEach(n => boucle(n, [{ opacity: parseFloat(getComputedStyle(n).opacity) }, { opacity: .25 }], { d: .4 }));
  $$('.anim-scratch', s).forEach(n => boucle(n, [{ x: 0, y: 0 }, { x: 3, y: 4 }], { d: .15 }));
  $$('.anim-shiver', s).forEach(n => boucle(n, [{ x: 0 }, { x: 2.5 }], { d: .06 }));
  // fumée : grossit et s'efface en 0,9 s, puis attend 0,9 s
  $$('.anim-puff circle', s).forEach((n, i) => boucle(n, [{ scale: .3, opacity: 1, x: 0, offset: 0 }, { scale: 1.3, opacity: 0, x: -8, offset: .5 },
    { scale: 1.3, opacity: 0, x: -8, offset: 1 }], { d: 1.8, yoyo: false, delay: i * .15 }));
  $$('.anim-hop .puce', s).forEach((n, i) => boucle(n, [{ y: 0 }, { y: -7 }], { d: .2, r: rand(.2, .8), delay: i * .13 }));
  $$('.anim-tears path', s).forEach((n, i) => boucle(n, [{ y: 0, opacity: 1 }, { y: 22, opacity: 0 }], { d: 1.1, e: 'in', yoyo: false, delay: i * .5 }));
  $$('.anim-sweat path', s).forEach((n, i) => boucle(n, [{ y: 0 }, { y: 6 }], { d: .7, e: 'sine', delay: i * .25 }));
  $$('.anim-cloud', s).forEach(n => boucle(n, [{ x: 0 }, { x: 6 }], { d: 1.4, e: 'sine' }));
  $$('.anim-tummy', s).forEach(n => boucle(n, [{ rotation: 0 }, { rotation: 12 }], { d: .25, r: .8, o: [100, 160] }));
  $$('.anim-bubble', s).forEach(n => boucle(n, [{ y: 0 }, { y: -4 }], { d: 1.2, e: 'sine' }));
  Scope.run(() => { if (B.snd && (B.snd !== 'coeurvite' || game.revealed || !game.hidden)) gsap.delayedCall(.5, Scope.bind(() => sound(B.snd))); });
}

/* ====== Le plateau de soins (choisi pour chaque doudou) et la mallette d'examen (toujours complète) ====== */
function makeTool(t, use) {
  const b = el('div', 'outil', TOOL_ICON[t]); b.dataset.tool = t;
  b.setAttribute('role', 'button'); b.setAttribute('aria-label', t);
  drag(b, { target: () => animalEl, onDrop: () => use(t, b) });
  return b;
}
function buildTray(tools) {
  $$('.outil', plateauEl).forEach(n => { const d = Draggable.get(n); if (d) d.kill(); });
  plateauEl.replaceChildren(...tools.map(t => makeTool(t, useTool)));
  plateauEl.style.setProperty('--cl', tools.length <= 3 ? 1 : 2);                                  // colonnes en paysage
  plateauEl.style.setProperty('--cp', tools.length <= 4 ? tools.length : Math.ceil(tools.length / 2)); // colonnes en portrait
  gsap.fromTo(plateauEl.children, { scale: .5, opacity: 0 }, { scale: 1, opacity: 1, duration: .3, stagger: .05, ease: 'back.out(2)' });
}
function buildMallette() { malletteEl.replaceChildren(...Object.keys(EXAMS).map(t => makeTool(t, examine))); }

function useTool(tool, node) {
  if (game.phase === 'examen') { sound('pop'); refuse(true); return false; } // examiner d'abord
  if (game.phase !== 'soin') return false;
  sound('pop');
  if (tool !== game.soins[game.step]) { refuse(); return false; }              // pas le bon, ou pas dans l'ordre
  game.phase = 'guerison'; clearHelp();
  node.classList.add('utilise');
  const to = svgPt(...CURE_AT[tool]());
  fly(TOOL_ICON[tool], centerOf(node), to, { size: CURE_SIZE[tool] || 16, keep: true }).then(f => CURES[tool](f, to));
  return true;
}

/* Pas le bon soin (ou pas encore) : il secoue gentiment la tête. Pas d'échec.
   examFirst : on n'a pas encore examiné, la mallette sautille pour le montrer. */
function refuse(examFirst = false) {
  game.refus++;
  sound('non');
  setFace('non');
  Scope.run(() => gsap.to(animalEl, { keyframes: { rotation: [0, -5, 5, -4, 4, 0] }, duration: .6, transformOrigin: '50% 90%' }));
  if (examFirst) Scope.run(() => gsap.fromTo($$('.outil', malletteEl), { y: 0 }, { y: -vm(2), duration: .15, yoyo: true, repeat: 1, stagger: .08 }));
  later(.7, () => { if (game.phase === 'soin' || game.phase === 'examen') setFace(restFace()); });
}

/* ====== L'examen : l'outil va sur le doudou, une bulle montre ce qu'on voit (le bobo, ou « tout va bien »), il revient ====== */
const EXAM_FX = {
  loupe: f => gsap.to(f, { keyframes: { rotation: [0, -14, 14, -8, 0], scale: [1, 1.15, 1.15, 1.1, 1] }, duration: 1 }),
  stetho: f => gsap.to(f, { scale: .85, duration: .2, repeat: 3, yoyo: true }),
  lampe: f => gsap.fromTo($('.faisceau', f), { opacity: .3 }, { opacity: 1, duration: .15, repeat: 5, yoyo: true }),
  thermometre: (f, finds) => gsap.timeline().to(f, { rotation: -20, duration: .3 })
    .fromTo($('.mercure', f), { attr: { y: 62, height: 18 } }, { attr: finds ? { y: 24, height: 56 } : { y: 56, height: 24 }, duration: 1 }),
};
const EXAM_SND = { loupe: 'zoom', stetho: 'coeur', lampe: 'clic', thermometre: 'bip' };

function examine(tool, node) {
  if (game.phase !== 'examen' && game.phase !== 'soin') return false;
  sound('pop');
  const B = BOBOS[game.bobo], finds = game.hidden && !!(B.exam && B.exam[tool]);
  const before = game.phase; game.phase = 'examine'; clearHelp();
  node.classList.add('utilise');
  const from = centerOf(node), to = svgPt(...P(finds ? B.exam[tool] : EXAMS[tool].spot));
  fly(TOOL_ICON[tool], from, to, { size: 15, keep: true }).then(f => {
    Scope.run(() => EXAM_FX[tool](f, finds));
    sound(finds && tool === 'stetho' && B.snd ? B.snd : EXAM_SND[tool]);
    const z = zoomBubble(finds ? ZOOM_ART[game.bobo](game.animal, tool) : ZOOM_OK[tool](game.animal), to);
    later(1.8, () => {
      Scope.run(() => {
        gsap.to(z, { scale: 0, opacity: 0, duration: .3, onComplete: () => z.remove() });
        gsap.to(f, { x: from.x, y: from.y, rotation: 0, scale: 1, duration: .45, ease: 'power1.inOut',
          onComplete: () => { f.remove(); node.classList.remove('utilise'); } });
      });
      if (finds && !game.revealed) return reveal();
      if (!finds) game.vus++;
      game.phase = before; armHelp();
    });
  });
  return true;
}

/* La bulle d'examen : un rond grossi, posé au-dessus de l'endroit examiné, dans la case de la table */
let zoomN = 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function zoomBubble(inner, at) {
  const id = 'zc' + (++zoomN);
  const z = el('div', 'zoom', `<svg viewBox="0 0 100 100"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="45"/></clipPath></defs>
    <circle cx="50" cy="50" r="48" fill="#fff"/><g clip-path="url(#${id})">${inner}</g>
    <circle cx="50" cy="50" r="45" fill="none" stroke="#5d6b7a" stroke-width="5"/></svg>`);
  fx.appendChild(z);
  const tz = $('.table-zone').getBoundingClientRect(), size = Math.min(vm(36), tz.width * .7, tz.height * .6);
  z.style.width = z.style.height = size + 'px';
  const x = clamp(at.x + size * .35, tz.left + size / 2, tz.right - size / 2), y = clamp(at.y - size * .6, tz.top + size / 2, tz.bottom - size / 2);
  Scope.run(() => {
    gsap.set(z, { x, y, xPercent: -50, yPercent: -50 });
    gsap.from(z, { x: at.x, y: at.y, scale: .1, duration: .35, ease: 'back.out(1.6)' });
    $$('.z-beat', z).forEach(n => gsap.to(n, { scale: 1.2, duration: .2, repeat: -1, yoyo: true, svgOrigin: n.dataset.o }));
    $$('.z-hop .puce', z).forEach((n, i) => gsap.to(n, { y: -6, duration: .18, repeat: -1, yoyo: true, delay: i * .1 }));
    $$('.z-wave', z).forEach(n => gsap.fromTo(n, { x: 0 }, { x: -(+n.dataset.p || 25), duration: .7, repeat: -1, ease: 'none' }));
    $$('.z-mercure', z).forEach(n => gsap.from(n, { attr: { y: 82, height: 0 }, duration: 1, ease: 'power1.out' }));
  });
  return z;
}

/* Le bon examen : l'indice laisse la place au vrai bobo, on peut soigner */
function reveal() {
  game.revealed = true;
  showBobo(BOBO_ART[game.bobo](game.animal, game.zone));
  // il apparaît d'un petit « pop » (visible tout de suite, même si une image saute)
  Scope.run(() => gsap.from(boboEl(), { scale: .6, transformOrigin: originIn(VB(svgEl()), ...(game.zone ? P(game.zone) : [100, 100])), duration: .4, ease: 'back.out(2)' }));
  const c = svgPt(...(game.zone ? P(game.zone) : [100, 100])); sparkle(c.x, c.y, 6);
  game.phase = 'soin'; armHelp();
}

/* ====== Les soins ====== */
const CURE_AT = {
  desinfectant: () => P(game.zone),
  pansement: () => P(game.zone),
  pince: () => P(game.zone),   // écharde (patte), dard d'abeille (queue)
  glace: () => P(game.zone),
  bandage: () => P('patte'),
  creme: () => P('ventre'),
  linge: () => P('front'),
  sirop: () => P('bouche'),
  cotonTige: () => P('oreille'),
  brosse: () => P('bouche'),
  bain: () => P('ventre'),
  calin: () => [100, 130],
  biberon: () => [104, 102],
  couverture: () => [100, 176],
  tireTique: () => P(game.zone),
  coupeOngles: () => [80, 220],
  lime: () => [80, 220],
  baume: () => P(game.zone),
  apresoleil: () => P('tete'),
  serum: () => P('nez'),
  mouchoir: () => P('nez'),
  collyre: () => [80, 50],
  lunettes: () => [100, 70],
  shampoing: () => [100, 30],
  peigne: () => [100, 34],
  eau: () => [104, 102],
  tasse: () => [104, 102],
  bouillotte: () => P('ventre'),
  echarpe: () => P('cou'),
  chapeau: () => [100, 20],
};
const CURE_SIZE = { calin: 18, couverture: 20, chapeau: 18, echarpe: 18, lunettes: 15 };

// le bobo s'efface ; si un autre soin doit suivre, il pâlit seulement
function healBobo(dur = .6) {
  Scope.run(() => gsap.to(boboEl(), { opacity: isLast() ? 0 : .45, duration: dur }));
}
// fin d'un soin : le suivant, ou la fête
function done() {
  if (isLast()) return happy();
  // le bobo est pâli quoi qu'il arrive au soin suivant (une image sautée ne doit pas le laisser vif)
  const b = boboEl(); if (+gsap.getProperty(b, 'opacity') > .45) { gsap.killTweensOf(b, 'opacity'); gsap.set(b, { opacity: .45 }); }
  game.step++; game.phase = 'soin';
  $$('.outil.utilise', plateauEl).forEach(n => n.classList.remove('utilise'));
  setFace(restFace()); armHelp();
}
// trois Z qui montent : il fait dodo
function zzz() {
  const c = svgPt(140, 30);
  Scope.run(() => [0, 1, 2].forEach(i => {
    const z = el('div', 'spark', ZZZ('#7e57c2')); fx.appendChild(z);
    z.style.width = z.style.height = (4 + i * 1.5) + 'vmin';
    gsap.fromTo(z, { x: c.x, y: c.y, xPercent: -50, yPercent: -50, opacity: 0 },
      { x: c.x + vm(4 + i * 3), y: c.y - vm(8 + i * 5), opacity: 1, duration: .7, delay: i * .4, ease: 'power1.out',
        onComplete: () => gsap.to(z, { opacity: 0, duration: .3, onComplete: () => z.remove() }) });
  }));
}
/* Deux formes de soin partagées par les soins ajoutés le 29/11 :
   geste : l'outil fait son geste sur place (move), le bobo s'efface (ou pâlit s'il reste un soin), étincelles ;
   pose  : l'outil se pose et reste sur le doudou (lunettes, chapeau, écharpe, bouillotte). */
function geste(f, to, move, { snd = 'scratch', fx, face = 'ok', off } = {}) {
  sound(snd);
  Scope.run(() => fadeOut(gsap.timeline()
    .add(move(f))
    .add(() => { if (fx) fx(to); if (off) off(); healBobo(.5); setFace(face); }, '-=.3'), f)
    .add(() => sparkle(to.x, to.y, 6))
    .add(Scope.bind(done), '+=.25'));
}
function pose(f, to, html, { snd = 'pop', from = { y: -20 } } = {}) {
  f.remove();
  layer('soins').insertAdjacentHTML('beforeend', html);
  const n = layer('soins').lastElementChild;
  sound(snd);
  Scope.run(() => gsap.timeline()
    .from(n, { ...from, opacity: 0, duration: .4, ease: 'back.out(2)' })
    .add(() => { healBobo(.5); sparkle(to.x, to.y, 6); setFace('ok'); })
    .add(Scope.bind(done), '+=.6'));
}
const shake = (f, x, n = 7, d = .12) => gsap.to(f, { x: '+=' + vm(x), duration: d, repeat: n, yoyo: true, ease: 'sine.inOut' });
const drink = f => gsap.timeline().to(f, { rotation: 55, duration: .35 }).to($('.liquide', f), { attr: { height: 4 }, duration: 1.2, ease: 'none' });
const pull = (f, what) => gsap.timeline()
  .to(f, { rotation: '+=360', duration: .7, ease: 'power1.inOut' })
  .add(() => setFace('aie'))
  .to([f, what], { x: '+=' + vm(6), y: '-=' + vm(6), duration: .35, ease: 'power2.in' })
  .to(what, { opacity: 0, duration: .2 });

const fadeOut = (tl, f) => tl.to(f, { opacity: 0, scale: .6, duration: .25, onComplete: () => f.remove() });

const CURES = {
  desinfectant(f, to) {
    sound('spray');
    Scope.run(() => fadeOut(gsap.timeline()
      .to(f, { rotation: -25, duration: .2 })
      .add(() => { burst(to.x, to.y, BUBBLE, 10, 4); setFace('aie'); healBobo(.5); })
      .to(f, { x: '+=' + vm(1.5), duration: .08, repeat: 5, yoyo: true }), f)
      .add(() => setFace('ok'), '+=.2')
      .add(Scope.bind(done), '+=.3'));
  },
  pansement(f, to) {
    f.remove();
    const [x, y] = P(game.zone);
    layer('soins').insertAdjacentHTML('beforeend', PLASTER(x, y));
    const p = layer('soins').lastElementChild;
    sound('scratch');
    Scope.run(() => gsap.from(p, { scale: 2.2, opacity: 0, duration: .35, ease: 'back.out(2)', svgOrigin: `${x} ${y}` }));
    healBobo(.3);
    sparkle(to.x, to.y, 6);
    later(.6, done);
  },
  pince(f, to) {
    const e = $('.echarde', boboEl()) || {};
    Scope.run(() => fadeOut(gsap.timeline()
      .to(f, { scale: .85, duration: .15 })
      .add(() => setFace('aie'))
      .to(f, { x: '+=' + vm(6), y: '-=' + vm(6), duration: .35, ease: 'power2.in' }, '+=.2')
      .to(e, { x: 30, y: -30, opacity: 0, duration: .35, ease: 'power2.in' }, '<')
      .add(() => { sound('pop'); sparkle(to.x, to.y, 6); healBobo(.4); setFace('ok'); }), f)
      .add(Scope.bind(done), '+=.3'));
  },
  glace(f, to) {
    sound('glace');
    Scope.run(() => fadeOut(gsap.timeline()
      .to(f, { scale: .8, duration: .2 })
      .add(() => burst(to.x, to.y, SNOW, 7, 3.5))
      .to(boboEl(), { scale: isLast() ? .5 : .75, transformOrigin: originIn(VB(svgEl()), ...CURE_AT.glace()), duration: 1, ease: 'power1.inOut' })
      .add(() => healBobo(.5), '<.4'), f)
      .add(Scope.bind(done), '+=.2'));
  },
  bandage(f, to) {
    const [x, y] = P('patte');
    layer('soins').insertAdjacentHTML('beforeend', BANDAGE(x, y - 4));
    const tours = $$('.tour', layer('soins').lastElementChild);
    sound('scratch');
    Scope.run(() => fadeOut(gsap.timeline()
      .to(f, { rotation: 720, duration: 1.2, ease: 'power1.inOut' })
      .from(tours, { scaleX: 0, transformOrigin: '0% 50%', duration: .25, stagger: .28 }, 0)
      .add(() => { healBobo(.4); sparkle(to.x, to.y, 6); }), f)
      .add(Scope.bind(done), '+=.3'));
  },
  creme(f, to) {
    const [x, y] = CURE_AT.creme();
    layer('soins').insertAdjacentHTML('beforeend', `<ellipse class="creme-trace" cx="${x}" cy="${y - 10}" rx="34" ry="28" fill="#fff" opacity="0"/>`);
    const t = layer('soins').lastElementChild;
    sound('scratch');
    Scope.run(() => fadeOut(gsap.timeline()
      .to(f, { x: '+=' + vm(5), rotation: 15, duration: .18, repeat: 7, yoyo: true, ease: 'sine.inOut' })
      .to(t, { opacity: .75, duration: .6 }, 0)
      .add(() => healBobo(.6), '<.6'), f)
      .to(t, { opacity: 0, duration: .6 })
      .add(() => sparkle(to.x, to.y, 6))
      .add(Scope.bind(done)));
  },
  linge(f, to) {
    f.remove();
    const [x, y] = CURE_AT.linge(), last = isLast();
    layer('soins').insertAdjacentHTML('beforeend', LINGE(x, y));
    const l = layer('soins').lastElementChild;
    sound('glace');
    Scope.run(() => gsap.timeline()
      .from(l, { y: -20, opacity: 0, duration: .35, ease: 'back.out(2)' })
      .add(() => { healBobo(1); burst(to.x, to.y, SNOW, 6, 3); })
      .add(() => { if (last) { setFace('dodo'); sound('dodo'); zzz(); } else setFace('ok'); }, '+=.4')
      .add(Scope.bind(done), last ? '+=1.8' : '+=.4'));
  },
  sirop(f) {
    const s = $('.sirop', f);
    sound('gloup');
    Scope.run(() => fadeOut(gsap.timeline()
      .to(f, { rotation: -50, duration: .35 })
      .to(s, { scale: 0, transformOrigin: '50% 50%', duration: 1, ease: 'none' })
      .add(() => healBobo(.6), '<.4'), f)
      .add(Scope.bind(done)));
  },
  cotonTige(f, to) {
    sound('scratch');
    Scope.run(() => fadeOut(gsap.timeline()
      .to(f, { rotation: 25, duration: .15, repeat: 7, yoyo: true })
      .add(() => healBobo(.6), '<.5'), f)
      .add(() => sparkle(to.x, to.y, 6))
      .add(Scope.bind(done)));
  },
  brosse(f, to) {
    sound('scratch');
    Scope.run(() => fadeOut(gsap.timeline()
      .to(f, { x: '+=' + vm(3), duration: .12, repeat: 9, yoyo: true })
      .add(() => burst(to.x, to.y, BUBBLE, 6, 3), '<.3')
      .add(() => healBobo(.6), '<.6'), f)
      .add(() => sparkle(to.x, to.y, 8))
      .add(Scope.bind(done)));
  },
  bain(f, to) {
    const c = centerOf(animalEl);
    sound('bulles');
    Scope.run(() => fadeOut(gsap.timeline()
      .to(f, { rotation: -20, duration: .3 })
      .add(() => [0, .3, .6].forEach(d => later(d, () => burst(c.x + rand(-vm(8), vm(8)), c.y + rand(-vm(6), vm(10)), BUBBLE, 8, rand(4, 7)))))
      .to($$('.puce', boboEl()), { y: -60, x: () => rand(-40, 40), opacity: 0, duration: .8, stagger: .1, ease: 'power1.in' }, '+=.2')
      .add(() => healBobo(.5)), f)
      .add(Scope.bind(done), '+=.2'));
  },
  calin(f, to) {
    sound('calin');
    Scope.run(() => gsap.timeline()
      .to(f, { scale: 2.4, opacity: .85, duration: .5, ease: 'power2.out' })
      .to(animalEl, { scaleX: 1.08, scaleY: .93, duration: .35, yoyo: true, repeat: 1, transformOrigin: '50% 100%' }, '<')
      .add(() => { healBobo(.5); burst(to.x, to.y, () => HEART(pick(['#ff5c7a', '#ff8fb1', '#ffb3c7'])), 9, 6); })
      .to(f, { opacity: 0, scale: 3, duration: .4, onComplete: () => f.remove() })
      .add(Scope.bind(done), '+=.1'));
  },
  biberon(f) {
    const lait = $('.lait', f);
    sound('gloup');
    Scope.run(() => fadeOut(gsap.timeline()
      .to(f, { rotation: 55, duration: .35 })
      .to(lait, { attr: { y: 84, height: 5 }, duration: 1.4, ease: 'none' })
      .add(() => healBobo(.6), '<.6'), f)
      .add(Scope.bind(done)));
  },
  couverture(f) {
    f.remove();
    layer('soins').insertAdjacentHTML('beforeend', BLANKET);
    const b = layer('soins').lastElementChild;
    Scope.run(() => gsap.timeline()
      .from(b, { y: -60, opacity: 0, duration: .45, ease: 'power2.out' })
      .add(() => { setFace('dodo'); sound('dodo'); zzz(); healBobo(1.2); })
      .to(animalEl, { scaleY: .97, duration: .6, yoyo: true, repeat: 2, transformOrigin: '50% 100%', ease: 'sine.inOut' })
      .to(b, { opacity: 0, duration: .4 })
      .add(Scope.bind(done)));
  },
  /* --- ajoutés le 29/11/2026 --- */
  tireTique(f, to) { geste(f, to, f => pull(f, $('.tique', boboEl()) || {}), { snd: 'pop' }); },
  coupeOngles(f, to) {
    const g = $$('.griffe path', boboEl());
    geste(f, to, f => gsap.timeline().to(f, { scale: .8, duration: .12, repeat: 5, yoyo: true, onRepeat: () => sound('clic') })
      .to(g, { attr: { d: (i, n) => n.getAttribute('d').replace(/q[-\d. ]+$/, 'q0 2 0 3') }, duration: .4, stagger: .1 }, 0), { snd: 'clic' });
  },
  lime(f, to) { geste(f, to, f => shake(f, 3, 9)); },
  baume(f, to) { geste(f, to, f => gsap.to(f, { rotation: 20, duration: .15, repeat: 7, yoyo: true }), { fx: to => burst(to.x, to.y, SNOW, 5, 3) }); },
  apresoleil(f, to) {
    const [x, y] = CURE_AT.apresoleil();
    layer('soins').insertAdjacentHTML('beforeend', `<ellipse cx="${x}" cy="${y + 4}" rx="34" ry="16" fill="#fff" opacity="0"/>`);
    const t = layer('soins').lastElementChild;
    geste(f, to, f => gsap.timeline().add(shake(f, 5)).to(t, { opacity: .7, duration: .5 }, 0).to(t, { opacity: 0, duration: .5 }));
  },
  serum(f, to) { geste(f, to, f => gsap.timeline().to(f, { rotation: -40, duration: .25 }).to(f, { scale: .8, duration: .15, repeat: 3, yoyo: true }),
    { snd: 'spray', fx: to => burst(to.x, to.y, BUBBLE, 6, 2.5), face: 'aie' }); },
  mouchoir(f, to) { geste(f, to, f => gsap.timeline().to(f, { scale: 1.3, duration: .2 }).add(shake(f, 2, 5, .1)), { snd: 'snif' }); },
  collyre(f, to) {
    const e = svgPt(80, 70);
    geste(f, to, f => gsap.timeline().to(f, { rotation: 160, duration: .3 })
      .add(() => { const d = el('div', 'spark', BUBBLE); fx.appendChild(d); d.style.width = d.style.height = '3vmin';
        gsap.fromTo(d, { x: to.x, y: to.y, xPercent: -50, yPercent: -50 }, { y: e.y, duration: .4, ease: 'power1.in', onComplete: () => d.remove() }); })
      .to(f, { scale: .85, duration: .3, yoyo: true, repeat: 1 }), { snd: 'pop', face: 'aie' });
  },
  lunettes(f, to) { pose(f, to, LUNETTES, { snd: 'ding', from: { y: -30, scale: 1.4, svgOrigin: '100 70' } }); },
  shampoing(f, to) { geste(f, to, f => gsap.to(f, { rotation: -30, duration: .2, repeat: 3, yoyo: true }),
    { snd: 'bulles', fx: to => [0, .25, .5].forEach(d => later(d, () => burst(to.x + rand(-vm(6), vm(6)), to.y + rand(-vm(2), vm(4)), BUBBLE, 6, rand(3, 5)))) }); },
  peigne(f, to) {
    const p = $$('.puce', boboEl());
    geste(f, to, f => gsap.timeline().add(shake(f, 6, 5, .18))
      .to(p, { y: -50, x: () => rand(-40, 40), opacity: 0, duration: .7, stagger: .1, ease: 'power1.in' }, .2));
  },
  eau(f, to) { geste(f, to, drink, { snd: 'gloup' }); },
  tasse(f, to) { geste(f, to, drink, { snd: 'gloup' }); },
  bouillotte(f, to) { pose(f, to, BOUILLOTTE, { snd: 'calin' }); },
  echarpe(f, to) { pose(f, to, ECHARPE, { snd: 'scratch', from: { scaleX: 0, svgOrigin: '100 126' } }); },
  chapeau(f, to) { pose(f, to, CHAPEAU, { snd: 'ding', from: { y: -40 } }); },
};

/* ====== Guéri : il sourit, danse, fait son cri, puis le tampon ====== */
function happy() {
  game.phase = 'fete';
  $$('.outil.utilise').forEach(n => n.classList.remove('utilise'));
  setFace('content');
  const c = centerOf(animalEl), a = ANIMALS[game.animal], bras = $$('.bras', animalEl);
  Scope.run(() => gsap.timeline({ onComplete: Scope.bind(stamp) })
    .to(bras, { rotation: i => i ? -120 : 120, svgOrigin: i => bras[i].dataset.o, duration: .25, ease: 'back.out(2)' }, 0)   // bras en l'air
    .to(animalEl, { y: -vm(7), rotation: -8, duration: .22, yoyo: true, repeat: 1, ease: 'power1.out', transformOrigin: '50% 100%' })
    .to(animalEl, { y: -vm(7), rotation: 8, duration: .22, yoyo: true, repeat: 1, ease: 'power1.out' })
    .add(() => { setFace('cri'); sound(a.cry); burst(c.x, c.y - vm(14), () => NOTE(pick(['#8e6bff', '#2ec4b6', '#ff5c93'])), 6, 6); })
    .to(animalEl, { rotation: 360, duration: .7, ease: 'power2.inOut' }, '+=.1')
    .add(() => { setFace('content'); party(); })
    .to(animalEl, { y: -vm(5), duration: .2, yoyo: true, repeat: 3, ease: 'power1.out' })
    .to(bras, { rotation: 0, duration: .25 }, '-=.2')
    .set(animalEl, { rotation: 0 }));
}

/* Le doudou laisse son tampon : il s'imprime au milieu, puis file dans le carnet. */
function stamp() {
  const tool = mainOf(game.bobo), tilt = Math.round(rand(-12, 12));
  const s = el('div', 'tampon', STAMP(game.animal, tool, tilt)); fx.appendChild(s);
  const c = centerOf(animalEl), target = centerOf(carnetBtn);
  game.carnet.push({ a: game.animal, t: tool, r: tilt }); saveCarnet();
  sound('tampon');
  Scope.run(() => gsap.timeline({ onComplete: Scope.bind(leave) })
    .set(s, { x: c.x, y: c.y, xPercent: -50, yPercent: -50 })
    .from(s, { scale: 2.2, opacity: 0, duration: .25, ease: 'power3.in' })
    .to(s, { duration: .8, x: target.x, y: target.y, scale: .25, ease: 'power2.in' }, '+=.6')
    .add(() => { s.remove(); drawCarnetCount(); bump(carnetBtn); sparkle(target.x, target.y, 6); sound('ding'); }));
}

function leave() {
  game.phase = 'depart';
  Scope.run(() => gsap.timeline({ onComplete: Scope.bind(startRound) })
    .to(animalEl, { x: innerWidth * .8, duration: 1, ease: 'power1.in' }, '+=.3')
    .to(animalEl, { y: -vm(4), duration: .16, repeat: 5, yoyo: true }, '<'));
}

/* ====== Aide : seulement sur le bouton 👆 (kit, dans la bande du haut) ======
   L'aide ne vient jamais seule (Alban, 06/12/2026) : SETTINGS.aideS s sans rien faire → seul le bouton bouge.
   Une tape dessus → le bon outil brille et sautille, jusqu'au prochain geste. */
const aide = window.TheaKit && TheaKit.help ? TheaKit.help({ into: $('.bar'), idle: SETTINGS.aideS, onAsk: () => showHelp() })
  : { arm() {}, stop() {} };
if (aide.button) $('.bar .kit').after(aide.button);
let helpTween = null;
// une cible du voile, mesurée une fois par taille d'écran
const still = get => { let k = '', v = null; return () => { const kk = innerWidth + 'x' + innerHeight; if (kk !== k) { k = kk; v = get(); } return v; }; };
function clearHelp() {
  if (helpTween) { helpTween.cancel(); helpTween = null; }
  $$('.outil').forEach(n => { n.classList.remove('aide'); gsap.set(n, { y: 0 }); });
  aide.stop();
}
// l'outil attendu : le premier outil d'examen qui révèle le bobo, ou le soin suivant
const waiting = () => game.phase === 'soin' || game.phase === 'examen';
const helpTarget = () => $(`.outil[data-tool="${game.phase === 'examen' ? Object.keys(BOBOS[game.bobo].exam)[0] : game.soins[game.step]}"]`);
function armHelp() {
  clearHelp();
  if (waiting()) aide.arm();
}
function showHelp() {
  if (!waiting() || helpTween) return;
  const t = helpTarget(); if (!t) return;
  t.classList.add('aide');
  // il sautille (monte 0,3 s, attend 0,4 s, redescend, attend) : animation du navigateur sur `translate`, l'outil et son ombre
  // sont rastérisés une fois (GSAP sur y le repeignait à chaque image) ; le Draggable garde `transform`
  const [kf, T] = allerRetour({ translate: '0 0' }, { translate: `0 ${-vm(2)}px` }, .3, .4, 'out');
  helpTween = t.animate(kf, { duration: T * 1000, iterations: Infinity });
  // projecteur + main du kit qui emmène l'outil sur le bobo (Alban, 07/12/2026 : l'aide doit se voir)
  if (!window.TheaKit || !TheaKit.show) return;
  // trous du voile figés (recalculés seulement si l'écran tourne) : l'outil sautille et le bobo pulse, le voile plein écran
  // ne doit pas être redessiné à chaque image pour les suivre (FRAMEWORK § 17)
  const tool = still(() => { const r = t.getBoundingClientRect(), dy = parseFloat(getComputedStyle(t).translate.split(' ')[1]) || 0;
    return { x: r.left, y: r.top - dy, w: r.width, h: r.height }; });
  const spot = still(() => {
    const rs = [layer('bobo'), ...$$('.boucle > *', boboEl())].map(n => n.getBoundingClientRect()).filter(r => r.width && r.height);
    const u = rs.length && { x: Math.min(...rs.map(r => r.left)), y: Math.min(...rs.map(r => r.top)), r: Math.max(...rs.map(r => r.right)), b: Math.max(...rs.map(r => r.bottom)) };
    const box = u && u.r - u.x > 4 && u.b - u.y > 4 && game.zone ? u : (r => ({ x: r.left, y: r.top, r: r.right, b: r.bottom }))(animalEl.getBoundingClientRect());
    return { x: box.x, y: box.y, w: box.r - box.x, h: box.b - box.y };
  });
  TheaKit.show({ on: [tool, spot], from: tool, to: spot, pad: 1.5 });
}
// une tape sur le doudou relance l'attente (elle s'intéresse) et le fait réagir
animalEl.addEventListener('pointerdown', () => {
  if (!waiting()) return;
  sound('pop'); bump(animalEl);
});

/* ====== Carnet de santé ====== */
function loadCarnet() {
  try { game.carnet = JSON.parse(localStorage.getItem('veto.carnet') || '[]').filter(e => ANIMALS[e.a] && TOOL_ICON[e.t]); } catch (e) { game.carnet = []; }
}
function saveCarnet() { try { localStorage.setItem('veto.carnet', JSON.stringify(game.carnet.slice(-200))); } catch (e) { /* pas grave */ } }
function drawCarnetCount() {
  const n = game.carnet.length;
  compteEl.replaceChildren(...Array.from({ length: Math.min(n, 5) }, () => el('span', 'pt')));
  compteEl.dataset.n = n;
}
function openCarnet() {
  const page = $('.page', carnetEl);
  const list = game.carnet.slice(-SETTINGS.carnetMax);
  page.replaceChildren(...list.map(e => el('div', 'case', STAMP(e.a, e.t, e.r || 0))),
    ...Array.from({ length: Math.max(0, 8 - list.length) }, () => el('div', 'case vide')));
  carnetEl.classList.remove('hidden');
  gsap.fromTo($('.livre', carnetEl), { scale: .5, opacity: 0 }, { scale: 1, opacity: 1, duration: .35, ease: 'back.out(2)' });
  gsap.from($$('.case:not(.vide)', page), { scale: 0, duration: .3, stagger: .04, ease: 'back.out(2.5)' });
  sound('pop');
}
function closeCarnet() { carnetEl.classList.add('hidden'); }
carnetBtn.addEventListener('click', openCarnet);
carnetEl.addEventListener('click', closeCarnet);

/* ====== Niveau (1, 2, 3 pastilles dans la bande du haut ; gardé sur la tablette) ====== */
const niveauxEl = $('.niveaux');
function drawLevels() {
  niveauxEl.replaceChildren(...Object.keys(LEVELS).map(Number).map(n => {
    const b = el('button', 'niveau' + (n === game.level ? ' on' : ''), '<span></span>'.repeat(n));
    b.dataset.n = n; b.setAttribute('aria-label', 'Niveau ' + n);
    b.onclick = () => { if (n === game.level || !waiting()) return bump(b);
      game.level = n; try { localStorage.setItem('veto.niveau', n); } catch (e) { /* pas grave */ }
      drawLevels(); game.lastBobo = null; game.forced = null; startRound(); };
    return b;
  }));
}

/* ====== Démarrage ====== */
function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  game.forced = h.has('a') || h.has('b') ? { a: h.get('a'), b: h.get('b'), z: h.get('z') } : null;
  let saved = 0; try { saved = +localStorage.getItem('veto.niveau'); } catch (e) { /* pas grave */ }
  const n = +h.get('n'); game.level = LEVELS[n] ? n : LEVELS[saved] ? saved : 1;
}
['contextmenu', 'gesturestart', 'gesturechange', 'dblclick', 'selectstart', 'dragstart'].forEach(t =>
  document.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });

let wakeLock = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch (e) { /* pas grave */ }
}
document.addEventListener('pointerdown', keepAwake);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

if (window.TheaKit) { TheaKit.dock($('.bar .kit')); if (TheaKit.buildIn) TheaKit.buildIn($('.bar')); }
$('.icone', carnetBtn).innerHTML = CARNET_ICON;
buildMallette();
// la table posée au sol : ses pieds descendent jusqu'au parquet du décor (fond `cover` calé en bas, SETTINGS.sol)
function poseTable() {
  const sc = $('.scene'), W = document.body.clientWidth, H = document.body.clientHeight;
  const [iw, ih, f] = SETTINGS.sol[matchMedia('(orientation: portrait)').matches ? 'p' : 'l'];
  const sol = H - (1 - f) * ih * Math.max(W / iw, H / ih), pieds = Math.min(sol + SETTINGS.solPied * (H - sol), H - 4);
  sc.style.setProperty('--pied', Math.max(0, pieds - sc.getBoundingClientRect().bottom).toFixed(1) + 'px');
}
new ResizeObserver(poseTable).observe($('.table-zone'));
loadCarnet(); drawCarnetCount();
window.addEventListener('hashchange', () => { readHash(); drawLevels(); startRound(); });
readHash(); drawLevels();
startRound();

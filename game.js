/* ====== Le vétérinaire des doudous : moteur ======
   Un doudou arrive avec un bobo visible ; on choisit le bon outil sur le plateau (une tape, ou glisser sur lui).
   Bon outil : le soin se joue (CURES), il sourit, danse, fait son cri, laisse un tampon dans le carnet, s'en va.
   Mauvais outil : il secoue gentiment la tête, l'outil revient. Jamais de « faux ».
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
const fx = $('#fx'), animalEl = $('#animal'), plateauEl = $('#plateau'), carnetBtn = $('#carnet-btn'),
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
  phase: 'arrive',   // arrive | soin | guerison | depart
  animal: null, bobo: null, zone: null,
  round: 0, lastAnimal: null, lastBobo: null,
  carnet: [],        // [{a, t}] tampons gardés sur la tablette
  refus: 0,          // mauvais outils essayés cette manche (pour les tests)
  forced: null,      // #a=chien&b=coupure&z=patte
};
const svgEl = () => $('svg', animalEl);
const layer = n => $(`g.${n}`, svgEl());
/* point du dessin (repère du SVG) → point de l'écran */
function svgPt(x, y) {
  const s = svgEl(), m = s.getScreenCTM(), p = s.createSVGPoint(); p.x = x; p.y = y;
  const r = p.matrixTransform(m); return { x: r.x, y: r.y };
}
function setFace(state) { layer('face').innerHTML = FACES[state](ANIMALS[game.animal]); }

/* ====== Une manche : un doudou arrive avec son bobo ====== */
function chooseCase() {
  const f = game.forced || {};
  const animals = Object.keys(ANIMALS), bobos = Object.keys(BOBOS);
  const animal = ANIMALS[f.a] ? f.a : pick(animals.filter(a => a !== game.lastAnimal));
  const bobo = BOBOS[f.b] ? f.b : pick(bobos.filter(b => b !== game.lastBobo));
  const zones = BOBOS[bobo].zones;
  const zone = zones ? (zones.includes(f.z) ? f.z : pick(zones)) : null;
  if (!f.b) game.forced = null; // raccourci « un animal » (#a=chien) : seulement le premier, puis on varie
  return { animal, bobo, zone };
}

function startRound() {
  Scope.reset(); clearHelp();
  const c = chooseCase();
  Object.assign(game, c, { phase: 'arrive', refus: 0 });
  game.round++; game.lastAnimal = c.animal; game.lastBobo = c.bobo;
  gsap.set(animalEl, { clearProps: 'all' });
  animalEl.innerHTML = animalSVG(c.animal);
  setFace('triste');
  layer('bobo').innerHTML = BOBO_ART[c.bobo](c.animal, c.zone);
  document.body.dataset.bobo = c.bobo;
  // il arrive en sautillant depuis la gauche
  Scope.run(() => {
    gsap.timeline({ onComplete: Scope.bind(ready) })
      .from(animalEl, { x: -innerWidth * .7, duration: 1.1, ease: 'power1.out' }, 0)
      .fromTo(animalEl, { y: 0 }, { y: -vm(4), duration: .18, repeat: 5, yoyo: true, ease: 'power1.out' }, 0);
  });
}

function ready() {
  game.phase = 'soin';
  animateBobo();
  armHelp();
}

/* Le bobo bouge un peu pour attirer l'œil (sans clignoter fort) */
function animateBobo() {
  const s = svgEl();
  Scope.run(() => {
    $$('.anim-pulse', s).forEach(n => gsap.to(n, { scale: 1.25, duration: .6, repeat: -1, yoyo: true, ease: 'sine.inOut', svgOrigin: n.dataset.o }));
    $$('.anim-tears path', s).forEach((n, i) => gsap.fromTo(n, { y: 0, opacity: 1 }, { y: 22, opacity: 0, duration: 1.1, repeat: -1, delay: i * .5, ease: 'power1.in' }));
    $$('.anim-sweat path', s).forEach((n, i) => gsap.to(n, { y: 6, duration: .7, repeat: -1, yoyo: true, delay: i * .25, ease: 'sine.inOut' }));
    $$('.anim-cloud', s).forEach(n => gsap.to(n, { x: 6, duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    $$('.anim-tummy', s).forEach(n => gsap.to(n, { rotation: 12, svgOrigin: '100 160', duration: .25, repeat: -1, yoyo: true, repeatDelay: .8 }));
    $$('.anim-bubble', s).forEach(n => gsap.to(n, { y: -4, duration: 1.2, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
    if (game.bobo === 'faim') gsap.delayedCall(.5, Scope.bind(() => sound('gargouille')));
    if (game.bobo === 'triste') gsap.delayedCall(.5, Scope.bind(() => sound('snif')));
  });
}

/* ====== Le plateau d'outils ====== */
function buildTray() {
  plateauEl.replaceChildren(...TOOLS.map(t => {
    const b = el('div', 'outil', TOOL_ICON[t]); b.dataset.tool = t;
    b.setAttribute('role', 'button'); b.setAttribute('aria-label', t);
    drag(b, { target: () => animalEl, onDrop: () => useTool(t, b) });
    return b;
  }));
}

function useTool(tool, node) {
  if (game.phase !== 'soin') return false;
  sound('pop');
  if (tool !== BOBOS[game.bobo].tool) { refuse(); return false; }
  game.phase = 'guerison'; clearHelp();
  node.classList.add('utilise');
  const to = svgPt(...CURE_AT[tool]());
  fly(TOOL_ICON[tool], centerOf(node), to, { size: tool === 'calin' ? 18 : 16, keep: true }).then(f => CURES[tool](f, to));
  return true;
}

/* Mauvais outil : il secoue gentiment la tête, puis reprend sa tête de bobo. Pas d'échec. */
function refuse() {
  game.refus++;
  sound('non');
  setFace('non');
  Scope.run(() => gsap.to(animalEl, { keyframes: { rotation: [0, -5, 5, -4, 4, 0] }, duration: .6, transformOrigin: '50% 90%' }));
  later(.7, () => { if (game.phase === 'soin') setFace('triste'); });
}

/* ====== Les soins ====== */
const CURE_AT = {
  pansement: () => ZONES[game.zone](game.animal),
  thermometre: () => [122, 104],
  calin: () => [100, 130],
  biberon: () => [104, 102],
};

function healBobo(dur = .6) {
  Scope.run(() => gsap.to(layer('bobo'), { opacity: 0, duration: dur }));
}

const CURES = {
  pansement(f, to) {
    f.remove();
    const [x, y] = ZONES[game.zone](game.animal);
    layer('soins').insertAdjacentHTML('beforeend', PLASTER(x, y));
    const p = layer('soins').lastElementChild;
    sound('scratch');
    Scope.run(() => gsap.from(p, { scale: 2.2, opacity: 0, duration: .35, ease: 'back.out(2)', svgOrigin: `${x} ${y}` }));
    healBobo(.3);
    sparkle(to.x, to.y, 6);
    later(.6, happy);
  },
  thermometre(f) {
    const m = $('.mercure', f);
    sound('bip');
    Scope.run(() => gsap.timeline()
      .to(f, { rotation: -20, duration: .3 })
      .to(m, { attr: { y: 62, height: 18 }, duration: 1.2, ease: 'power1.inOut' }, '+=.3')
      .add(() => { healBobo(.8); sound('bip'); }, '<.2')
      .to(f, { opacity: 0, scale: .6, duration: .3, onComplete: () => f.remove() }, '+=.4')
      .add(Scope.bind(happy)));
  },
  calin(f, to) {
    sound('calin');
    Scope.run(() => gsap.timeline()
      .to(f, { scale: 2.4, opacity: .85, duration: .5, ease: 'power2.out' })
      .to(animalEl, { scaleX: 1.08, scaleY: .93, duration: .35, yoyo: true, repeat: 1, transformOrigin: '50% 100%' }, '<')
      .add(() => { healBobo(.5); burst(to.x, to.y, () => HEART(pick(['#ff5c7a', '#ff8fb1', '#ffb3c7'])), 9, 6); })
      .to(f, { opacity: 0, scale: 3, duration: .4, onComplete: () => f.remove() })
      .add(Scope.bind(happy), '+=.1'));
  },
  biberon(f) {
    const lait = $('.lait', f);
    sound('gloup');
    Scope.run(() => gsap.timeline()
      .to(f, { rotation: 55, duration: .35 })
      .to(lait, { attr: { y: 84, height: 5 }, duration: 1.4, ease: 'none' })
      .add(() => healBobo(.6), '<.6')
      .to(f, { opacity: 0, scale: .6, duration: .3, onComplete: () => f.remove() })
      .add(Scope.bind(happy)));
  },
};

/* ====== Guéri : il sourit, danse, fait son cri, puis le tampon ====== */
function happy() {
  game.phase = 'fete';
  $$('.outil.utilise').forEach(n => n.classList.remove('utilise'));
  setFace('content');
  const c = centerOf(animalEl), a = ANIMALS[game.animal];
  Scope.run(() => gsap.timeline({ onComplete: Scope.bind(stamp) })
    .to(animalEl, { y: -vm(7), rotation: -8, duration: .22, yoyo: true, repeat: 1, ease: 'power1.out', transformOrigin: '50% 100%' })
    .to(animalEl, { y: -vm(7), rotation: 8, duration: .22, yoyo: true, repeat: 1, ease: 'power1.out' })
    .add(() => { setFace('cri'); sound(a.cry); burst(c.x, c.y - vm(14), () => NOTE(pick(['#8e6bff', '#2ec4b6', '#ff5c93'])), 6, 6); })
    .to(animalEl, { rotation: 360, duration: .7, ease: 'power2.inOut' }, '+=.1')
    .add(() => { setFace('content'); party(); })
    .to(animalEl, { y: -vm(5), duration: .2, yoyo: true, repeat: 3, ease: 'power1.out' })
    .set(animalEl, { rotation: 0 }));
}

/* Le doudou laisse son tampon : il s'imprime au milieu, puis file dans le carnet. */
function stamp() {
  const tool = BOBOS[game.bobo].tool, tilt = Math.round(rand(-12, 12));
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

/* ====== Aide : si rien ne se passe, le bon outil brille, puis sautille ====== */
let helpCalls = [], helpTween = null;
function clearHelp() {
  helpCalls.forEach(c => c.kill()); helpCalls = [];
  if (helpTween) { helpTween.kill(); helpTween = null; }
  $$('.outil').forEach(n => { n.classList.remove('aide'); gsap.set(n, { y: 0 }); });
}
const helpTarget = () => $(`.outil[data-tool="${BOBOS[game.bobo].tool}"]`);
function armHelp() {
  clearHelp();
  helpCalls.push(gsap.delayedCall(SETTINGS.helpSoftS, () => { if (game.phase === 'soin') helpTarget().classList.add('aide'); }));
  helpCalls.push(gsap.delayedCall(SETTINGS.helpStrongS, () => {
    if (game.phase !== 'soin') return;
    const t = helpTarget(); t.classList.add('aide');
    helpTween = gsap.to(t, { y: -vm(2), duration: .3, repeat: -1, yoyo: true, repeatDelay: .4, ease: 'power1.out' });
  }));
}
// une tape sur le doudou relance l'attente (elle s'intéresse) et le fait réagir
animalEl.addEventListener('pointerdown', () => {
  if (game.phase !== 'soin') return;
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

/* ====== Démarrage ====== */
function readHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  game.forced = h.has('a') || h.has('b') ? { a: h.get('a'), b: h.get('b'), z: h.get('z') } : null;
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
buildTray();
loadCarnet(); drawCarnetCount();
window.addEventListener('hashchange', () => { readHash(); startRound(); });
readHash();
startRound();

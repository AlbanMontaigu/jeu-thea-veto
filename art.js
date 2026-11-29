/* ====== Le vétérinaire des doudous : dessins SVG ======
   - animalSVG(id) : le doudou assis (viewBox 0 -20 200 250), avec des calques vides que le moteur remplit :
       .face (expression), .bobo (le mal visible), .soins (pansements posés, restent jusqu'au départ)
   - FACES[état](animal) : triste | ok | content | cri | non | aie | dodo
   - BOBO_ART[bobo](animal, zone) : le bobo qui se voit (niveau 1, ou après l'examen)
   - HINT_ART[indice](animal, zone) : l'indice avant l'examen (il se tient la patte, se gratte, tousse, tremble…)
   - ZOOM_ART[bobo](animal, outil) / ZOOM_OK[outil](animal) : ce que montre la bulle d'examen (viewBox 0 0 100 100)
   - TOOL_ICON[outil] : icônes du plateau et de la mallette (viewBox 0 0 100 100)
   - PLASTER, BANDAGE, LINGE, BLANKET : soins posés ; STAMP(animal, outil) : tampon du carnet ; STAR, NOTE, ZZZ, BUBBLE */

const EARS = {
  // derrière la tête
  back: {
    pointy: a => `<path d="M56 56 L64 8 L96 38 Z" fill="${a.fur}"/><path d="M144 56 L136 8 L104 38 Z" fill="${a.fur}"/>
      <path d="M64 46 L68 20 L86 38 Z" fill="#ffb3c7"/><path d="M136 46 L132 20 L114 38 Z" fill="#ffb3c7"/>`,
    long: a => `<g transform="rotate(-8 82 40)"><ellipse cx="82" cy="6" rx="14" ry="40" fill="${a.fur}"/><ellipse cx="82" cy="10" rx="7" ry="30" fill="${a.inner}"/></g>
      <g transform="rotate(8 118 40)"><ellipse cx="118" cy="6" rx="14" ry="40" fill="${a.fur}"/><ellipse cx="118" cy="10" rx="7" ry="30" fill="${a.inner}"/></g>`,
    round: a => `<circle cx="58" cy="40" r="18" fill="${a.fur}"/><circle cx="142" cy="40" r="18" fill="${a.fur}"/>
      <circle cx="58" cy="40" r="9" fill="${a.light}"/><circle cx="142" cy="40" r="9" fill="${a.light}"/>`,
    floppy: () => '',
    fold: a => `<path d="M60 52 L50 12 L92 34 Z" fill="${a.fur}" stroke="${a.dark}" stroke-opacity=".3" stroke-width="2"/><path d="M140 52 L150 12 L108 34 Z" fill="${a.fur}" stroke="${a.dark}" stroke-opacity=".3" stroke-width="2"/>
      <path d="M62 42 L56 20 L80 34 Z" fill="${a.light}"/><path d="M138 42 L144 20 L120 34 Z" fill="${a.light}"/>`,
    big: a => `<circle cx="50" cy="32" r="28" fill="${a.fur}"/><circle cx="150" cy="32" r="28" fill="${a.fur}"/>
      <circle cx="50" cy="32" r="17" fill="${a.inner}"/><circle cx="150" cy="32" r="17" fill="${a.inner}"/>`,
  },
  // devant la tête (oreilles qui pendent)
  front: {
    floppy: a => `<ellipse cx="54" cy="80" rx="15" ry="32" fill="${a.dark}" transform="rotate(18 54 80)"/>
      <ellipse cx="146" cy="80" rx="15" ry="32" fill="${a.dark}" transform="rotate(-18 146 80)"/>`,
    pointy: () => '', long: () => '', round: () => '', fold: () => '', big: () => '',
  },
};

const TAILS = {
  wag:    a => `<path d="M148 182 Q176 172 178 140" fill="none" stroke="${a.fur}" stroke-width="14" stroke-linecap="round"/>`,
  curl:   a => `<path d="M146 190 Q192 192 186 160 Q182 138 168 144" fill="none" stroke="${a.fur}" stroke-width="12" stroke-linecap="round"/>`,
  pompon: () => `<circle cx="158" cy="198" r="15" fill="#fff" stroke="#e2dcea" stroke-width="2"/>`,
  short:  a => `<circle cx="156" cy="198" r="11" fill="${a.fur}"/>`,
  twist:  a => `<path d="M146 186 Q164 188 166 174 Q168 160 158 164 Q150 170 160 178 Q170 184 178 172" fill="none" stroke="${a.dark}" stroke-width="5" stroke-linecap="round"/>`,
  string: a => `<path d="M146 196 Q188 204 188 178 Q188 156 172 150" fill="none" stroke="${a.inner}" stroke-width="5" stroke-linecap="round"/>`,
};

/* La tête (aussi pour le tampon) : oreilles, tête, museau, nez (ou groin du cochon) */
function HEAD(a) {
  const nose = a.snout
    ? `<ellipse cx="100" cy="92" rx="16" ry="11" fill="#f392a6" stroke="${a.dark}" stroke-width="2"/><ellipse cx="94" cy="92" rx="3" ry="4.5" fill="${a.dark}"/><ellipse cx="106" cy="92" rx="3" ry="4.5" fill="${a.dark}"/>`
    : `<ellipse cx="100" cy="89" rx="8" ry="6" fill="${a.dark}"/>`;
  return `${EARS.back[a.ears](a)}<circle cx="100" cy="78" r="50" fill="${a.fur}"/>${EARS.front[a.ears](a)}
    <ellipse cx="100" cy="98" rx="25" ry="17" fill="${a.light}"/>${nose}`;
}

function animalSVG(id) {
  const a = ANIMALS[id];
  const whiskers = a.whiskers ? `<g stroke="${a.dark}" stroke-width="1.6" stroke-linecap="round" opacity=".7">
      <path d="M76 96 L50 90"/><path d="M76 101 L50 104"/><path d="M124 96 L150 90"/><path d="M124 101 L150 104"/></g>` : '';
  return `<svg viewBox="0 -20 200 250" class="animal-svg" data-animal="${id}">
    <ellipse cx="100" cy="222" rx="78" ry="8" fill="rgba(0,0,0,.12)"/>
    <g class="tail">${TAILS[a.tail](a)}</g>
    <ellipse cx="100" cy="158" rx="56" ry="54" fill="${a.fur}"/>
    <ellipse cx="100" cy="166" rx="34" ry="36" fill="${a.light}"/>
    <ellipse cx="58" cy="208" rx="24" ry="13" fill="${a.fur}"/><ellipse cx="142" cy="208" rx="24" ry="13" fill="${a.fur}"/>
    <ellipse cx="52" cy="208" rx="9" ry="6" fill="${a.light}"/><ellipse cx="148" cy="208" rx="9" ry="6" fill="${a.light}"/>
    <ellipse cx="80" cy="196" rx="15" ry="20" fill="${a.fur}" stroke="${a.dark}" stroke-opacity=".25" stroke-width="2"/>
    <ellipse cx="120" cy="196" rx="15" ry="20" fill="${a.fur}" stroke="${a.dark}" stroke-opacity=".25" stroke-width="2"/>
    ${HEAD(a)}
    ${whiskers}
    <g class="bobo"></g>
    <g class="face"></g>
    <g class="soins"></g>
  </svg>`;
}

/* Expressions : yeux à (80,70) et (120,70), bouche sous le nez (100,100). */
const INK = '#2b2118';
const FACES = {
  ok: () => `<circle cx="80" cy="70" r="7" fill="${INK}"/><circle cx="120" cy="70" r="7" fill="${INK}"/>
    <circle cx="82.5" cy="67.5" r="2.4" fill="#fff"/><circle cx="122.5" cy="67.5" r="2.4" fill="#fff"/>
    <path d="M90 102 Q100 110 110 102" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  triste: () => `<circle cx="80" cy="72" r="6" fill="${INK}"/><circle cx="120" cy="72" r="6" fill="${INK}"/>
    <circle cx="82" cy="70" r="2" fill="#fff"/><circle cx="122" cy="70" r="2" fill="#fff"/>
    <path d="M68 60 L90 53" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M132 60 L110 53" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M89 110 Q100 101 111 110" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  content: () => `<path d="M71 72 Q80 61 89 72" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M111 72 Q120 61 129 72" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M86 101 Q100 124 114 101 Z" fill="#b3263e" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M93 111 Q100 106 107 111 Q104 117 100 117 Q96 117 93 111 Z" fill="#ff7a93"/>
    <circle cx="68" cy="92" r="7" fill="#ff8fa3" opacity=".55"/><circle cx="132" cy="92" r="7" fill="#ff8fa3" opacity=".55"/>`,
  cri: () => `<path d="M71 72 Q80 61 89 72" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M111 72 Q120 61 129 72" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="100" cy="110" rx="10" ry="12" fill="#b3263e" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="68" cy="92" r="7" fill="#ff8fa3" opacity=".55"/><circle cx="132" cy="92" r="7" fill="#ff8fa3" opacity=".55"/>`,
  non: () => `<path d="M73 70 L87 70" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M113 70 L127 70" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M91 106 L109 106" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  aie: () => `<path d="M71 63 L86 70 L71 77" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M129 63 L114 70 L129 77" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M88 108 q4 -5 8 0 q4 5 8 0 q4 -5 8 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  dodo: () => `<path d="M71 70 Q80 77 89 70" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M111 70 Q120 77 129 70" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="100" cy="108" rx="4" ry="5" fill="#b3263e"/>
    <circle cx="68" cy="92" r="7" fill="#ff8fa3" opacity=".45"/><circle cx="132" cy="92" r="7" fill="#ff8fa3" opacity=".45"/>`,
};

/* Ce qui se voit du bobo. Les morceaux .anim-* sont animés par le moteur (battement, chute des larmes…). */
const BOBO_ART = {
  coupure: (a, zone) => {
    const [x, y] = ZONES[zone](a);
    return `<g class="anim-pulse" data-o="${x} ${y}">
      <circle cx="${x}" cy="${y}" r="13" fill="#ff4d5e" opacity=".35"/>
      <circle cx="${x}" cy="${y}" r="8" fill="#e63946"/>
      <path d="M${x - 6} ${y - 3} l12 -2 M${x - 5} ${y + 2} l10 -1" stroke="#ffd0d5" stroke-width="1.6" stroke-linecap="round"/></g>`;
  },
  fievre: () => `<circle cx="66" cy="94" r="12" fill="#ff3b3b" opacity=".55"/><circle cx="134" cy="94" r="12" fill="#ff3b3b" opacity=".55"/>
    <g class="anim-sweat" fill="#7cc8ff" stroke="#fff" stroke-width="1.5">
      <path d="M152 36 q6 10 0 14 q-6 -4 0 -14z"/><path d="M48 42 q6 10 0 14 q-6 -4 0 -14z"/><path d="M160 64 q5 8 0 11 q-5 -3 0 -11z"/></g>
    <path d="M74 40 Q100 28 126 40" fill="none" stroke="#ff6b6b" stroke-width="3" opacity=".6" stroke-dasharray="4 5"/>`,
  triste: () => `<g class="anim-tears" fill="#6ec3ff"><path d="M78 80 q5 9 0 13 q-5 -4 0 -13z"/><path d="M122 80 q5 9 0 13 q-5 -4 0 -13z"/></g>
    <g class="anim-cloud" fill="#9aa3b5"><circle cx="86" cy="-2" r="11"/><circle cx="100" cy="-8" r="14"/><circle cx="116" cy="-2" r="11"/><rect x="80" y="-4" width="42" height="12" rx="6"/>
      <path d="M90 14 l-2 6 M100 14 l-2 6 M110 14 l-2 6" stroke="#6ec3ff" stroke-width="2.5" stroke-linecap="round"/></g>`,
  faim: () => `<g class="anim-tummy" fill="none" stroke="#a0522d" stroke-width="2.5" stroke-linecap="round" opacity=".75">
      <path d="M90 158 q10 -10 20 0 q-10 10 -16 2"/><path d="M76 146 l-6 -4 M124 146 l6 -4 M76 176 l-6 4 M124 176 l6 4"/></g>
    <path d="M96 108 q4 8 8 0" fill="#ff7a93" stroke="${INK}" stroke-width="1.5"/>
    <g class="anim-bubble"><circle cx="150" cy="26" r="4" fill="#fff" stroke="#c9d3e0" stroke-width="2"/><circle cx="160" cy="12" r="6" fill="#fff" stroke="#c9d3e0" stroke-width="2"/>
      <ellipse cx="176" cy="-6" rx="22" ry="16" fill="#fff" stroke="#c9d3e0" stroke-width="2"/>
      <path d="M162 -8 h28 q-2 12 -14 12 q-12 0 -14 -12z" fill="#f4a261" stroke="#b5651d" stroke-width="1.5"/></g>`,  bosse: () => `<g class="anim-pulse" data-o="100 36"><ellipse cx="100" cy="36" rx="16" ry="12" fill="#ff8f8f" stroke="#e05656" stroke-width="2"/>
      <ellipse cx="95" cy="32" rx="5" ry="3" fill="#fff" opacity=".7"/></g>
    <g class="anim-spin" data-o="100 8">${miniStar(84, 10, 6, '#ffd23f')}${miniStar(118, 6, 5, '#ffb703')}${miniStar(100, -6, 4, '#ffd23f')}</g>`,
  foulure: () => `<g class="anim-pulse" data-o="80 196"><ellipse cx="80" cy="196" rx="19" ry="24" fill="#ff5c5c" opacity=".45"/></g>
    <g class="anim-ouch" stroke="#e63946" stroke-width="3" stroke-linecap="round"><path d="M54 184 l-8 -4"/><path d="M52 196 h-9"/><path d="M54 208 l-8 4"/></g>`,
  echarde: () => `<g class="anim-pulse" data-o="80 200"><circle cx="80" cy="200" r="12" fill="#ff4d5e" opacity=".35"/></g>
    <g class="echarde"><path d="M80 200 L100 182" stroke="#8b5a2b" stroke-width="4.5" stroke-linecap="round"/><path d="M85 195 L98 184" stroke="#c48a4a" stroke-width="1.5" stroke-linecap="round"/></g>
    <circle cx="80" cy="200" r="3.5" fill="#e63946"/>`,
  puces: () => `<g class="anim-hop">${[[84, 150], [112, 142], [100, 172], [124, 170], [76, 172]].map(([x, y]) => BUG(x, y)).join('')}</g>`,
  boutons: () => [[84, 146], [110, 140], [96, 166], [120, 162], [80, 180], [112, 186], [66, 98], [134, 100]].map(([x, y]) =>
    `<g class="anim-pulse" data-o="${x} ${y}"><circle cx="${x}" cy="${y}" r="5.5" fill="#ff8a8a" opacity=".5"/><circle cx="${x}" cy="${y}" r="3.2" fill="#e84a5f"/></g>`).join(''),
  gorge: () => `<ellipse cx="100" cy="124" rx="16" ry="6" fill="#ff4d4d" opacity=".35"/>
    <ellipse cx="100" cy="113" rx="9" ry="8" fill="#7a1020"/><g class="anim-pulse" data-o="100 115"><circle cx="100" cy="115" r="4" fill="#ff3b3b"/></g>${PUFFS}`,
  oreille: a => { const [x, y] = ANIMALS[a].earPt; return `<g class="anim-pulse" data-o="${x} ${y}"><circle cx="${x}" cy="${y}" r="12" fill="#e0b84a" opacity=".5"/></g>
    <circle cx="${x - 2}" cy="${y}" r="5" fill="#8b6914"/><circle cx="${x + 4}" cy="${y + 4}" r="3" fill="#a57c1b"/>${OUCH(x, y)}`; },
  dent: () => `<g class="anim-pulse" data-o="132 96"><circle cx="132" cy="96" r="15" fill="#ff6b6b" opacity=".4"/></g>
    <g class="anim-bubble"><circle cx="152" cy="80" r="4" fill="#fff" stroke="#c9d3e0" stroke-width="2"/><circle cx="174" cy="58" r="20" fill="#fff" stroke="#c9d3e0" stroke-width="2"/>
      <g transform="translate(174 58)">${TOOTH}</g></g>`,
  peur: () => `<g class="anim-beat" data-o="100 134"><path transform="translate(86 120) scale(.28)" d="${HEART_D}" fill="#ff3b5c"/></g>${SHIVER}`,
  fatigue: () => `<g fill="none" stroke="#9b7bd1" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M71 83 q9 6 18 0"/><path d="M111 83 q9 6 18 0"/></g>
    ${THOUGHT(`<path d="M170 -18 a11 11 0 1 0 12 18 a8 8 0 1 1 -12 -18z" fill="#ffd23f"/>${miniStar(188, -12, 4, '#ffd23f')}`)}`,
};
/* Petits morceaux de dessin partagés */
const HEART_D = 'M50 88 C10 62 6 36 22 22 C36 10 48 20 50 30 C52 20 64 10 78 22 C94 36 90 62 50 88Z';
function miniStar(x, y, r, c) {
  const d = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r;
    return (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); }).join(' ');
  return `<path d="${d}Z" fill="${c}"/>`;
}
const BUG = (x, y, s = 1) => `<g class="puce"><g transform="translate(${x} ${y}) scale(${s})"><g stroke="#3a2a1a" stroke-width="1.2" stroke-linecap="round" fill="none">
  <path d="M-2 0 l-3 -4 M-2 1 l-5 1 M-1 2 l-3 4 M2 0 l3 -4 M2 1 l5 1 M1 2 l3 4"/></g><ellipse rx="4.5" ry="3.2" fill="#3a2a1a"/><circle cx="-4.5" cy="-1.5" r="2.2" fill="#3a2a1a"/></g></g>`;
const TOOTH = `<path d="M-10 -10 q10 -5 20 0 q3 10 -2 20 l-3 -7 h-4 l-3 7 q-5 -10 -8 -20z" fill="#fff" stroke="#8aa0b8" stroke-width="2"/>
  <circle cx="3" cy="-4" r="3.5" fill="#6b4226"/><g stroke="#e63946" stroke-width="2.5" stroke-linecap="round"><path d="M-14 -14 l-4 -4 M14 -14 l4 -4"/></g>`;
const PUFFS = `<g class="anim-puff" fill="#c9d3e0"><circle cx="72" cy="116" r="5"/><circle cx="60" cy="110" r="7"/><circle cx="46" cy="118" r="8"/></g>`;
const SHIVER = `<g class="anim-shiver" fill="none" stroke="#7cc8ff" stroke-width="3" stroke-linecap="round">
  <path d="M40 118 q-6 6 0 12 q6 6 0 12"/><path d="M30 124 q-5 5 0 10 q5 5 0 10"/><path d="M160 118 q6 6 0 12 q-6 6 0 12"/><path d="M170 124 q5 5 0 10 q-5 5 0 10"/></g>`;
const THOUGHT = inner => `<g class="anim-bubble"><circle cx="150" cy="26" r="4" fill="#fff" stroke="#c9d3e0" stroke-width="2"/><circle cx="160" cy="12" r="6" fill="#fff" stroke="#c9d3e0" stroke-width="2"/>
  <ellipse cx="176" cy="-6" rx="22" ry="16" fill="#fff" stroke="#c9d3e0" stroke-width="2"/>${inner}</g>`;
const PAW = (a, x, y) => `<g class="anim-paw" data-o="${x} ${y}"><ellipse cx="${x}" cy="${y}" rx="13" ry="11" fill="${a.fur}" stroke="${a.dark}" stroke-opacity=".45" stroke-width="2"/>
  <g fill="${a.dark}" opacity=".45"><circle cx="${x - 6}" cy="${y - 4}" r="2.4"/><circle cx="${x}" cy="${y - 6}" r="2.4"/><circle cx="${x + 6}" cy="${y - 4}" r="2.4"/></g></g>`;
const OUCH = (x, y) => `<g class="anim-ouch" stroke="#e63946" stroke-width="3" stroke-linecap="round" fill="none">
  <path d="M${x - 16} ${y - 14} l-6 -6"/><path d="M${x} ${y - 20} v-8"/><path d="M${x + 16} ${y - 14} l6 -6"/></g>`;

/* L'indice, avant l'examen (niveaux 2 et 3) : il montre où ça ne va pas, sans dire quoi. */
const HINT_ART = {
  aie: (id, z) => { const [x, y] = ZONES[z](id); return PAW(ANIMALS[id], x + 6, y + 4) + OUCH(x, y); },
  gratte: id => `<g class="anim-ouch" fill="none" stroke="${ANIMALS[id].dark}" stroke-width="3" stroke-linecap="round" opacity=".7">
      <path d="M84 146 l10 -5 M82 158 l12 -5 M86 170 l10 -5"/></g>${PAW(ANIMALS[id], 122, 156).replace('anim-paw', 'anim-scratch')}`,
  chaud: id => PAW(ANIMALS[id], 112, 42) + SHIVER,
  toux: () => PUFFS + `<g class="anim-ouch" stroke="#8aa0b8" stroke-width="2.5" stroke-linecap="round"><path d="M80 104 l-6 -3 M80 112 h-7"/></g>`,
  ventre: id => `<g class="anim-tummy" fill="none" stroke="#a0522d" stroke-width="2.5" stroke-linecap="round" opacity=".75">
      <path d="M76 146 l-6 -4 M76 176 l-6 4"/></g>${PAW(ANIMALS[id], 112, 160)}`,
  tremble: () => SHIVER + `<path class="anim-ouch" d="M150 40 q6 10 0 14 q-6 -4 0 -14z" fill="#7cc8ff" stroke="#fff" stroke-width="1.5"/>`,
};

/* La bulle d'examen (viewBox 0 0 100 100, découpée en rond par le moteur). Classes animées : z-beat, z-hop, z-wave, z-mercure. */
const FUR = a => `<rect width="100" height="100" fill="${a.light}"/><g fill="none" stroke="${a.fur}" stroke-width="3" stroke-linecap="round">
  ${[[14, 20], [40, 12], [70, 22], [22, 52], [56, 46], [84, 56], [14, 82], [44, 78], [76, 86]].map(([x, y]) => `<path d="M${x} ${y} q4 -6 8 -2"/>`).join('')}</g>`;
const THERMO_BIG = (high, bg) => `<rect width="100" height="100" fill="${bg}"/>
  <rect x="42" y="8" width="16" height="72" rx="8" fill="#fff" stroke="#8aa0b8" stroke-width="3"/>
  <rect class="z-mercure" data-y0="62" data-h0="20" x="46" y="${high ? 16 : 62}" width="8" height="${high ? 66 : 20}" rx="4" fill="#e63946"/>
  <circle cx="50" cy="84" r="11" fill="#e63946" stroke="#8aa0b8" stroke-width="3"/>
  <path d="M62 20 h8 M62 34 h8 M62 48 h8 M62 62 h8" stroke="#8aa0b8" stroke-width="3" stroke-linecap="round"/>`;
const MOUTH_BIG = (sick) => `<rect width="100" height="100" fill="#fff4cc"/><path d="M0 0 L100 0 L60 50 Z" fill="#fff9a8" opacity=".7"/>
  <ellipse cx="50" cy="58" rx="40" ry="32" fill="${sick ? '#7a1020' : '#b8475a'}"/>
  <g fill="#fff">${[22, 36, 50, 64, 78].map(x => `<rect x="${x - 6}" y="26" width="12" height="12" rx="3"/>`).join('')}</g>
  <g class="${sick ? 'z-beat' : ''}" data-o="50 62"><circle cx="50" cy="62" r="${sick ? 15 : 10}" fill="${sick ? '#ff2b2b' : '#ff9fae'}"/></g>
  <path d="M50 38 v10" stroke="${sick ? '#ff5c5c' : '#ff9fae'}" stroke-width="6" stroke-linecap="round"/>
  <ellipse cx="50" cy="82" rx="22" ry="8" fill="#ff8fa3"/>`;
const WAVE = (d, c, p = 25) => `<g class="z-wave" data-p="${p}"><path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const WAVE_FAST = 'M-25 55 h11 l4 -28 l6 50 l4 -22 h11 l4 -28 l6 50 l4 -22 h11 l4 -28 l6 50 l4 -22 h11 l4 -28 l6 50 l4 -22 h11 l4 -28 l6 50 l4 -22 h11';
const WAVE_CALM = 'M-25 55 q12.5 -12 25 0 t25 0 t25 0 t25 0 t25 0 t25 0';
const WAVE_GLOU = 'M-25 60 c5 -20 15 -20 15 0 s10 20 15 0 c5 -20 15 -20 15 0 s10 20 15 0 c5 -20 15 -20 15 0 s10 20 15 0 c5 -20 15 -20 15 0 s10 20 15 0 c5 -20 15 -20 15 0';
const ZOOM_ART = {
  echarde: id => { const a = ANIMALS[id]; return `${FUR(a)}<ellipse cx="50" cy="62" rx="32" ry="26" fill="${a.fur}"/><circle cx="50" cy="62" r="10" fill="#ff4d5e" opacity=".5"/>
    <path d="M50 62 L84 24" stroke="#8b5a2b" stroke-width="8" stroke-linecap="round"/><path d="M60 50 L80 28" stroke="#c48a4a" stroke-width="2.5" stroke-linecap="round"/><circle cx="50" cy="62" r="4" fill="#e63946"/>`; },
  puces: id => `${FUR(ANIMALS[id])}<g class="z-hop">${BUG(30, 40, 3)}${BUG(68, 60, 3.4)}${BUG(38, 78, 2.6)}</g>`,
  boutons: id => `${FUR(ANIMALS[id])}${[[30, 34], [64, 28], [50, 58], [26, 70], [74, 72]].map(([x, y]) =>
    `<g class="z-beat" data-o="${x} ${y}"><circle cx="${x}" cy="${y}" r="11" fill="#ff8a8a" opacity=".5"/><circle cx="${x}" cy="${y}" r="6" fill="#e84a5f"/></g>`).join('')}`,
  fievre: () => THERMO_BIG(true, '#ffe1e1'),
  gorge: (id, tool) => tool === 'stetho' ? `<rect width="100" height="100" fill="#f2f6ff"/>${WAVE(WAVE_FAST, '#8aa0b8')}
      <g class="z-beat" data-o="76 24" fill="#c9d3e0"><circle cx="70" cy="24" r="7"/><circle cx="82" cy="20" r="9"/></g>` : MOUTH_BIG(true),
  oreille: id => `<rect width="100" height="100" fill="${ANIMALS[id].fur}"/><circle cx="50" cy="50" r="34" fill="#f7a8b8"/><circle cx="50" cy="50" r="16" fill="#5a2a2a"/>
    <g class="z-beat" data-o="50 50"><circle cx="44" cy="46" r="10" fill="#a57c1b"/><circle cx="58" cy="58" r="8" fill="#8b6914"/><circle cx="56" cy="40" r="5" fill="#c8a14a"/></g>`,
  dent: () => `<rect width="100" height="100" fill="#ffd6dc"/><path d="M0 0 L100 0 L60 50 Z" fill="#fff9a8" opacity=".6"/>
    <g fill="#fff" stroke="#c9d3e0" stroke-width="2">${[14, 38, 62, 86].map(x => `<rect x="${x - 10}" y="34" width="20" height="30" rx="7"/>`).join('')}</g>
    <circle cx="62" cy="46" r="6" fill="#6b4226"/><g class="z-beat" data-o="62 76"><ellipse cx="62" cy="76" rx="14" ry="8" fill="#ff3b3b" opacity=".6"/></g>`,
  faim: () => `<rect width="100" height="100" fill="#fff7e6"/>${WAVE(WAVE_GLOU, '#a0522d', 30)}
    <path d="M30 80 h40 q-2 14 -20 14 q-18 0 -20 -14z" fill="#f4a261" stroke="#b5651d" stroke-width="2.5"/>`,
  peur: () => `<rect width="100" height="100" fill="#ffeef1"/>${WAVE(WAVE_FAST, '#e63946')}
    <g class="z-beat" data-o="78 22"><path transform="translate(66 10) scale(.24)" d="${HEART_D}" fill="#ff3b5c"/></g>`,
};
/* Rien à trouver avec cet outil ici : tout va bien. */
const ZOOM_OK = {
  loupe: id => `${FUR(ANIMALS[id])}${miniStar(70, 30, 8, '#ffd23f')}${miniStar(30, 70, 6, '#ffd23f')}`,
  stetho: () => `<rect width="100" height="100" fill="#eefaf3"/>${WAVE(WAVE_CALM, '#3cb371')}
    <path transform="translate(70 12) scale(.18)" d="${HEART_D}" fill="#ff9fae"/>`,
  lampe: () => MOUTH_BIG(false),
  thermometre: () => THERMO_BIG(false, '#e6f4ff'),
};


/* Icônes du plateau et de la mallette (viewBox 0 0 100 100) */
const TOOL_ICON = {
  pansement: `<svg viewBox="0 0 100 100"><g transform="rotate(-35 50 50)">
      <rect x="8" y="34" width="84" height="32" rx="16" fill="#f6c99a" stroke="#c98d55" stroke-width="3"/>
      <rect x="36" y="36" width="28" height="28" rx="5" fill="#fbe7d1"/>
      <g fill="#c98d55"><circle cx="20" cy="45" r="2"/><circle cx="26" cy="55" r="2"/><circle cx="74" cy="45" r="2"/><circle cx="80" cy="55" r="2"/></g></g></svg>`,
  thermometre: `<svg viewBox="0 0 100 100"><g transform="rotate(35 50 50)">
      <rect x="40" y="6" width="20" height="70" rx="10" fill="#fff" stroke="#8aa0b8" stroke-width="3"/>
      <rect class="mercure" x="46" y="30" width="8" height="50" rx="4" fill="#e63946"/>
      <circle cx="50" cy="82" r="13" fill="#e63946" stroke="#8aa0b8" stroke-width="3"/>
      <path d="M60 22 h6 M60 34 h6 M60 46 h6 M60 58 h6" stroke="#8aa0b8" stroke-width="2.5" stroke-linecap="round"/></g></svg>`,
  calin: `<svg viewBox="0 0 100 100"><path d="M50 88 C10 62 6 36 22 22 C36 10 48 20 50 30 C52 20 64 10 78 22 C94 36 90 62 50 88Z" fill="#ff5c7a" stroke="#d63a5a" stroke-width="3"/>
      <path d="M28 32 Q30 24 38 24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></svg>`,
  biberon: `<svg viewBox="0 0 100 100"><g transform="rotate(-20 50 50)">
      <path d="M44 4 q6 -4 12 0 l3 14 h-18z" fill="#f2b880" stroke="#c98d55" stroke-width="2"/>
      <rect x="34" y="16" width="32" height="10" rx="3" fill="#5fa8e8"/>
      <rect x="32" y="26" width="36" height="66" rx="12" fill="#eef6ff" stroke="#8aa0b8" stroke-width="3"/>
      <rect class="lait" x="35" y="40" width="30" height="49" rx="9" fill="#fff"/>
      <path d="M58 46 h8 M58 58 h8 M58 70 h8" stroke="#8aa0b8" stroke-width="2.5" stroke-linecap="round"/></g></svg>`,  desinfectant: `<svg viewBox="0 0 100 100"><rect x="30" y="38" width="40" height="56" rx="10" fill="#e8f6ff" stroke="#4a90c8" stroke-width="3"/>
      <rect x="36" y="56" width="28" height="22" rx="4" fill="#6ec3ff"/><path d="M50 60 v14 M43 67 h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <rect x="40" y="24" width="20" height="16" rx="3" fill="#4a90c8"/><path d="M40 26 h-14 v8 h14z" fill="#4a90c8"/><path d="M58 32 l10 14" stroke="#2f6fa8" stroke-width="5" stroke-linecap="round"/>
      <g fill="#9fd8ff"><circle cx="16" cy="26" r="3.5"/><circle cx="9" cy="36" r="2.5"/><circle cx="12" cy="16" r="2.5"/></g></svg>`,
  pince: `<svg viewBox="0 0 100 100"><g transform="rotate(30 50 50)" fill="none" stroke-linecap="round">
      <path d="M47 10 Q32 52 46 90" stroke="#7d8a99" stroke-width="9"/><path d="M53 10 Q68 52 54 90" stroke="#7d8a99" stroke-width="9"/>
      <path d="M47 10 Q32 52 46 90" stroke="#dfe5ec" stroke-width="4"/><path d="M53 10 Q68 52 54 90" stroke="#dfe5ec" stroke-width="4"/>
      <rect x="42" y="4" width="16" height="10" rx="4" fill="#7d8a99" stroke="none"/></g></svg>`,
  glace: `<svg viewBox="0 0 100 100"><rect x="14" y="30" width="72" height="54" rx="22" fill="#9fd8ff" stroke="#4a90c8" stroke-width="3"/><rect x="40" y="18" width="20" height="14" rx="4" fill="#4a90c8"/>
      <g fill="#fff" opacity=".9"><rect x="28" y="44" width="15" height="15" rx="3" transform="rotate(-12 35 51)"/><rect x="52" y="48" width="15" height="15" rx="3" transform="rotate(14 59 55)"/><rect x="40" y="63" width="13" height="13" rx="3"/></g>
      <path d="M24 42 q4 -6 10 -6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
  bandage: `<svg viewBox="0 0 100 100"><path d="M50 62 L94 70 L92 88 L48 78Z" fill="#fff" stroke="#b9c4d0" stroke-width="2.5"/>
      <circle cx="42" cy="52" r="32" fill="#fff" stroke="#b9c4d0" stroke-width="3"/><circle cx="42" cy="52" r="22" fill="none" stroke="#e3e9ef" stroke-width="3"/>
      <circle cx="42" cy="52" r="11" fill="#e3e9ef" stroke="#b9c4d0" stroke-width="3"/></svg>`,
  creme: `<svg viewBox="0 0 100 100"><g transform="rotate(-30 50 50)"><path d="M30 20 h40 l-6 56 h-28z" fill="#fff" stroke="#e58fb0" stroke-width="3" stroke-linejoin="round"/>
      <rect x="26" y="12" width="48" height="10" rx="3" fill="#e58fb0"/><rect x="40" y="76" width="20" height="12" rx="3" fill="#ffd23f"/>
      <path d="M40 42 q10 -10 20 0 q-10 10 -20 0z" fill="#ffc2d6"/></g><path d="M74 86 q8 -14 16 0 q-8 6 -16 0z" fill="#fff" stroke="#e58fb0" stroke-width="2.5"/></svg>`,
  linge: `<svg viewBox="0 0 100 100"><path d="M12 38 Q50 26 88 38 L82 76 Q50 66 18 76Z" fill="#7ec8f0" stroke="#3d8fc4" stroke-width="3" stroke-linejoin="round"/>
      <path d="M18 50 Q50 40 84 50" fill="none" stroke="#bfe6fa" stroke-width="4"/><path d="M20 62 Q50 54 82 62" fill="none" stroke="#bfe6fa" stroke-width="4"/>
      <g fill="#4fb8ee"><path d="M34 80 q5 9 0 13 q-5 -4 0 -13z"/><path d="M62 78 q5 9 0 13 q-5 -4 0 -13z"/></g></svg>`,
  sirop: `<svg viewBox="0 0 100 100"><path d="M16 88 L56 48" stroke="#b9c4d0" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="68" cy="36" rx="22" ry="16" transform="rotate(-42 68 36)" fill="#e3e9ef" stroke="#8aa0b8" stroke-width="3"/>
      <ellipse class="sirop" cx="68" cy="36" rx="15" ry="10" transform="rotate(-42 68 36)" fill="#e0457b"/></svg>`,
  cotonTige: `<svg viewBox="0 0 100 100"><g transform="rotate(-40 50 50)"><rect x="46" y="16" width="8" height="68" rx="4" fill="#9fd8ff"/>
      <ellipse cx="50" cy="16" rx="10" ry="14" fill="#fff" stroke="#c9d3e0" stroke-width="2.5"/><ellipse cx="50" cy="84" rx="10" ry="14" fill="#fff" stroke="#c9d3e0" stroke-width="2.5"/></g></svg>`,
  brosse: `<svg viewBox="0 0 100 100"><g transform="rotate(-35 50 50)"><rect x="46" y="36" width="12" height="60" rx="6" fill="#4fb8ee"/><rect x="44" y="6" width="16" height="34" rx="5" fill="#4fb8ee"/>
      <rect x="30" y="8" width="14" height="30" rx="2" fill="#fff" stroke="#c9d3e0" stroke-width="2"/><path d="M30 14 h14 M30 20 h14 M30 26 h14 M30 32 h14" stroke="#c9d3e0" stroke-width="1.5"/>
      <path d="M26 10 q-8 6 -2 14 q-6 6 0 12" fill="none" stroke="#7ed4ff" stroke-width="5" stroke-linecap="round"/></g></svg>`,
  bain: `<svg viewBox="0 0 100 100"><path d="M8 46 h84 v10 q0 26 -28 26 h-28 q-28 0 -28 -26z" fill="#fff" stroke="#4fb8ee" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M24 82 l-4 10 M76 82 l4 10" stroke="#4fb8ee" stroke-width="4" stroke-linecap="round"/>
      <g fill="#e8f6ff" stroke="#9fd8ff" stroke-width="2.5"><circle cx="24" cy="40" r="10"/><circle cx="44" cy="32" r="13"/><circle cx="64" cy="36" r="11"/><circle cx="80" cy="40" r="8"/><circle cx="56" cy="14" r="6"/><circle cx="32" cy="16" r="4"/></g></svg>`,
  couverture: `<svg viewBox="0 0 100 100"><rect x="12" y="18" width="46" height="28" rx="12" fill="#fff" stroke="#c9d3e0" stroke-width="3"/>
      <path d="M8 42 h84 v36 q0 10 -10 10 h-64 q-10 0 -10 -10z" fill="#b39ddb" stroke="#7e57c2" stroke-width="3"/><path d="M8 54 h84" stroke="#d1c4e9" stroke-width="5"/>
      ${miniStar(30, 72, 6, '#ffd23f')}${miniStar(70, 70, 5, '#ffd23f')}<path d="M74 14 a10 10 0 1 0 10 14 a7 7 0 1 1 -10 -14z" fill="#ffd23f"/></svg>`,
  loupe: `<svg viewBox="0 0 100 100"><path d="M60 60 L88 88" stroke="#8b5a2b" stroke-width="13" stroke-linecap="round"/>
      <circle cx="40" cy="40" r="28" fill="#e8f6ff" stroke="#5d6b7a" stroke-width="7"/><path d="M26 32 q6 -12 18 -12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
  stetho: `<svg viewBox="0 0 100 100"><path d="M28 10 v26 q0 22 22 22 q22 0 22 -22 v-26" fill="none" stroke="#5d6b7a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="28" cy="10" r="5" fill="#5d6b7a"/><circle cx="72" cy="10" r="5" fill="#5d6b7a"/>
      <path d="M50 58 v10 q0 14 16 14" fill="none" stroke="#5d6b7a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="74" cy="80" r="14" fill="#c7d0db" stroke="#5d6b7a" stroke-width="4"/><circle cx="74" cy="80" r="6" fill="#8aa0b8"/></svg>`,
  lampe: `<svg viewBox="0 0 100 100"><path class="faisceau" d="M52 42 L94 18 L94 82 L52 58Z" fill="#fff3a6"/>
      <rect x="6" y="40" width="42" height="20" rx="6" fill="#5fa8e8" stroke="#2f6fa8" stroke-width="3"/><rect x="44" y="35" width="10" height="30" rx="3" fill="#ffd23f" stroke="#c99a00" stroke-width="2.5"/></svg>`,
};
/* Soins posés sur le doudou (repère du dessin), restent jusqu'à son départ */
const LINGE = (x, y) => `<g class="linge"><g transform="translate(${x} ${y})"><path d="M-26 -8 Q0 -16 26 -8 L23 9 Q0 3 -23 9Z" fill="#7ec8f0" stroke="#3d8fc4" stroke-width="2"/>
  <path d="M-21 0 Q0 -6 21 0" stroke="#bfe6fa" stroke-width="2.5" fill="none"/></g></g>`;
const BANDAGE = (x, y) => `<g class="bandage">${[-13, -5, 3, 11].map(dy => `<g class="tour"><rect x="${x - 17}" y="${y + dy - 4}" width="34" height="9" rx="4"
  transform="rotate(-8 ${x} ${y + dy})" fill="#fff" stroke="#c9d3e0" stroke-width="1.5"/></g>`).join('')}</g>`;
const BLANKET = `<g class="blanket"><path d="M34 150 Q100 134 166 150 L172 216 Q100 230 28 216Z" fill="#b39ddb" stroke="#7e57c2" stroke-width="3"/>
  <path d="M38 162 Q100 148 162 162" stroke="#d1c4e9" stroke-width="5" fill="none"/>${miniStar(70, 190, 6, '#ffd23f')}${miniStar(126, 196, 5, '#ffd23f')}${miniStar(100, 178, 4, '#ffd23f')}</g>`;
const ZZZ = c => `<svg viewBox="0 0 100 100"><path d="M24 24 h44 l-44 50 h48" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const BUBBLE = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#e8f6ff" fill-opacity=".75" stroke="#9fd8ff" stroke-width="5"/>
  <path d="M28 36 q6 -12 18 -14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;
const SNOW = `<svg viewBox="0 0 100 100"><g stroke="#7ed4ff" stroke-width="9" stroke-linecap="round"><path d="M50 8 v84 M14 29 l72 42 M14 71 l72 -42"/></g></svg>`;


const PLASTER = (x, y) => `<g class="plaster" data-x="${x}" data-y="${y}"><g transform="translate(${x} ${y}) rotate(-25)">
  <rect x="-20" y="-8" width="40" height="16" rx="8" fill="#f6c99a" stroke="#c98d55" stroke-width="1.5"/>
  <rect x="-7" y="-7" width="14" height="14" rx="3" fill="#fbe7d1"/></g></g>`;

/* Tampon du carnet : la tête du doudou content + l'outil qui l'a soigné, à l'encre */
function STAMP(id, tool, tilt = 0) {
  const a = ANIMALS[id];
  return `<svg viewBox="0 0 120 120" class="stamp-svg"><g transform="rotate(${tilt} 60 60)">
    <circle cx="60" cy="60" r="54" fill="#fff" stroke="${a.dark}" stroke-width="5" stroke-dasharray="7 4"/>
    <g transform="translate(18 14) scale(.42)">
      ${HEAD(a)}${FACES.content()}</g>
    <g transform="translate(66 66) scale(.36)">${TOOL_ICON[tool].replace('<svg viewBox="0 0 100 100">', '').replace(/<\/svg>$/, '')}</g>
    <g fill="${a.dark}" opacity=".55"><circle cx="26" cy="92" r="5"/><circle cx="19" cy="83" r="2.6"/><circle cx="25" cy="80" r="2.6"/><circle cx="32" cy="83" r="2.6"/></g>
  </g></svg>`;
}

const STAR = c => `<svg viewBox="0 0 100 100"><path d="M50 5 L61 38 L96 38 L68 59 L79 93 L50 72 L21 93 L32 59 L4 38 L39 38Z" fill="${c}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg>`;
const NOTE = c => `<svg viewBox="0 0 100 100"><path d="M38 78 V22 L80 12 V66" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <ellipse cx="28" cy="78" rx="14" ry="11" fill="${c}"/><ellipse cx="70" cy="68" rx="14" ry="11" fill="${c}"/></svg>`;
const HEART = c => `<svg viewBox="0 0 100 100"><path d="M50 88 C10 62 6 36 22 22 C36 10 48 20 50 30 C52 20 64 10 78 22 C94 36 90 62 50 88Z" fill="${c}"/></svg>`;
const CARNET_ICON = `<svg viewBox="0 0 100 100"><rect x="18" y="10" width="64" height="80" rx="8" fill="#5fa8e8" stroke="#2f6fa8" stroke-width="4"/>
  <rect x="18" y="10" width="12" height="80" rx="4" fill="#2f6fa8"/>
  <path d="M56 34 v24 M44 46 h24" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>`;

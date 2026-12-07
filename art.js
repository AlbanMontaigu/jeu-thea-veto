/* ====== Le vétérinaire des doudous : dessins SVG ======
   - animalSVG(id) : le doudou assis (viewBox 0 -20 200 250), avec des calques vides que le moteur remplit :
       .face (expression), .bobo (le mal visible), .soins (pansements posés, restent jusqu'au départ)
   - FACES[état](animal) : triste | ok | content | cri | non | aie | dodo
   - BOBO_ART[bobo](animal, zone) : le bobo qui se voit (niveau 1, ou après l'examen)
   - HINT_ART[indice](animal, zone) : l'indice avant l'examen (la zone rougit et pulse, il se gratte, tousse, tremble… ; jamais de membre en plus)
   - ZOOM_ART[bobo](animal, outil) / ZOOM_OK[outil](animal) : ce que montre la bulle d'examen (viewBox 0 0 100 100)
   - TOOL_ICON[outil] : icônes du plateau et de la mallette (viewBox 0 0 100 100)
   - PLASTER, BANDAGE, LINGE, BLANKET : soins posés ; STAMP(animal, outil) : tampon du carnet ; STAR, NOTE, ZZZ, BUBBLE */

/* Couleurs : mix(a, b, t) mélange deux teintes #rrggbb ; tint / shade éclaircit / assombrit (volumes peints en dégradés). */
function mix(c1, c2, t) {
  const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), a = p(c1), b = p(c2);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const tint = (c, t) => mix(c, '#ffffff', t), shade = (c, t) => mix(c, '#2b1a10', t);

/* Définitions partagées (dégradés par doudou, grain de la peluche, yeux) : un seul <svg> invisible dans la page,
   les dessins y renvoient par url(#…). Ainsi le tampon, les captures et chaque manche gardent les mêmes couleurs. */
function artDefs() {
  Object.entries(ANIMALS).forEach(([k, v]) => { v.id = k; }); // le dessin retrouve ses dégradés par l'id
  const rg = (id, c0, c1, c2, cx = .38, cy = .3) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r=".78">
    <stop offset="0" stop-color="${c0}"/><stop offset=".55" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`;
  const per = Object.entries(ANIMALS).map(([id, a]) => {
    const inner = a.inner || '#ffb3c7';
    return rg(`fur-${id}`, tint(a.fur, .32), a.fur, shade(a.fur, .2)) + rg(`light-${id}`, tint(a.light, .7), a.light, shade(a.light, .1))
      + rg(`dark-${id}`, tint(a.dark, .25), a.dark, shade(a.dark, .25)) + rg(`inner-${id}`, tint(inner, .4), inner, shade(inner, .15), .5, .4);
  }).join('');
  return `<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false"><defs>${per}
    ${rg('oeil', '#7a563c', '#2b1a10', '#0d0704', .36, .3)}${rg('truffe', '#6a5048', '#2b1a10', '#120a05', .35, .3)}
    <radialGradient id="ombre-sol"><stop offset="0" stop-color="#3a2a1a" stop-opacity=".32"/><stop offset=".7" stop-color="#3a2a1a" stop-opacity=".12"/><stop offset="1" stop-color="#3a2a1a" stop-opacity="0"/></radialGradient>
    <radialGradient id="lustre" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <pattern id="poil" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
      <g stroke-linecap="round" stroke-width=".9" fill="none"><path d="M1.5 1.5 l1 2.4 M6 2 l-.6 2.6 M3.5 6 l1.2 2" stroke="#fff" stroke-opacity=".2"/>
      <path d="M4 .5 l.8 2 M8 5.5 l-.8 2.2 M.8 5.5 l.6 2" stroke="#3a2412" stroke-opacity=".09"/></g></pattern>
  </defs></svg>`;
}
document.body.insertAdjacentHTML('afterbegin', artDefs());

/* Une forme en peluche : fond en dégradé, liseré doux, petites touffes tout autour, grain du tissu.
   s = la forme sans fill (ex. 'circle cx="100" cy="78" r="50"'). */
const plush = (s, fill, edge, grain = true) => `<${s} fill="${fill}" stroke="${edge}" stroke-width="1.8" stroke-opacity=".5"/>
  <${s} fill="${grain ? 'url(#poil)' : 'none'}" stroke="${edge}" stroke-width="3" stroke-dasharray=".1 3.6" stroke-linecap="round" stroke-opacity=".3"/>`;
// une couture (points de fil) : décor de doudou
const stitch = (s, c, o = .5) => `<${s} fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="3 2.6" stroke-linecap="round" stroke-opacity="${o}"/>`;
const F = id => `url(#fur-${id})`, L = id => `url(#light-${id})`, D = id => `url(#dark-${id})`, I = id => `url(#inner-${id})`;
const edgeOf = a => shade(a.fur, .45);

const EARS = {
  // derrière la tête
  back: {
    pointy: a => `${plush('path d="M54 60 Q52 24 62 8 Q80 18 98 40 Z"', F(a.id), edgeOf(a))}${plush('path d="M146 60 Q148 24 138 8 Q120 18 102 40 Z"', F(a.id), edgeOf(a))}
      <path d="M64 48 Q62 28 66 18 Q78 26 88 40 Z" fill="${I(a.id)}"/><path d="M136 48 Q138 28 134 18 Q122 26 112 40 Z" fill="${I(a.id)}"/>
      <g stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"><path d="M68 40 l4 -6 M72 44 l5 -4 M132 40 l-4 -6 M128 44 l-5 -4"/></g>`,
    long: a => `<g transform="rotate(-8 82 40)">${plush('ellipse cx="82" cy="6" rx="15" ry="41"', F(a.id), edgeOf(a))}<ellipse cx="82" cy="10" rx="7.5" ry="30" fill="${I(a.id)}"/></g>
      <g transform="rotate(8 118 40)">${plush('ellipse cx="118" cy="6" rx="15" ry="41"', F(a.id), edgeOf(a))}<ellipse cx="118" cy="10" rx="7.5" ry="30" fill="${I(a.id)}"/></g>`,
    round: a => `${plush('circle cx="58" cy="40" r="19"', F(a.id), edgeOf(a))}${plush('circle cx="142" cy="40" r="19"', F(a.id), edgeOf(a))}
      <circle cx="58" cy="41" r="10" fill="${L(a.id)}"/><circle cx="142" cy="41" r="10" fill="${L(a.id)}"/>`,
    floppy: () => '',
    fold: a => `<g transform="rotate(-6 70 40)">${plush('path d="M74 46 Q44 48 26 30 Q36 14 54 14 Q72 18 90 34 Z"', F(a.id), edgeOf(a))}<path d="M70 40 Q48 40 36 30 Q44 22 56 22 Q70 26 80 34 Z" fill="${I(a.id)}"/></g>
      <g transform="rotate(6 130 40)">${plush('path d="M126 46 Q156 48 174 30 Q164 14 146 14 Q128 18 110 34 Z"', F(a.id), edgeOf(a))}<path d="M130 40 Q152 40 164 30 Q156 22 144 22 Q130 26 120 34 Z" fill="${I(a.id)}"/></g>`,
    big: a => `${plush('circle cx="50" cy="32" r="29"', F(a.id), edgeOf(a))}${plush('circle cx="150" cy="32" r="29"', F(a.id), edgeOf(a))}
      <circle cx="51" cy="33" r="18" fill="${I(a.id)}"/><circle cx="149" cy="33" r="18" fill="${I(a.id)}"/>`,
  },
  // devant la tête (oreilles qui pendent)
  front: {
    floppy: a => `<g transform="rotate(18 54 80)">${plush('ellipse cx="54" cy="80" rx="16" ry="33"', D(a.id), shade(a.dark, .4))}${stitch('ellipse cx="54" cy="82" rx="10" ry="26"', tint(a.dark, .5), .6)}</g>
      <g transform="rotate(-18 146 80)">${plush('ellipse cx="146" cy="80" rx="16" ry="33"', D(a.id), shade(a.dark, .4))}${stitch('ellipse cx="146" cy="82" rx="10" ry="26"', tint(a.dark, .5), .6)}</g>`,
    pointy: () => '', long: () => '', round: () => '', fold: () => '', big: () => '',
  },
};

// queues : un trait épais à liseré (le fond foncé dépasse un peu), puis le poil
const tailStroke = (d, a, w, c = a.fur) => `<path d="${d}" fill="none" stroke="${shade(c, .35)}" stroke-width="${w + 3}" stroke-linecap="round" stroke-opacity=".55"/>
  <path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${tint(c, .35)}" stroke-width="${w * .3}" stroke-linecap="round" stroke-opacity=".7" transform="translate(-1.5 -1.5)"/>`;
const TAILS = {
  wag:    a => tailStroke('M148 182 Q176 172 178 140', a, 14),
  curl:   a => tailStroke('M146 190 Q192 192 186 160 Q182 138 168 144', a, 12),
  pompon: a => plush('circle cx="158" cy="198" r="16"', L(a.id), '#c9c0d6'),
  short:  a => plush('circle cx="156" cy="198" r="12"', F(a.id), edgeOf(a)),
  twist:  a => tailStroke('M146 186 Q164 188 166 174 Q168 160 158 164 Q150 170 160 178 Q170 184 178 172', a, 5, a.dark),
  string: a => tailStroke('M146 196 Q188 204 188 178 Q188 156 172 150', a, 5, a.inner),
};

/* La tête (aussi pour le tampon) : oreilles, tête, couture, museau, nez (ou groin du cochon) */
function HEAD(a) {
  const e = edgeOf(a);
  const nose = a.snout
    ? `${plush('ellipse cx="100" cy="92" rx="17" ry="12"', I(a.id), a.dark, false)}<ellipse cx="94" cy="92" rx="3.2" ry="4.6" fill="${a.dark}"/><ellipse cx="106" cy="92" rx="3.2" ry="4.6" fill="${a.dark}"/>
      <ellipse cx="95" cy="85.5" rx="6" ry="2.2" fill="#fff" opacity=".55"/>`
    : `<path d="M91 87 Q91 82 100 82 Q109 82 109 87 Q109 93 100 96 Q91 93 91 87 Z" fill="url(#truffe)"/><ellipse cx="96.5" cy="85" rx="3.4" ry="1.8" fill="#fff" opacity=".75"/>
      <path d="M100 96 V101" stroke="${shade(a.light, .45)}" stroke-width="1.6" stroke-linecap="round"/>`;
  return `${EARS.back[a.ears](a)}${plush('circle cx="100" cy="78" r="50"', F(a.id), e)}
    <ellipse cx="80" cy="50" rx="22" ry="13" fill="url(#lustre)" transform="rotate(-20 80 50)"/>
    <path d="M100 29 Q101 38 100 47" fill="none" stroke="${e}" stroke-width="1.5" stroke-dasharray="2.6 2.4" stroke-linecap="round" stroke-opacity=".45"/>
    <circle cx="66" cy="95" r="9" fill="#ff8fa3" opacity=".22"/><circle cx="134" cy="95" r="9" fill="#ff8fa3" opacity=".22"/>
    ${EARS.front[a.ears](a)}
    ${plush('ellipse cx="100" cy="98" rx="26" ry="18"', L(a.id), shade(a.light, .35), false)}${nose}`;
}

function animalSVG(id) {
  const a = ANIMALS[id], e = edgeOf(a), pad = I(id);
  const whiskers = a.whiskers ? `<g stroke="${a.dark}" stroke-width="1.5" stroke-linecap="round" opacity=".6" fill="none">
      <path d="M76 96 Q62 90 50 90"/><path d="M76 101 Q62 102 50 105"/><path d="M124 96 Q138 90 150 90"/><path d="M124 101 Q138 102 150 105"/></g>` : '';
  // assis, vu de face : 2 jambes devant (semelle tournée vers nous : coussinet + trois doigts), x = centre du pied
  const leg = (x, m) => `${plush(`ellipse cx="${x - 4 * m}" cy="196" rx="24" ry="16"`, F(id), e)}
    ${plush(`ellipse cx="${x}" cy="204" rx="16" ry="17"`, F(id), e)}
    <ellipse cx="${x}" cy="209" rx="8.5" ry="6.5" fill="${pad}"/>${[-8, 0, 8].map(dx => `<circle cx="${x + dx}" cy="${dx ? 197 : 195}" r="3.1" fill="${pad}"/>`).join('')}`;
  // 2 bras attachés à l'épaule (x, 124), le long du corps, la main posée sur le côté du ventre ; m = côté (1 gauche, -1 droite)
  const arm = (x, m) => `<g class="bras" data-o="${x} 124">${plush(`ellipse cx="${x + 4 * m}" cy="150" rx="13.5" ry="27" transform="rotate(${-14 * m} ${x + 4 * m} 150)"`, F(id), e)}
    <path d="M${x + 4 * m} 170 q${2.5 * m} 4 ${7 * m} 2 M${x + 2 * m} 173 q${3 * m} 3.5 ${7 * m} 1" fill="none" stroke="${e}" stroke-width="1.4" stroke-linecap="round" stroke-opacity=".5"/></g>`;
  return `<svg viewBox="0 -20 200 250" class="animal-svg" data-animal="${id}">
    <ellipse cx="100" cy="222" rx="72" ry="10" fill="url(#ombre-sol)"/>
    <g class="tail">${TAILS[a.tail](a)}</g>
    ${plush('ellipse cx="100" cy="160" rx="52" ry="52"', F(id), e)}
    <ellipse cx="100" cy="124" rx="40" ry="12" fill="${shade(a.fur, .5)}" opacity=".22"/>
    ${plush('ellipse cx="100" cy="162" rx="30" ry="33"', L(id), shade(a.light, .3), false)}
    ${stitch('ellipse cx="100" cy="162" rx="25.5" ry="28.5"', shade(a.light, .5), .45)}
    ${leg(78, 1)}${leg(122, -1)}
    ${arm(56, 1)}${arm(144, -1)}
    ${HEAD(a)}
    ${whiskers}
    <g class="bobo"></g>
    <g class="face"></g>
    <g class="soins"></g>
  </svg>`;
}

/* Expressions : yeux à (80,70) et (120,70), bouche sous le nez (100,100). Yeux brillants comme des boutons de verre. */
const INK = '#2b2118';
const EYE = (x, y, r = 7.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#oeil)"/><circle cx="${x + r * .32}" cy="${y - r * .38}" r="${r * .38}" fill="#fff"/>
  <circle cx="${x - r * .35}" cy="${y + r * .4}" r="${r * .16}" fill="#fff" opacity=".8"/>`;
const CHEEKS = o => `<circle cx="67" cy="93" r="8" fill="#ff7f99" opacity="${o}"/><circle cx="133" cy="93" r="8" fill="#ff7f99" opacity="${o}"/>`;
const FACES = {
  ok: () => `${EYE(80, 70)}${EYE(120, 70)}
    <path d="M90 102 Q95 108 100 102 Q105 108 110 102" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  triste: () => `${EYE(80, 72, 8)}${EYE(120, 72, 8)}
    <path d="M74 78 q6 3 12 0 M114 78 q6 3 12 0" fill="none" stroke="#9fd8ff" stroke-width="2" stroke-linecap="round" opacity=".9"/>
    <path d="M68 59 Q78 51 90 53" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M132 59 Q122 51 110 53" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M90 110 Q100 102 110 110" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  content: () => `<path d="M71 72 Q80 61 89 72" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M111 72 Q120 61 129 72" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M86 101 Q100 124 114 101 Z" fill="#b3263e" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M93 111 Q100 106 107 111 Q104 117 100 117 Q96 117 93 111 Z" fill="#ff7a93"/>${CHEEKS(.6)}`,
  cri: () => `<path d="M71 72 Q80 61 89 72" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M111 72 Q120 61 129 72" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="100" cy="110" rx="10" ry="12" fill="#b3263e" stroke="${INK}" stroke-width="2.5"/><ellipse cx="100" cy="115" rx="6" ry="4" fill="#ff7a93"/>${CHEEKS(.6)}`,
  non: () => `<path d="M73 70 L87 70" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M113 70 L127 70" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M91 106 L109 106" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  aie: () => `<path d="M71 63 L86 70 L71 77" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M129 63 L114 70 L129 77" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M88 108 q4 -5 8 0 q4 5 8 0 q4 -5 8 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  dodo: () => `<path d="M71 70 Q80 77 89 70" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M111 70 Q120 77 129 70" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="100" cy="108" rx="4" ry="5" fill="#b3263e"/>${CHEEKS(.45)}`,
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
  /* --- ajoutés le 29/11/2026 --- */
  rhume: () => `<g class="anim-pulse" data-o="100 89"><ellipse cx="100" cy="89" rx="13" ry="10" fill="#ff5c5c" opacity=".55"/></g>
    <g class="anim-sweat" fill="#cdeeff" stroke="#7cc8ff" stroke-width="1.5"><path d="M95 95 q6 11 0 16 q-6 -5 0 -16z"/></g>${SNEEZE}`,
  poussiere: () => `<g class="anim-pulse" data-o="80 70"><circle cx="80" cy="70" r="15" fill="#ff5c5c" opacity=".4"/></g>
    <g class="anim-tears" fill="#6ec3ff"><path d="M74 80 q5 9 0 13 q-5 -4 0 -13z"/></g><circle cx="86" cy="64" r="2.6" fill="#7d6b5a"/>`,
  flou: () => `<g fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" opacity=".6"><path d="M64 60 l-6 -4 M64 80 l-6 4 M136 60 l6 -4 M136 80 l6 4"/></g>
    ${THOUGHT(`<g opacity=".55">${miniStar(170, -6, 11, '#ffb703')}</g><g opacity=".45">${miniStar(182, -4, 11, '#ffd23f')}</g>`)}`,
  piqure: a => { const [x, y] = ANIMALS[a].tailPt; return `<g class="anim-pulse" data-o="${x} ${y}"><circle cx="${x}" cy="${y}" r="13" fill="#ff5c5c" opacity=".45"/><circle cx="${x}" cy="${y}" r="7" fill="#ff8a8a"/></g>
    <g class="echarde"><path d="M${x} ${y} l7 -9" stroke="#2b2118" stroke-width="3" stroke-linecap="round"/></g>${BEE(x + 26, y - 30)}`; },
  coupSoleil: () => `<g class="anim-pulse" data-o="100 44"><ellipse cx="100" cy="44" rx="36" ry="17" fill="#ff5c3b" opacity=".45"/></g>
    <circle cx="66" cy="94" r="10" fill="#ff5c3b" opacity=".45"/><circle cx="134" cy="94" r="10" fill="#ff5c3b" opacity=".45"/>
    <g class="anim-spin" data-o="160 4">${SUN(160, 4, 13)}</g>`,
  hoquet: () => `<g class="anim-beat" data-o="100 134"><circle cx="100" cy="134" r="10" fill="#7cc8ff" opacity=".55"/></g>
    <g class="anim-bubble" fill="#e8f6ff" stroke="#9fd8ff" stroke-width="2"><circle cx="124" cy="104" r="4"/><circle cx="136" cy="92" r="6"/><circle cx="150" cy="78" r="8"/></g>`,
  malVentre: () => `<g class="anim-tummy" fill="none" stroke="#5fae5a" stroke-width="3" stroke-linecap="round" opacity=".85">
      <path d="M100 160 m-4 0 a4 4 0 1 1 8 0 a8 8 0 1 1 -16 0 a12 12 0 1 1 24 0"/></g>
    <g class="anim-sweat" fill="#7cc8ff" stroke="#fff" stroke-width="1.5"><path d="M150 50 q6 10 0 14 q-6 -4 0 -14z"/></g>`,
  poux: () => `<g class="anim-hop">${[[82, 40], [106, 32], [124, 48], [94, 52]].map(([x, y]) => BUG(x, y, .8)).join('')}</g>`,
  griffes: () => `<g class="anim-pulse" data-o="80 206"><ellipse cx="80" cy="206" rx="16" ry="10" fill="#ff8a8a" opacity=".35"/></g>
    <g class="griffe" stroke="#e8d3a6" stroke-width="5" stroke-linecap="round"><path d="M70 212 q-4 10 -10 16"/><path d="M80 215 q0 11 -4 18"/><path d="M90 212 q4 10 2 17"/></g>
    <g class="griffe" stroke="#7a6640" stroke-width="1.5" stroke-linecap="round" fill="none"><path d="M70 212 q-4 10 -10 16"/><path d="M80 215 q0 11 -4 18"/><path d="M90 212 q4 10 2 17"/></g>`,
  tique: a => { const [x, y] = ANIMALS[a].earPt; return `<g class="anim-pulse" data-o="${x} ${y}"><circle cx="${x}" cy="${y}" r="12" fill="#ff8a8a" opacity=".4"/></g>
    <g class="tique">${TICK(x, y, 1)}</g>${OUCH(x, y)}`; },
  froid: () => `<ellipse cx="100" cy="89" rx="11" ry="8" fill="#7cc8ff" opacity=".6"/>
    <circle cx="66" cy="94" r="10" fill="#9fd8ff" opacity=".5"/><circle cx="134" cy="94" r="10" fill="#9fd8ff" opacity=".5"/>
    ${SHIVER}<g class="anim-spin" data-o="40 30">${FLAKE(40, 30, 9)}</g><g class="anim-spin" data-o="164 40">${FLAKE(164, 40, 7)}</g>`,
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
const SNEEZE = `<g class="anim-puff" fill="#d6ecff"><circle cx="78" cy="96" r="4"/><circle cx="66" cy="92" r="6"/><circle cx="52" cy="98" r="7"/></g>`;
const SUN = (x, y, r) => `<g fill="#ffd23f"><circle cx="${x}" cy="${y}" r="${r}"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4;
  return `<path d="M${(x + Math.cos(a) * r * 1.3).toFixed(1)} ${(y + Math.sin(a) * r * 1.3).toFixed(1)} L${(x + Math.cos(a) * r * 1.8).toFixed(1)} ${(y + Math.sin(a) * r * 1.8).toFixed(1)}" stroke="#ffb703" stroke-width="3" stroke-linecap="round"/>`; }).join('')}</g>`;
const FLAKE = (x, y, r) => `<g stroke="#7ed4ff" stroke-width="2.5" stroke-linecap="round">${[0, 60, 120].map(d => `<path d="M${x} ${y - r} V${y + r}" transform="rotate(${d} ${x} ${y})"/>`).join('')}</g>`;
const BEE = (x, y) => `<g class="anim-bubble"><ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="#ffd23f" stroke="${INK}" stroke-width="1.5"/>
  <path d="M${x - 2} ${y - 5} v10 M${x + 2} ${y - 5} v10" stroke="${INK}" stroke-width="2"/><ellipse cx="${x - 2}" cy="${y - 8}" rx="4" ry="3" fill="#e8f6ff" opacity=".9"/><ellipse cx="${x + 3}" cy="${y - 8}" rx="4" ry="3" fill="#e8f6ff" opacity=".9"/></g>`;
const TICK = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g stroke="#3a2a1a" stroke-width="1.4" stroke-linecap="round" fill="none">
  <path d="M-4 -2 l-5 -3 M-4 1 l-6 0 M-4 3 l-5 3 M4 -2 l5 -3 M4 1 l6 0 M4 3 l5 3"/></g><ellipse cy="1" rx="5.5" ry="6.5" fill="#5a3a2a"/><circle cy="-6" r="2.4" fill="#3a2a1a"/></g>`;
const PUFFS = `<g class="anim-puff" fill="#c9d3e0"><circle cx="72" cy="116" r="5"/><circle cx="60" cy="110" r="7"/><circle cx="46" cy="118" r="8"/></g>`;
const SHIVER = `<g class="anim-shiver" fill="none" stroke="#7cc8ff" stroke-width="3" stroke-linecap="round">
  <path d="M40 118 q-6 6 0 12 q6 6 0 12"/><path d="M30 124 q-5 5 0 10 q5 5 0 10"/><path d="M160 118 q6 6 0 12 q-6 6 0 12"/><path d="M170 124 q5 5 0 10 q-5 5 0 10"/></g>`;
const THOUGHT = inner => `<g class="anim-bubble"><circle cx="150" cy="26" r="4" fill="#fff" stroke="#c9d3e0" stroke-width="2"/><circle cx="160" cy="12" r="6" fill="#fff" stroke="#c9d3e0" stroke-width="2"/>
  <ellipse cx="176" cy="-6" rx="22" ry="16" fill="#fff" stroke="#c9d3e0" stroke-width="2"/>${inner}</g>`;
/* Là où ça fait mal : une lueur rouge qui pulse doucement (jamais un membre en plus). */
const SORE = (x, y, r = 14) => `<g class="anim-pulse" data-o="${x} ${y}"><circle cx="${x}" cy="${y}" r="${r}" fill="#ff5c6c" opacity=".3"/><circle cx="${x}" cy="${y}" r="${r * .5}" fill="#ff5c6c" opacity=".25"/></g>`;
const OUCH = (x, y) => `<g class="anim-ouch" stroke="#e63946" stroke-width="3" stroke-linecap="round" fill="none">
  <path d="M${x - 16} ${y - 14} l-6 -6"/><path d="M${x} ${y - 20} v-8"/><path d="M${x + 16} ${y - 14} l6 -6"/></g>`;

/* L'indice, avant l'examen (niveaux 2 et 3) : il montre où ça ne va pas, sans dire quoi. */
const HINT_ART = {
  aie: (id, z) => { const [x, y] = ZONES[z](id); return SORE(x, y) + OUCH(x, y); },
  gratte: id => `<g class="anim-ouch" fill="none" stroke="${ANIMALS[id].dark}" stroke-width="3" stroke-linecap="round" opacity=".7">
      <path d="M84 146 l10 -5 M82 158 l12 -5 M86 170 l10 -5"/></g><g class="anim-scratch" fill="none" stroke="${ANIMALS[id].dark}" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M110 150 l10 -5 M112 162 l10 -5"/></g>`,
  chaud: () => SORE(100, 44, 16) + SHIVER,
  toux: () => PUFFS + `<g class="anim-ouch" stroke="#8aa0b8" stroke-width="2.5" stroke-linecap="round"><path d="M80 104 l-6 -3 M80 112 h-7"/></g>`,
  ventre: id => `<g class="anim-tummy" fill="none" stroke="#a0522d" stroke-width="2.5" stroke-linecap="round" opacity=".75">
      <path d="M76 146 l-6 -4 M76 176 l-6 4"/></g>${SORE(100, 162, 18)}`,
  tremble: () => SHIVER + `<path class="anim-ouch" d="M150 40 q6 10 0 14 q-6 -4 0 -14z" fill="#7cc8ff" stroke="#fff" stroke-width="1.5"/>`,
  atchoum: () => SORE(100, 89, 12) + SNEEZE,
  frotte: () => SORE(80, 70, 13) + `<g class="anim-tears" fill="#6ec3ff"><path d="M74 82 q5 9 0 13 q-5 -4 0 -13z"/></g>`,
  plisse: () => `<g class="anim-ouch" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"><path d="M62 58 l-8 -5 M62 82 l-8 5 M138 58 l8 -5 M138 82 l8 5"/></g>`,
  soleil: () => `<g class="anim-spin" data-o="160 4">${SUN(160, 4, 13)}</g><g class="anim-sweat" fill="#7cc8ff" stroke="#fff" stroke-width="1.5"><path d="M48 42 q6 10 0 14 q-6 -4 0 -14z"/></g>`,
  hic: () => `<g class="anim-beat" data-o="100 134"><circle cx="100" cy="134" r="7" fill="#9fd8ff" opacity=".6"/></g>
    <g class="anim-ouch" stroke="#8aa0b8" stroke-width="2.5" stroke-linecap="round"><path d="M124 100 l7 -4 M126 108 h8"/></g>`,
  grattetete: id => `<g class="anim-ouch" fill="none" stroke="${ANIMALS[id].dark}" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M86 22 l6 -8 M100 18 v-9 M114 22 l-6 -8"/></g>
    <g class="anim-scratch" fill="none" stroke="${ANIMALS[id].dark}" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M122 30 l8 -6 M128 40 l8 -6"/></g>`,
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
  rhume: id => `<rect width="100" height="100" fill="#ffd6dc"/><path d="M0 0 L100 0 L60 50 Z" fill="#fff9a8" opacity=".6"/>
    <ellipse cx="50" cy="44" rx="40" ry="30" fill="${ANIMALS[id].dark}"/><ellipse cx="34" cy="52" rx="10" ry="13" fill="#2b2118"/><ellipse cx="66" cy="52" rx="10" ry="13" fill="#2b2118"/>
    <g class="z-beat" data-o="34 72"><path d="M34 62 q10 16 0 22 q-10 -6 0 -22z" fill="#cdeeff" stroke="#7cc8ff" stroke-width="2"/></g>`,
  poussiere: () => `<rect width="100" height="100" fill="#fff4cc"/><path d="M0 0 L100 0 L60 50 Z" fill="#fff9a8" opacity=".7"/>
    <ellipse cx="50" cy="52" rx="44" ry="30" fill="#fff"/><g stroke="#ff5c5c" stroke-width="2" fill="none" opacity=".8"><path d="M10 50 q10 -4 16 2 M90 46 q-10 4 -16 -2 M14 62 q8 2 12 -4"/></g>
    <circle cx="50" cy="52" r="20" fill="#6b4226"/><circle cx="50" cy="52" r="9" fill="#2b2118"/><circle cx="44" cy="46" r="4" fill="#fff"/>
    <g class="z-beat" data-o="70 40"><circle cx="70" cy="40" r="6" fill="#8d7b68"/><circle cx="76" cy="46" r="3" fill="#a3927f"/></g>`,
  flou: () => `<rect width="100" height="100" fill="#eef6ff"/><g opacity=".5">${miniStar(42, 48, 26, '#ffb703')}</g><g opacity=".45">${miniStar(58, 54, 26, '#ffd23f')}</g>
    <g class="z-wave" data-p="25"><path d="M-25 86 q12.5 -8 25 0 t25 0 t25 0 t25 0 t25 0" fill="none" stroke="#9fb3c8" stroke-width="4"/></g>`,
  piqure: id => `${FUR(ANIMALS[id])}<g class="z-beat" data-o="50 58"><circle cx="50" cy="58" r="22" fill="#ff8a8a" opacity=".6"/></g><circle cx="50" cy="58" r="12" fill="#ff5c5c"/>
    <path d="M50 58 L64 36" stroke="#2b2118" stroke-width="5" stroke-linecap="round"/><path d="M60 40 l8 -8" stroke="#2b2118" stroke-width="2"/>`,
  coupSoleil: id => `<rect width="100" height="100" fill="#ff9e80"/><g fill="#fff3ea" opacity=".9"><path d="M18 30 q8 -6 14 2 q-6 6 -14 -2z"/><path d="M60 62 q10 -6 16 2 q-8 8 -16 -2z"/><path d="M30 74 q6 -4 10 2 q-4 4 -10 -2z"/></g>
    <g class="z-beat" data-o="76 22">${SUN(76, 22, 11)}</g>`,
  hoquet: () => `<rect width="100" height="100" fill="#eef6ff"/>${WAVE('M-25 60 h14 l3 -34 l3 34 h19 l3 -34 l3 34 h19 l3 -34 l3 34 h19 l3 -34 l3 34 h19 l3 -34 l3 34 h14', '#5fa8e8')}
    <g class="z-beat" data-o="76 20" fill="#e8f6ff" stroke="#9fd8ff" stroke-width="2.5"><circle cx="70" cy="22" r="6"/><circle cx="84" cy="16" r="8"/></g>`,
  malVentre: () => `<rect width="100" height="100" fill="#eefaf0"/>${WAVE(WAVE_GLOU, '#5fae5a', 30)}
    <g class="z-beat" data-o="50 78" fill="none" stroke="#5fae5a" stroke-width="4" stroke-linecap="round"><path d="M50 78 m-4 0 a4 4 0 1 1 8 0 a8 8 0 1 1 -16 0 a12 12 0 1 1 24 0"/></g>`,
  poux: id => `${FUR(ANIMALS[id])}<g class="z-hop">${BUG(32, 38, 2.6)}${BUG(66, 62, 3)}</g><g fill="#fff" stroke="#c9d3e0" stroke-width="1.5"><ellipse cx="24" cy="74" rx="3" ry="4.5"/><ellipse cx="74" cy="28" rx="3" ry="4.5"/><ellipse cx="50" cy="82" rx="3" ry="4.5"/></g>`,
  griffes: id => { const a = ANIMALS[id]; return `${FUR(a)}<ellipse cx="50" cy="40" rx="36" ry="26" fill="${a.fur}"/>
    <g class="z-beat" data-o="50 74" stroke="#d9bf85" stroke-width="8" stroke-linecap="round" fill="none"><path d="M30 58 q-6 18 -16 30"/><path d="M50 62 q0 20 -6 34"/><path d="M70 58 q6 18 4 32"/></g>`; },
  tique: id => `<rect width="100" height="100" fill="${ANIMALS[id].fur}"/><circle cx="50" cy="50" r="36" fill="#f7a8b8"/><g class="z-beat" data-o="50 50">${TICK(50, 50, 4)}</g>`,
  froid: () => `<rect width="100" height="100" fill="#d6eeff"/>
    <rect x="42" y="8" width="16" height="72" rx="8" fill="#fff" stroke="#8aa0b8" stroke-width="3"/>
    <rect class="z-mercure" x="46" y="72" width="8" height="10" rx="4" fill="#4a90c8"/><circle cx="50" cy="84" r="11" fill="#4a90c8" stroke="#8aa0b8" stroke-width="3"/>
    <g class="z-beat" data-o="22 26">${FLAKE(22, 26, 12)}</g><g class="z-beat" data-o="80 60">${FLAKE(80, 60, 9)}</g>`,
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
  tireTique: `<svg viewBox="0 0 100 100"><g transform="rotate(-35 50 50)"><rect x="42" y="34" width="16" height="60" rx="8" fill="#ff8a3d" stroke="#c95f17" stroke-width="3"/>
      <path d="M38 36 L44 6 h12 L62 36z" fill="#dfe5ec" stroke="#7d8a99" stroke-width="3" stroke-linejoin="round"/><path d="M45 6 L50 20 L55 6" fill="#fff" stroke="#7d8a99" stroke-width="2.5"/></g></svg>`,
  coupeOngles: `<svg viewBox="0 0 100 100"><g transform="rotate(-20 50 50)"><rect x="12" y="44" width="70" height="12" rx="6" fill="#c7d0db" stroke="#7d8a99" stroke-width="3"/>
      <rect x="12" y="58" width="70" height="12" rx="6" fill="#c7d0db" stroke="#7d8a99" stroke-width="3"/><path d="M78 50 L30 30 L22 34" fill="none" stroke="#5fa8e8" stroke-width="7" stroke-linecap="round"/>
      <circle cx="76" cy="57" r="5" fill="#7d8a99"/></g></svg>`,
  lime: `<svg viewBox="0 0 100 100"><g transform="rotate(-40 50 50)"><rect x="40" y="6" width="20" height="88" rx="10" fill="#ff8fb1" stroke="#d6537a" stroke-width="3"/>
      <g fill="#fff" opacity=".7">${[18, 28, 38, 48, 58, 68, 78].map(y => `<circle cx="46" cy="${y}" r="2"/><circle cx="54" cy="${y + 5}" r="2"/>`).join('')}</g></g></svg>`,
  baume: `<svg viewBox="0 0 100 100"><g transform="rotate(-30 50 50)"><rect x="34" y="34" width="32" height="58" rx="8" fill="#7ed37e" stroke="#3f8f3f" stroke-width="3"/>
      <circle cx="50" cy="28" r="11" fill="#fff" stroke="#3f8f3f" stroke-width="3"/><path d="M42 58 q8 -10 16 0 q-8 10 -16 0z" fill="#d8f5d8"/></g></svg>`,
  apresoleil: `<svg viewBox="0 0 100 100"><g transform="rotate(-25 50 50)"><path d="M30 22 h40 l-6 58 h-28z" fill="#ffb347" stroke="#d9771c" stroke-width="3" stroke-linejoin="round"/>
      <rect x="40" y="80" width="20" height="12" rx="3" fill="#fff" stroke="#d9771c" stroke-width="2"/>${SUN(50, 46, 8)}</g></svg>`,
  serum: `<svg viewBox="0 0 100 100"><g transform="rotate(-25 50 50)"><path d="M50 8 q20 34 20 54 a20 20 0 0 1 -40 0 q0 -20 20 -54z" fill="#e8f6ff" stroke="#4a90c8" stroke-width="3"/>
      <path d="M38 64 a12 12 0 0 0 24 0" fill="#9fd8ff"/><rect x="44" y="4" width="12" height="10" rx="3" fill="#4a90c8"/></g></svg>`,
  mouchoir: `<svg viewBox="0 0 100 100"><path d="M14 28 L86 20 L82 84 L18 88Z" fill="#fff" stroke="#9fd8ff" stroke-width="4" stroke-linejoin="round"/>
      <path d="M22 36 L78 30 L75 76 L25 80Z" fill="none" stroke="#e8f6ff" stroke-width="3"/><path d="M50 20 q10 -14 20 -4" fill="#fff" stroke="#9fd8ff" stroke-width="3"/></svg>`,
  collyre: `<svg viewBox="0 0 100 100"><g transform="rotate(25 50 50)"><rect x="32" y="40" width="36" height="50" rx="10" fill="#d2f4f0" stroke="#2a9d8f" stroke-width="3"/>
      <path d="M40 40 L46 16 h8 L60 40z" fill="#2a9d8f"/><path d="M42 62 h16" stroke="#2a9d8f" stroke-width="4" stroke-linecap="round"/></g>
      <path d="M20 84 q6 10 0 14 q-6 -4 0 -14z" fill="#6ec3ff"/></svg>`,
  lunettes: `<svg viewBox="0 0 100 100"><g fill="#bfe6fa" fill-opacity=".5" stroke="#e63946" stroke-width="6"><circle cx="28" cy="54" r="18"/><circle cx="72" cy="54" r="18"/></g>
      <path d="M46 52 q4 -6 8 0" fill="none" stroke="#e63946" stroke-width="5"/><path d="M22 44 q4 -6 10 -4 M66 44 q4 -6 10 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  shampoing: `<svg viewBox="0 0 100 100"><rect x="30" y="34" width="40" height="58" rx="12" fill="#c9a7f2" stroke="#7e57c2" stroke-width="3"/><rect x="40" y="18" width="20" height="18" rx="4" fill="#7e57c2"/>
      <path d="M50 18 v-8 h14" fill="none" stroke="#7e57c2" stroke-width="5" stroke-linecap="round"/>
      <g fill="#fff" stroke="#c9d3e0" stroke-width="2"><circle cx="44" cy="60" r="7"/><circle cx="58" cy="70" r="5"/><circle cx="80" cy="16" r="6"/></g></svg>`,
  peigne: `<svg viewBox="0 0 100 100"><g transform="rotate(-20 50 50)"><rect x="8" y="30" width="84" height="16" rx="6" fill="#ffb703" stroke="#c98d00" stroke-width="3"/>
      <g stroke="#ffb703" stroke-width="5" stroke-linecap="round">${[16, 26, 36, 46, 56, 66, 76, 86].map(x => `<path d="M${x} 46 v26"/>`).join('')}</g></g></svg>`,
  eau: `<svg viewBox="0 0 100 100"><g transform="rotate(-10 50 50)"><path d="M26 14 h48 l-6 76 h-36z" fill="#eef6ff" stroke="#8aa0b8" stroke-width="3" stroke-linejoin="round"/>
      <rect class="liquide" x="31" y="34" width="38" height="54" fill="#7ec8f0" opacity=".8"/><path d="M36 22 v14" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></svg>`,
  tasse: `<svg viewBox="0 0 100 100"><path d="M18 38 h52 v34 q0 18 -18 18 h-16 q-18 0 -18 -18z" fill="#fff" stroke="#c98d55" stroke-width="3"/>
      <rect class="liquide" x="22" y="42" width="44" height="12" rx="3" fill="#8b5a2b"/><path d="M70 48 q16 0 16 12 q0 12 -16 12" fill="none" stroke="#c98d55" stroke-width="5"/>
      <g fill="none" stroke="#c9d3e0" stroke-width="4" stroke-linecap="round"><path d="M34 30 q-6 -8 0 -16 q6 -8 0 -14"/><path d="M52 30 q-6 -8 0 -16"/></g></svg>`,
  bouillotte: `<svg viewBox="0 0 100 100"><g transform="rotate(-15 50 50)"><rect x="18" y="30" width="64" height="58" rx="18" fill="#ff6b6b" stroke="#c0392b" stroke-width="3"/>
      <rect x="40" y="14" width="20" height="18" rx="4" fill="#c0392b"/><path d="M30 50 h40 M30 62 h40 M30 74 h40" stroke="#ff9e9e" stroke-width="4" stroke-linecap="round"/></g></svg>`,
  echarpe: `<svg viewBox="0 0 100 100"><path d="M10 30 Q50 48 90 30 L90 48 Q50 66 10 48Z" fill="#e63946" stroke="#a4161a" stroke-width="3"/>
      <path d="M62 50 L70 92 L84 88 L78 46Z" fill="#e63946" stroke="#a4161a" stroke-width="3"/><g stroke="#fff" stroke-width="4"><path d="M30 40 v12 M50 44 v12 M66 64 l12 -3 M68 76 l12 -3"/></g></svg>`,
  chapeau: `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="66" rx="44" ry="14" fill="#f4c95d" stroke="#c99a2e" stroke-width="3"/>
      <path d="M26 64 Q26 22 50 22 Q74 22 74 64Z" fill="#f4c95d" stroke="#c99a2e" stroke-width="3"/><path d="M27 54 Q50 60 73 54 L74 62 Q50 68 26 62Z" fill="#e63946"/></svg>`,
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
const LUNETTES = `<g class="lunettes"><g fill="#bfe6fa" fill-opacity=".35" stroke="#e63946" stroke-width="4"><circle cx="80" cy="70" r="15"/><circle cx="120" cy="70" r="15"/></g>
  <path d="M95 69 q5 -5 10 0" fill="none" stroke="#e63946" stroke-width="3.5"/><path d="M65 67 l-14 -5 M135 67 l14 -5" stroke="#e63946" stroke-width="3.5" stroke-linecap="round"/></g>`;
const CHAPEAU = `<g class="chapeau"><ellipse cx="100" cy="32" rx="60" ry="13" fill="#f4c95d" stroke="#c99a2e" stroke-width="2.5"/>
  <path d="M70 31 Q70 -4 100 -4 Q130 -4 130 31Z" fill="#f4c95d" stroke="#c99a2e" stroke-width="2.5"/><path d="M71 20 Q100 26 129 20 L130 29 Q100 35 70 29Z" fill="#e63946"/></g>`;
const ECHARPE = `<g class="echarpe"><path d="M56 116 Q100 136 144 116 L146 132 Q100 152 54 132Z" fill="#e63946" stroke="#a4161a" stroke-width="2"/>
  <path d="M120 134 L126 168 L140 165 L134 130Z" fill="#e63946" stroke="#a4161a" stroke-width="2"/>
  <g stroke="#fff" stroke-width="3"><path d="M76 124 v12 M100 128 v12 M124 124 v12 M124 150 l12 -2 M126 160 l12 -2"/></g></g>`;
const BOUILLOTTE = `<g class="bouillotte"><g transform="translate(100 164) rotate(-10)"><rect x="-26" y="-20" width="52" height="40" rx="14" fill="#ff6b6b" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="-7" y="-30" width="14" height="12" rx="3" fill="#c0392b"/><path d="M-16 -6 h32 M-16 4 h32 M-16 14 h32" stroke="#ff9e9e" stroke-width="3" stroke-linecap="round"/></g></g>`;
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

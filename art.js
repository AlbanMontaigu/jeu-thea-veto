/* ====== Le vétérinaire des doudous : dessins SVG ======
   - animalSVG(id) : le doudou assis (viewBox 0 -20 200 250), avec des calques vides que le moteur remplit :
       .face (expression), .bobo (le mal visible), .soins (pansements posés, restent jusqu'au départ)
   - FACES[état](animal) : triste | ok | content | cri | non
   - BOBO_ART[bobo](animal, zone) : ce qui se voit (tache rouge, joues rouges, larmes, ventre qui gargouille)
   - TOOL_ICON[outil] : icônes du plateau (viewBox 0 0 100 100)
   - PLASTER : pansement posé ; STAMP(animal, outil) : tampon du carnet ; STAR(couleur) ; NOTE(couleur) */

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
  },
  // devant la tête (oreilles qui pendent)
  front: {
    floppy: a => `<ellipse cx="54" cy="80" rx="15" ry="32" fill="${a.dark}" transform="rotate(18 54 80)"/>
      <ellipse cx="146" cy="80" rx="15" ry="32" fill="${a.dark}" transform="rotate(-18 146 80)"/>`,
    pointy: () => '', long: () => '', round: () => '',
  },
};

const TAILS = {
  wag:    a => `<path d="M148 182 Q176 172 178 140" fill="none" stroke="${a.fur}" stroke-width="14" stroke-linecap="round"/>`,
  curl:   a => `<path d="M146 190 Q192 192 186 160 Q182 138 168 144" fill="none" stroke="${a.fur}" stroke-width="12" stroke-linecap="round"/>`,
  pompon: () => `<circle cx="158" cy="198" r="15" fill="#fff" stroke="#e2dcea" stroke-width="2"/>`,
  short:  a => `<circle cx="156" cy="198" r="11" fill="${a.fur}"/>`,
};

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
    ${EARS.back[a.ears](a)}
    <circle cx="100" cy="78" r="50" fill="${a.fur}"/>
    ${EARS.front[a.ears](a)}
    <ellipse cx="100" cy="98" rx="25" ry="17" fill="${a.light}"/>
    ${whiskers}
    <ellipse cx="100" cy="89" rx="8" ry="6" fill="${a.dark}"/>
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
      <path d="M162 -8 h28 q-2 12 -14 12 q-12 0 -14 -12z" fill="#f4a261" stroke="#b5651d" stroke-width="1.5"/></g>`,
};

/* Icônes du plateau (viewBox 0 0 100 100) */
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
      <path d="M58 46 h8 M58 58 h8 M58 70 h8" stroke="#8aa0b8" stroke-width="2.5" stroke-linecap="round"/></g></svg>`,
};

const PLASTER = (x, y) => `<g class="plaster" data-x="${x}" data-y="${y}"><g transform="translate(${x} ${y}) rotate(-25)">
  <rect x="-20" y="-8" width="40" height="16" rx="8" fill="#f6c99a" stroke="#c98d55" stroke-width="1.5"/>
  <rect x="-7" y="-7" width="14" height="14" rx="3" fill="#fbe7d1"/></g></g>`;

/* Tampon du carnet : la tête du doudou content + l'outil qui l'a soigné, à l'encre */
function STAMP(id, tool, tilt = 0) {
  const a = ANIMALS[id];
  return `<svg viewBox="0 0 120 120" class="stamp-svg"><g transform="rotate(${tilt} 60 60)">
    <circle cx="60" cy="60" r="54" fill="#fff" stroke="${a.dark}" stroke-width="5" stroke-dasharray="7 4"/>
    <g transform="translate(18 14) scale(.42)">
      ${EARS.back[a.ears](a)}<circle cx="100" cy="78" r="50" fill="${a.fur}"/>${EARS.front[a.ears](a)}
      <ellipse cx="100" cy="98" rx="25" ry="17" fill="${a.light}"/><ellipse cx="100" cy="89" rx="8" ry="6" fill="${a.dark}"/>${FACES.content()}</g>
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

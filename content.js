/* ====== Le vétérinaire des doudous : contenu ======
   Ajouter un animal = une ligne ANIMALS (+ son cri dans sounds/ via tools/make-sounds.py).
   Ajouter un bobo = une ligne BOBOS + son dessin (art.js BOBO_ART) + son soin (game.js CURES).
   Le moteur ne bouge pas. */

/* Les doudous. ears / tail = forme dessinée dans art.js ; earPt / tailPt = où tombe le bobo
   « oreille » / « queue » dans le repère du dessin (viewBox 0 -20 200 250). */
const ANIMALS = {
  chien: { fur: '#c98b55', light: '#f3dcc0', dark: '#6e4325', ears: 'floppy', tail: 'wag',    earPt: [52, 82],  tailPt: [178, 142], cry: 'chien' },
  chat:  { fur: '#f2a65a', light: '#fde8cf', dark: '#8a4b1d', ears: 'pointy', tail: 'curl',   earPt: [72, 34],  tailPt: [184, 150], cry: 'chat', whiskers: true },
  lapin: { fur: '#e7e3ee', light: '#ffffff', dark: '#8d84a3', ears: 'long',   tail: 'pompon', earPt: [80, 4],   tailPt: [158, 198], cry: 'lapin', inner: '#ffc2d6' },
  ours:  { fur: '#a47552', light: '#e9cfb2', dark: '#4e3322', ears: 'round',  tail: 'short',  earPt: [58, 40],  tailPt: [156, 198], cry: 'ours' },
};

/* Les parties du corps où peut se trouver la petite blessure (repère du dessin). */
const ZONES = {
  patte:  a => [80, 200],
  tete:   a => [100, 42],
  oreille: a => ANIMALS[a].earPt,
  ventre: a => [100, 160],
  queue:  a => ANIMALS[a].tailPt,
};

/* Les bobos et le bon outil.
   coupure : tache rouge sur une partie du corps → pansement, posé PILE sur la tache
   fievre  : joues rouges, gouttes de sueur → thermomètre
   triste  : larmes, petit nuage gris → câlin
   faim    : ventre qui gargouille, bol vide dans une bulle → biberon */
const BOBOS = {
  coupure: { tool: 'pansement', zones: Object.keys(ZONES) },
  fievre:  { tool: 'thermometre' },
  triste:  { tool: 'calin' },
  faim:    { tool: 'biberon' },
};

/* Ordre des outils sur le plateau (toujours le même : elle apprend où est chaque outil). */
const TOOLS = ['pansement', 'thermometre', 'calin', 'biberon'];

const SETTINGS = {
  helpSoftS: 10,     // l'outil qu'il faut brille doucement
  helpStrongS: 18,   // puis il sautille
  carnetMax: 24,     // tampons montrés dans le carnet (les plus récents)
};

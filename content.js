/* ====== Le vétérinaire des doudous : contenu ======
   Ajouter un animal = une ligne ANIMALS (+ son cri dans sounds/ via tools/make-sounds.py, + sw.js).
   Ajouter un bobo = une ligne BOBOS + ses dessins (art.js : BOBO_ART, au besoin HINT_ART / ZOOM_ART)
   + un soin game.js CURES / CURE_AT si c'est un nouvel outil (+ TOOL_ICON, TOOLS). Le moteur ne bouge pas. */

/* Les doudous. ears / tail = forme dessinée dans art.js ; earPt / tailPt = où tombe le bobo
   « oreille » / « queue » dans le repère du dessin (viewBox 0 -20 200 250). snout : museau de cochon. */
const ANIMALS = {
  chien:  { fur: '#c98b55', light: '#f3dcc0', dark: '#6e4325', ears: 'floppy', tail: 'wag',    earPt: [52, 82],  tailPt: [178, 142], cry: 'chien' },
  chat:   { fur: '#f2a65a', light: '#fde8cf', dark: '#8a4b1d', ears: 'pointy', tail: 'curl',   earPt: [72, 34],  tailPt: [184, 150], cry: 'chat', whiskers: true },
  lapin:  { fur: '#e7e3ee', light: '#ffffff', dark: '#8d84a3', ears: 'long',   tail: 'pompon', earPt: [80, 4],   tailPt: [158, 198], cry: 'lapin', inner: '#ffc2d6' },
  ours:   { fur: '#a47552', light: '#e9cfb2', dark: '#4e3322', ears: 'round',  tail: 'short',  earPt: [58, 40],  tailPt: [156, 198], cry: 'ours' },
  cochon: { fur: '#f7b6c2', light: '#ffd9e0', dark: '#b8546a', ears: 'fold',   tail: 'twist',  earPt: [52, 31],  tailPt: [176, 172], cry: 'cochon', snout: true },
  souris: { fur: '#b9b4bf', light: '#ece8f0', dark: '#5d5866', ears: 'big',    tail: 'string', earPt: [50, 30],  tailPt: [186, 176], cry: 'souris', inner: '#ffc2d6', whiskers: true },
};

/* Les endroits du corps (repère du dessin) : où tombe un bobo, où va un outil. */
const ZONES = {
  patte:    () => [80, 200],
  tete:     () => [100, 40],
  oreille:  a => ANIMALS[a].earPt,
  ventre:   () => [100, 160],
  queue:    a => ANIMALS[a].tailPt,
  front:    () => [100, 46],
  bouche:   () => [100, 106],
  joue:     () => [132, 96],
  poitrine: () => [100, 132],
  nez:      () => [100, 89],
  oeil:     () => [80, 70],
  cou:      () => [100, 124],
};

/* Les bobos. Contrat d'un bobo (le moteur ne lit que ça) :
   zone   : où il a mal (ou zones : une au hasard parmi la liste), pour le dessin et les soins posés dessus ;
   soins  : outils de soin DANS L'ORDRE (niveau 3 : tous ; niveaux 1 et 2 : seulement main) ;
   main   : le soin principal (celui du tampon), par défaut soins[0] ;
   hint   : l'indice qu'il montre tant qu'on n'a pas examiné (art.js HINT_ART), niveaux 2 et 3 ;
   exam   : { outil d'examen: endroit } qui révèlent le bobo (art.js ZOOM_ART[bobo]) ; sans exam = bobo visible ;
   snd    : bruitage du bobo (sounds/), joué quand il se montre et au stéthoscope (jamais indispensable).
   Niveau 1 : tout se voit d'emblée (BOBO_ART), un seul soin. */
const BOBOS = {
  coupure: { zones: ['patte', 'tete', 'oreille', 'ventre', 'queue'], soins: ['desinfectant', 'pansement'], main: 'pansement' },
  bosse:   { zone: 'tete', soins: ['glace'] },
  foulure: { zone: 'patte', soins: ['glace', 'bandage'], main: 'bandage' },
  echarde: { zone: 'patte', soins: ['pince', 'pansement'], main: 'pince', hint: 'aie', exam: { loupe: 'patte' } },
  puces:   { zone: 'ventre', soins: ['bain'], hint: 'gratte', exam: { loupe: 'ventre' } },
  boutons: { zone: 'ventre', soins: ['creme'], hint: 'gratte', exam: { loupe: 'ventre' } },
  fievre:  { zone: 'front', soins: ['linge', 'couverture'], main: 'linge', hint: 'chaud', exam: { thermometre: 'bouche' } },
  gorge:   { zone: 'bouche', soins: ['sirop'], hint: 'toux', exam: { lampe: 'bouche', stetho: 'poitrine' }, snd: 'toux' },
  oreille: { zone: 'oreille', soins: ['cotonTige'], hint: 'aie', exam: { lampe: 'oreille' } },
  dent:    { zone: 'joue', soins: ['brosse'], hint: 'aie', exam: { lampe: 'bouche' } },
  faim:    { zone: 'ventre', soins: ['biberon'], hint: 'ventre', exam: { stetho: 'ventre' }, snd: 'gargouille' },
  peur:    { zone: 'poitrine', soins: ['calin'], hint: 'tremble', exam: { stetho: 'poitrine' }, snd: 'coeurvite' },
  triste:  { soins: ['calin'], snd: 'snif' },
  fatigue: { soins: ['couverture'] },
  /* 11 bobos ajoutés le 29/11/2026 (Alban : « des nouveaux bobos et des traitements différents à chaque niveau ») :
     tous cachés aux niveaux 2-3 (examen), presque tous à deux soins au niveau 3, chacun avec au moins un soin nouveau. */
  rhume:      { zone: 'nez', soins: ['serum', 'mouchoir'], main: 'mouchoir', hint: 'atchoum', exam: { lampe: 'nez' }, snd: 'snif' },
  poussiere:  { zone: 'oeil', soins: ['collyre'], hint: 'frotte', exam: { lampe: 'oeil' } },
  flou:       { zone: 'oeil', soins: ['lunettes'], hint: 'plisse', exam: { loupe: 'oeil' } },
  piqure:     { zone: 'queue', soins: ['pince', 'baume'], main: 'baume', hint: 'aie', exam: { loupe: 'queue' } },
  coupSoleil: { zone: 'tete', soins: ['apresoleil', 'chapeau'], main: 'apresoleil', hint: 'soleil', exam: { loupe: 'tete' } },
  hoquet:     { zone: 'poitrine', soins: ['eau'], hint: 'hic', exam: { stetho: 'poitrine' } },
  malVentre:  { zone: 'ventre', soins: ['bouillotte', 'tasse'], main: 'bouillotte', hint: 'ventre', exam: { stetho: 'ventre' }, snd: 'gargouille' },
  poux:       { zone: 'tete', soins: ['shampoing', 'peigne'], main: 'peigne', hint: 'grattetete', exam: { loupe: 'tete' } },
  griffes:    { zone: 'patte', soins: ['coupeOngles', 'lime'], main: 'coupeOngles', hint: 'aie', exam: { loupe: 'patte' } },
  tique:      { zone: 'oreille', soins: ['tireTique', 'desinfectant'], main: 'tireTique', hint: 'aie', exam: { loupe: 'oreille' } },
  froid:      { zone: 'cou', soins: ['echarpe', 'tasse'], main: 'echarpe', hint: 'tremble', exam: { thermometre: 'bouche' } },
};

/* Les outils de soin, dans l'ordre du plateau (chaque doudou n'en montre qu'une partie : ses soins + des leurres). */
const TOOLS = ['desinfectant', 'pansement', 'pince', 'tireTique', 'coupeOngles', 'lime', 'glace', 'bandage', 'creme', 'baume', 'apresoleil',
  'linge', 'sirop', 'serum', 'mouchoir', 'collyre', 'lunettes', 'cotonTige', 'brosse', 'bain', 'shampoing', 'peigne',
  'biberon', 'eau', 'tasse', 'bouillotte', 'calin', 'couverture', 'echarpe', 'chapeau'];

/* La mallette d'examen (niveaux 2 et 3), toujours complète. spot = où va l'outil quand il n'y a rien à trouver avec lui. */
const EXAMS = {
  loupe:       { spot: 'ventre' },
  stetho:      { spot: 'poitrine' },
  lampe:       { spot: 'bouche' },
  thermometre: { spot: 'bouche' },
};

/* Niveaux : exam = les bobos cachés demandent l'examen ; all = tous les soins dans l'ordre ; tray = outils de soin montrés. */
const LEVELS = {
  1: { exam: false, all: false, tray: 3 },
  2: { exam: true,  all: false, tray: 4 },
  3: { exam: true,  all: true,  tray: 6 },
};

const SETTINGS = {
  aideS: 10,        // s sans rien faire → le bouton d'aide 👆 bouge (l'aide ne vient jamais seule)
  carnetMax: 24,     // tampons montrés dans le carnet (les plus récents)
  // décor peint (fond `cover` calé en bas) : [largeur, hauteur, ligne du sol (bas de la plinthe) en fraction de la hauteur]
  sol: { l: [1920, 1047, .86], p: [1080, 1925, .84] },
  solPied: .25,      // les pieds de la table se posent à ce quart de la profondeur du parquet (rallongés s'il le faut)
};

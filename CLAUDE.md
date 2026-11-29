# Le vétérinaire des doudous

https://veto.montaigu.org — un doudou arrive sur la table d'examen avec un bobo qui se voit (tache rouge sur une partie du corps, joues rouges et sueur, larmes et petit nuage, ventre qui gargouille). On choisit le bon outil sur le plateau (pansement, thermomètre, câlin, biberon) : une tape, ou on le glisse sur lui. Il guérit, sourit, danse, fait son cri, et laisse un tampon dans le carnet de santé. Mauvais outil = il secoue gentiment la tête, l'outil revient. Jamais de « faux ». Règles, contenu, état : `README.md`.

## Fichiers (où chercher)

- `game.js` : **moteur** — état (`game`), manche (`chooseCase`, `startRound` → arrivée → `ready`), bobo animé (`animateBobo`), plateau (`buildTray`, `useTool`, `refuse`), soins (`CURE_AT` = où va l'outil, `CURES.<outil>` = l'animation du soin), fête (`happy`), tampon (`stamp`), départ (`leave`), aide (`armHelp`), carnet (`openCarnet`, `veto.carnet` dans localStorage). Briques GSAP reprises des autres jeux : `Scope`, `later`, `fly`, `drag`, `pop` / `bump`, `burst` / `sparkle`, `party`.
- `content.js` : **contenu** — `ANIMALS` (couleurs, forme d'oreilles et de queue, `earPt` / `tailPt`, cri), `ZONES` (parties du corps), `BOBOS` (bobo → bon outil), `TOOLS` (ordre du plateau), `SETTINGS`.
- `art.js` : **dessins** SVG — `animalSVG(id)` (calques `.bobo`, `.face`, `.soins` remplis par le moteur), `FACES`, `BOBO_ART`, `TOOL_ICON`, `PLASTER`, `STAMP`, `NOTE`, `HEART`, `CARNET_ICON`.
- `style.css` : la bande du haut (kit + carnet), le cabinet (paysage : table | plateau 2×2 ; portrait : table en haut, 4 outils en ligne en bas), le carnet.
- `sounds/` : bruitages et cris fabriqués par `tools/make-sounds.py` (synthèse, aucune voix).
- `vendor/` : gsap, Draggable, MotionPathPlugin (3.15.1), howler (2.2.4), confetti (1.9.4). Jamais ouvert.
- `sw.js` : hors ligne. `VERSION` écrite par `python3 ../jeux-thea/tools/build.py .` ; un nouveau fichier (son…) va dans `FILES`.
- `thea-kit.js` : copie du kit commun, ne pas modifier ici (FRAMEWORK § 9).

## Règles du moteur

- Tout ce qu'une manche lance vit dans sa portée (`Scope`) et s'arrête au changement de manche. Attente : `later(s, fn)`, jamais `setTimeout`.
- Ajouter un animal = une ligne `ANIMALS` (+ une forme `EARS` / `TAILS` si nouvelle, + un cri dans `make-sounds.py` et `sw.js`). Le moteur ne bouge pas.
- Ajouter un bobo = `BOBOS` + `BOBO_ART` + un soin `CURES` / `CURE_AT` si c'est un nouvel outil (+ `TOOL_ICON`, `TOOLS`).
- Le pansement se pose **sur la tache** (partie du corps), les autres outils vont à leur place (bouche, ventre).
- Lien direct pour tester : `#a=chien&b=coupure&z=patte`.

## Tester (obligatoire avant mise en ligne)

- `node tools/play-check.js --only chien:coupure --size 1280x800 2>&1 | tail -20` pendant le dev (sans filtre = suite complète, gros changement seulement) : mauvais outil refusé (l'outil revient, le bobo reste, rien de « faux »), bon outil par tape et par glisser, tampon +1, pansement sur la bonne partie du corps, chevauchements et cibles ≥ 12 vmin, carnet qui s'ouvre et se referme.
- `node tools/shot.js` : captures dans `/tmp/veto-shots` (pour Alban ; Clawd vérifie par mesures).
- Dans un test Playwright, `page.evaluate(() => { gsap.globalTimeline.timeScale(20); })` **avec accolades** : renvoyer la timeline fait boucler la sérialisation.

## Mise en ligne

`python3 ../jeux-thea/tools/build.py .`, commit, `git push`, puis `python3 ~/.openclaw/scripts/coolify-deploy.py veto` (Coolify construit depuis le dépôt ; pas de webhook). L'app Coolify `veto` (projet `thea`), l'ingress cloudflared et le CNAME sont l'affaire de Clawd, jamais d'ici.

<!-- COMMUN:DEBUT (bloc synchronisé depuis jeux-thea/docs/CLAUDE-commun.md, ne pas éditer ici) -->
## Consignes communes aux jeux de Théa

> Bloc synchronisé : source `jeux-thea/docs/CLAUDE-commun.md`. **Ne pas le modifier dans un jeu** : modifier la source, puis `python3 ../jeux-thea/tools/sync.py` (depuis un jeu) ou `python3 tools/sync.py` (depuis `jeux-thea`).
> Référence complète : `docs/FRAMEWORK.md` (copie synchronisée dans chaque dépôt). **La lire par section** (sommaire en tête), jamais en entière sans raison.

### Pour qui
Théa, **3 ans**, sur tablette. Elle ne lit pas.

### Règles de conception (Alban, non négociables) → FRAMEWORK § 3
- **Aucun texte à lire**, tout passe par l'image, l'animation et le geste.
- **Pas de voix de synthèse** (ni `speechSynthesis`, ni voix générée). Bruitages permis, mais le jeu reste compréhensible son coupé.
- **Jamais un bouton posé sur un élément de jeu**, ni un élément sur un autre (contrôlé par test).
- **Pas d'échec** : une erreur fait gigoter l'objet ou dire « non » au guide, rien de plus.
- **Gestes réalistes** : en versant, le récipient d'arrivée est en dessous ; le four s'allume avant d'enfourner ; etc.
- **Chaque geste a un résultat visible.** Une tape suffit partout, le glisser marche aussi.
- Grandes cibles (≈ 12 vmin min.), retour immédiat à chaque tape, aide visuelle si rien ne se passe (≈ 10 s).

### Pile technique → FRAMEWORK § 2, 5, 6
- **HTML + CSS + SVG + JS pur**, `<script>` classiques, pas de modules, pas d'outil de construction, pas de React/Vue.
- **GSAP 3.15.1** (cœur + Draggable + InertiaPlugin + MotionPathPlugin + Flip) pour toute animation qui réagit à l'enfant, tout enchaînement et tout glisser-déposer. Optionnels : Physics2DPlugin, MorphSVGPlugin.
- **Howler.js 2.2.4** pour les bruitages, **canvas-confetti 1.9.4** pour la fête de fin.
- Bibliothèques **copiées dans `vendor/`**, jamais chargées depuis un CDN (hors ligne + Cloudflare Access). Ajouter les nouveaux fichiers à `sw.js`.
- Phaser / KAPLAY / PixiJS : non (KAPLAY seulement pour un futur jeu d'action). Rive / Lottie : non.
- Kit commun `thea-kit.js` : **source dans `jeux-thea`**, copie dans chaque jeu, **jamais modifiée dans un jeu** (FRAMEWORK § 9).

### Économie de tokens (obligatoire) → FRAMEWORK § 12
1. Lire ce fichier, puis seulement la section utile de `docs/FRAMEWORK.md`.
2. **Ne jamais lire en entier** un fichier de contenu (dessins, recettes, tableaux) : `grep -n` puis lire autour.
3. **Ne jamais ouvrir `vendor/`, `node_modules/`.**
4. **Ne jamais réécrire ce que la pile fait** : glisser → Draggable ; enchaînement → `gsap.timeline()` ; attente → `gsap.delayedCall()` ; déplacement dans le DOM → Flip ; son → Howler. Un `pointermove` fait main ou des `setTimeout` en cascade = signal d'alerte.
5. Éditions ciblées, jamais réécrire un fichier entier. Un sujet par modification.
6. **Tests ciblés, pas de bout en bout par réflexe** (règle d'or d'Alban, 28/11/2026) : une fonction ajoutée ou corrigée se teste *spécifiquement* (`--only <id>`, l'écran ou le geste touché). La suite complète (`play-check.js` sans filtre, `overlap-check.js` toutes tailles) **seulement pour un gros changement** (moteur, kit commun, mise en page, migration). Toujours ne lire que la fin (`… 2>&1 | tail -20`).
7. Le contenu est déclaratif : ajouter une recette ou un tableau ne touche pas au moteur.
8. Mettre à jour README + partie spécifique de ce `CLAUDE.md` quand la structure change.

### Tests et mise en ligne → FRAMEWORK § 10, 11
- **Aucune mise en ligne sans tests verts** (dernière ligne `VERDICT: OK`) : les tests *ciblés* sur ce qui a changé suffisent pour une petite modif (règle 6). `playwright-core` est installé dans `~/thea-jeux/node_modules` (Chrome : `/Applications/Google Chrome.app`).
- Les nouveaux dessins restent à valider par Alban sur la tablette.
- **Numéro de build** : après toute modification, avant le commit, `python3 ../jeux-thea/tools/build.py` (jamais de numéro ni de `VERSION` à la main) → FRAMEWORK § 11.
- **Un `git push` ne met pas en ligne** : voir la commande propre au jeu ci-dessous.
- Commits en français, messages courts et parlants. Dépôts publics : jamais de secret, jamais `deploy.py` (local, gitignoré).
<!-- COMMUN:FIN -->

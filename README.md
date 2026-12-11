# Le vétérinaire des doudous

Jeu pour Théa (3 ans), sur tablette, sans texte ni voix : https://veto.montaigu.org (derrière Cloudflare Access).

## Le jeu

Un doudou arrive en sautillant sur la table d'examen, l'air triste. Trois niveaux (pastilles à 1, 2, 3 points en haut, gardés sur la tablette) :

- **Niveau 1** : le bobo se voit, un seul soin. Plateau de 3 outils (le bon + 2 leurres).
- **Niveau 2** : le doudou montre seulement un **indice** (la partie qui fait mal rougit en pulsant avec des petits traits « aïe », il se gratte, tousse, tremble, son ventre gargouille, il frissonne ; jamais de patte en plus : il a 2 bras et 2 jambes). On l'**examine** avec un outil de la **mallette rouge** (loupe, stéthoscope, lampe, thermomètre) : l'outil va sur lui et une bulle grossie montre ce qu'il y a (une écharde, des puces, la gorge rouge, le cœur qui bat vite…). Le mauvais outil d'examen montre « tout va bien » (poil propre, cœur calme, bouche rose, thermomètre bas) et revient. Soigner avant d'examiner : il secoue la tête et la mallette sautille. Puis un soin. Plateau de 4 outils.
- **Niveau 3** : examen + parfois **deux soins dans l'ordre** (désinfecter puis pansement, pince puis pansement, glace puis bandage, linge mouillé puis dodo sous la couverture). Le deuxième d'abord : il secoue la tête. Plateau de 6 outils (4 leurres).

Les 25 bobos et leurs soins (11 ajoutés le 29/11/2026, chacun avec un soin nouveau, cachés aux niveaux 2-3, presque tous à deux soins au niveau 3) :

| Bobo | Ce qu'on voit (niveau 2-3 : indice → examen) | Soin(s) |
|---|---|---|
| coupure (patte, tête, oreille, ventre, queue) | tache rouge | (désinfectant →) pansement pile sur la tache |
| bosse | bosse rouge et étoiles sur la tête | poche de glace : la bosse dégonfle |
| foulure | patte rouge gonflée | (glace →) bandage qui s'enroule |
| écharde | aïe à la patte → loupe | pince (l'écharde sort, « pop ») (→ pansement) |
| puces | se gratte → loupe : petites bêtes | bain moussant : elles s'envolent |
| boutons | se gratte → loupe : boutons rouges | crème étalée en frottant |
| fièvre | frissonne, patte au front → thermomètre | linge mouillé sur le front (→ couverture, dodo) |
| gorge | tousse → lampe (gorge rouge) ou stéthoscope | sirop à la cuillère |
| oreille | aïe à l'oreille → lampe : saleté | coton-tige |
| dent | aïe à la joue → lampe : dent abîmée | brosse à dents |
| faim | ventre qui gargouille → stéthoscope : gargouillis | biberon |
| peur | tremble → stéthoscope : cœur qui bat vite | câlin |
| triste | larmes, petit nuage | câlin |
| fatigué | cernes, rêve de lune | couverture : dodo, Zzz dessinés |
| rhume | éternue, patte au nez → lampe : narines qui coulent | (sérum →) mouchoir |
| poussière dans l'œil | se frotte l'œil → lampe : grain dans l'œil | gouttes de collyre |
| voit flou | plisse les yeux → loupe : étoile en double | lunettes posées sur le nez |
| piqûre d'abeille (queue) | aïe à la queue → loupe : dard | (pince : le dard sort →) baume |
| coup de soleil | soleil au-dessus, transpire → loupe : peau rouge qui pèle | crème après-soleil (→ chapeau de paille) |
| hoquet | poitrine qui saute → stéthoscope : bonds | verre d'eau |
| mal au ventre | ventre qui gargouille → stéthoscope : spirale verte | bouillotte posée sur le ventre (→ tasse chaude) |
| poux | se gratte la tête → loupe : petites bêtes et lentes | (shampoing →) peigne : elles s'envolent |
| griffes trop longues | aïe à la patte → loupe : longues griffes | coupe-ongles, clic clic (→ lime) |
| tique (oreille) | aïe à l'oreille → loupe : tique | tire-tique qui tourne (→ désinfectant) |
| froid | tremble → thermomètre tout bas, flocons | écharpe autour du cou (→ tasse chaude) |

Une tape sur l'outil suffit ; le glisser sur le doudou marche aussi. Guéri, il sourit, danse, tourne sur lui-même et fait son cri, puis laisse un **tampon** (sa tête + l'outil principal) qui file dans le **carnet de santé** (bouton bleu en haut à droite, 24 derniers tampons).

Aide seulement sur demande : bouton main 👆 dans la bande du haut (kit commun). Après 10 s sans rien, seul ce bouton bouge ; une tape dessus entoure de jaune l'outil attendu (examen ou soin), qui sautille jusqu'au prochain geste.

Ce qu'elle apprend : l'empathie, les parties du corps, chercher avant de soigner (l'indice → l'examen → le soin), l'ordre des gestes (on nettoie avant de mettre le pansement).

## État (29/11/2026) : version 2

- 6 doudous (chien, chat, lapin, ours, cochon, souris), 25 bobos, 30 soins + 4 outils d'examen. Niveau 1 : 25 bobos, niveau 2 : 20, niveau 3 : 22.
- Jamais deux fois de suite le même doudou ni le même bobo.
- À regarder sur la tablette : les nouveaux dessins (indices, bulles d'examen, cochon, souris, et les 11 bobos du 29/11), la lisibilité des indices pour Théa.
- Pistes : une salle d'attente, des bobos combinés à trois gestes, l'éléphant et le canard.

## Graphismes et écrans (06/12/2026)

- Décor peint (Gemini) : salle d'examen chaleureuse (fenêtre, étagères, lampe, blouse), une image paysage et une portrait, et une table d'examen moelleuse détourée. Aucun animal, aucun texte.
- Doudous toujours en SVG (bobos, pansements et visages restent placés au point près) mais en peluche : volumes en dégradés, grain du tissu, petites touffes au bord, coutures (ventre, tête, oreilles), coussinets aux pieds, yeux brillants, joues roses.
- Mise en page téléphone et tablette, portrait et paysage : table + doudou au plus grand dans leur case, outils en colonnes sur le côté (paysage) ou en rangées en bas (portrait), mallette en rangée en portrait ; boutons et outils ≥ 44 px ; rien ne défile ; tout se recalcule à la rotation.
- À regarder sur la tablette et le téléphone : la taille du doudou, la lisibilité des bobos sur la peluche, les oreilles du cochon (refaites, tombantes sur le côté).

## Fluidité sur la tablette (11/12/2026)

- Mesuré pour la Redmi Pad 2 (`perf-check`) : au repos 120 → 0 tuile repeinte/s, aide 👆 404 → 20, en jeu 194 → 56 ; rendu identique (captures à ≤ 1 % près).
- Le bobo qui pulse, tremble, pleure… est animé par le navigateur sur de petits calques : le doudou (dégradés, poil) n'est plus repeint à chaque image. La bande du haut garde son verre dépoli, cuit une fois pour toutes.

## Développement

Voir `CLAUDE.md` (fichiers, contrat d'un bobo, règles du moteur, tests, mise en ligne).

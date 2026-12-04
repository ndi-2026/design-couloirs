# 2046–2046 — La salle de Cronos

## La période

Salle IX, après la porte de l'Œil de la salle VIII. Elle ne couvre plus une période : il n'y a que **2046**, l'année où le musée a été construit. Le dossier s'appelle `2046-2046` pour que le moteur le lise sans changement.
Cette salle n'expose qu'une carte : **Machine Fable Cronos 2.0** (2046, mythique). Cette machine a extrait le visiteur de son époque pour l'amener dans ce musée. La carte révèle le twist en toutes lettres : ce musée est un piège, et la suite, ce sont les fermes biologiques.
Dans ndi-2026, cette carte se mérite. Tant qu'on ne l'a pas, on n'en voit que le dos, avec un compteur. Quand on l'a, la refermer lance la cinématique de fin : citation de Good, portail temporel, ferme à humains, écran bleu. Cette logique reste côté ndi-2026. Ici, on ne fait que la salle.
Choix : après le palais rouge saturé, une **rupture totale**. Une salle noire et sobre, où il ne reste qu'un pupitre et la carte.

## Ce qu'on veut faire ressentir

- Le silence après le vacarme : plus de machines, plus de rouge, plus rien qui bouge.
- La solennité d'une pièce de musée unique : tout le couloir menait à cet objet.
- Le malaise du vide : la salle est trop grande, trop noire, et on ne voit pas ses murs.
- Un trou au fond, qu'on comprend sans qu'on nous l'explique.

## Rendu technique visé

- Résolution de rendu : 1, pas de filtre rétro (comme la salle VIII).
- Presque rien à rendre : le soin porte sur **la lumière du projecteur** et sur le matériau du pupitre.
- Une seule vraie source de lumière : le projecteur sur le pupitre. Son cône et son halo sont dessinés, comme dans les autres salles, puisque le moteur n'a ni ombres portées ni bloom.
- Brouillard noir dense : on ne voit ni les murs ni le plafond, seulement le sol près du pupitre.

## Palette

| Rôle | Couleur |
|---|---|
| Fond / brouillard | `#000000` |
| Sol (pierre noire mate) | `#0a0a0c` |
| Pupitre (métal noir satiné) | `#1a1a1e` |
| Lumière du projecteur | `#ffffff` (blanc neutre) |
| Trou | `#000000` (noir pur, sans lueur) |

## Décor

- **Salle** : murs et plafond absents ou perdus dans le noir. On n'en devine pas les limites. Longueur : 10 m, plus courte que les autres salles. Le pupitre est reculé d'environ 1 m depuis le centre (décision du 2026-12-04) : le marqueur de retour du moteur tombe au centre, il reste hors de la lumière.
- **Pupitre** au centre : un lutrin sobre (pied fin, plateau incliné vers le visiteur) qui porte la carte.
- **Projecteur** : fixé au plafond, au-dessus du pupitre. Son faisceau tombe droit vers le sol et découpe un disque de lumière autour du pupitre.
- **Trou dans le sol**, au fond, à la place de la porte : une fosse rectangulaire aux bords nets, d'un noir plus profond que le reste. On la voit, mais on ne peut pas encore y tomber (la chute viendra plus tard, côté ndi-2026).
- **Animations** : une seule, une poussière très lente qui flotte dans le faisceau.
- Aucun texte, aucune inscription.

## Placement des cartes

Une seule carte, **sur le pupitre au centre de la salle**, face à l'entrée. Les autres nombres (2 à 6) n'ont pas de sens ici : *à trancher* (proposition : toujours le pupitre pour la 1re, les suivantes sur les murs par défaut).
**Besoin moteur** : le placement ne connaît que `mur: "gauche" | "droite"`. Il faut un emplacement libre, par exemple `{ "mur": "centre", "z": 0.5 }`, ou une position et une rotation données par la scène. Ce changement se fait à part, dans une branche `moteur/...`, avec une valeur par défaut.

## Transition d'entrée

Les battants de l'Œil se referment derrière nous. Noir complet et silence pendant une seconde, puis le projecteur s'allume d'un coup (« clac »), et la salle apparaît. Avec `prefers-reduced-motion` : simple fondu depuis le noir.

## Moodboard

Pas de moodboard (décision du 2026-12-04 : on teste directement). Références en tête :
- objet de musée isolé sous un unique spot, dans le noir ;
- lutrins et pupitres de lecture minimalistes ;
- fosse ou ouverture dans un sol sombre (architecture brutaliste, mémoriaux).

## État

- [x] Brief validé (periode.md + moodboard)
- [x] ambiance
- [x] structure
- [x] eclairage
- [ ] decor
- [ ] cadres
- [ ] cartes
- [ ] transition

# 2011–2015 — Du cuir au flat

## La période

Les années où le smartphone devient le centre de la vie quotidienne, et où son design bascule : en 2013, iOS 7 abandonne le skeuomorphisme (bois, cuir, feutre, papier imitant les objets réels) pour le flat design (aplats, blanc, couleurs vives). Windows 8 (Metro) suit le même chemin.

Ton : l'optimisme écologique est à son sommet (l'Accord de Paris en 2015 en est le point culminant), mais les premières graines de l'IA et de la surveillance sont plantées sans que personne n'y prête attention : Siri (2011), l'essor du deep learning (2012), les révélations de Snowden (2013).
Cartes provisoires actuelles : Siri, imprimante 3D grand public, viande cultivée en laboratoire, Accord de Paris.

## Ce qu'on veut faire ressentir

- Côté entrée : chaleur, nostalgie des objets « vrais » (bois vernis, cuir surpiqué, feutre vert), un musée rassurant.
- En avançant : tout devient propre, lumineux, efficace. C'est beau, mais plus froid et plus lisse : on ne sait plus de quoi les choses sont faites.
- Une seule fausse note, presque invisible : une petite webcam dont le voyant clignote. Celui qui la remarque sent que quelqu'un regarde déjà.

## Rendu technique visé

Deuxième marche du couloir : rendu « PS2 propre ». On quitte le PS1 sans être encore moderne.
- Résolution de rendu : 0.5 (pixels encore perceptibles mais plus d'escaliers grossiers).
- Textures 64 à 128 px, **lissées** (plus de `pixeliser`), dessinées au canvas : grain du bois, surpiqûres du cuir, trame du feutre.
- Plus de tremblement des sommets (`appliquerPS1` abandonné).
- Ombrage doux par pixel (Phong / Standard simple), pas encore d'ombres portées.
- Brouillard léger, seulement pour fondre le fond du couloir.
- **Filtre Instagram** (2010–2012, Hipstamatic) côté skeuo : couleurs chaudes un peu sépia, noirs délavés, vignettage. Il s'efface quand le joueur passe côté flat : l'image redevient nette et neutre, comme l'interface d'iOS 7.
- **Bascule de matière sur la longueur** : la première moitié du couloir est skeuomorphe, la seconde flat. La bascule se fait au milieu, **nette**, comme une mise à jour iOS : aucune zone de transition.

## Palette

| Rôle | Zone skeuo (entrée) | Zone flat (porte) |
|---|---|---|
| Fond / brouillard | `#1e1712` | `#f2f2f7` |
| Murs | lin `#d9d2c3` sous lambris noyer `#6b4423` | blanc `#f7f7f7` |
| Sol | parquet `#7a4e2d` / `#5e3a20` | gris clair `#e5e5ea` |
| Plafond | `#3b2a1e` | `#ffffff` |
| Cadres | cuir `#8b5a3c`, surpiqûre `#e8d5b0` | aplat blanc, liseré d'accent |
| Accents | feutre vert `#2e5e3a`, laiton `#b08d57` | `#007aff` `#ff3b30` `#4cd964` `#ffcc00` `#5ac8fa` `#ff9500` |

## Décor

- **Fenêtres sur un parc** (ciel clair, pelouse, arbres) : elles racontent aussi la bascule. Côté skeuo, petites fenêtres en bois à croisillons ; côté flat, une grande baie vitrée du sol au plafond, façon Apple Store. Le parc se voit de mieux en mieux en avançant, l'environnement reste le grand sujet de la période.
- **Cartels sur iPad** : à côté de chaque tableau, un iPad sur pied (ou fixé au mur) avec le titre, l'année et un QR code, comme dans les musées connectés de 2012. Il est dessiné dans le `Cadre` de la scène.
- **Zone skeuo** : plinthes et lambris en bois, une banquette de musée en cuir capitonné, un tapis de feutre vert au sol (clin d'œil à Game Center).
- **Zone flat** : murs nus, une bande de couleurs vives à hauteur d'œil (les accents iOS 7), un banc blanc géométrique, une plante en pot blanc parfaitement ronde.
- **La webcam** : petit boîtier noir au plafond, dans un coin près de la porte (zone flat), voyant vert qui clignote lentement. Elle ne bouge pas : ce sont les yeux de 2041 qui suivront la caméra, ici ce n'est qu'une amorce.
- Animations : uniquement le voyant de la webcam. La scène reste calme.

## Placement des cartes

Couloir allongé à 16 m. Les cartes sont réparties sur les deux zones pour que le joueur voie les œuvres dans les deux styles ; la plus récente (souvent l'Accord de Paris) tombe côté flat, près de la porte. On ne dépasse pas `z 0.85` pour laisser la porte et la webcam dégagées.

| Cartes | Disposition |
|---|---|
| 1 | seule à gauche, au milieu (`z 0.45`), à cheval sur la bascule |
| 2 | face à face, une de chaque côté de la bascule (gauche `z 0.25`, droite `z 0.7`) |
| 3 | paire face à face côté skeuo (`z 0.2`), la 3ᵉ à gauche côté flat (`z 0.7`) |
| 4 | une paire face à face par zone (`z 0.2` et `z 0.7`) |
| 5 | paires à `z 0.15` et `z 0.55`, la 5ᵉ à gauche vers le fond (`z 0.85`) |
| 6 | trois paires face à face (`z 0.15`, `0.5` et `0.85`) |

## Transition d'entrée

Un **« glisser pour déverrouiller »** façon iOS 6 : l'écran devient un écran de verrouillage, le curseur glisse tout seul, et l'année défile à la place de l'heure.

## Moodboard

Images à trouver et à déposer dans `moodboard/` (puis à renommer et à légender ici) :
- `ios6-notes-cuir.jpg` — capture de l'appli Notes / Calendrier iOS 6 : le cuir surpiqué et le papier, pour les cadres et la zone skeuo.
- `ios6-game-center.jpg` — le feutre vert et le bois vernis : texture du tapis et du lambris.
- `ios6-vs-ios7.jpg` — comparaison côte à côte iOS 6 / iOS 7 : le principe même de la scène, la bascule.
- `ios7-icones.jpg` — grille d'icônes iOS 7 : la palette d'accents et les aplats.
- `windows8-metro.jpg` — écran d'accueil Windows 8 : les bandes de couleurs vives, à doser.
- `apple-store-2012.jpg` — intérieur d'un Apple Store de l'époque : bois clair, blanc, lumière diffuse de la zone flat.
- `pcsx2-ou-ps2-interieur.jpg` — capture d'un intérieur de jeu PS2 (ex. un couloir de Silent Hill 2 ou de Ico) : le niveau de rendu visé, pas l'ambiance.
- `webcam-macbook-voyant.jpg` — gros plan sur le voyant vert d'une webcam : la fausse note.

## État

- [x] Brief validé (periode.md + moodboard)
- [x] ambiance
- [ ] structure
- [ ] eclairage
- [ ] decor
- [ ] cadres
- [ ] cartes
- [ ] transition

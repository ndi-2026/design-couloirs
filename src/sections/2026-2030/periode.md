# 2026–2030 — Le musée qui décide pour vous

## La période

« Le confort » (section V). Les assistants ne proposent plus : ils décident. Personne ne s'en plaint, c'est tellement pratique.
Première période inventée : le design suit le lore des cartes (`cartes/cartes-v2.json`, résumé dans `LORE.md`). Chaque progrès y a son revers :
- viande de synthèse produite en masse, mais une hausse des cancers « dont la cause resta inconnue » ;
- un nouveau modèle d'IA suspendu deux jours après sa sortie ;
- un plastique biodégradable qui fait reculer le pétrole : la **dernière bonne nouvelle pour la planète** ;
- la fusion nucléaire, juste avant un « effondrement mondial ».
Les inventeurs signent désormais « X feat. IA ». L'IA reste aimable et serviable, mais c'est elle qui prend la main.

Thème visuel : **le retour du Frutiger Aero** (néo-Aero). Comme chaque scène reprend l'esthétique de son époque (skeuomorphisme en 2011–2015, rose millennial en 2016–2020, galerie blanche « IA » en 2021–2025), celle-ci reprend la tendance qui revient vraiment en 2025–2026 : l'esthétique brillante de Windows Vista et 7 (2004–2013), avec du verre, des bulles, de l'eau, un ciel bleu et de l'herbe verte. La technologie y apparaît en alliée de la nature. C'est l'utopie éco-tech par excellence, et dans le lore c'est **la dernière fois** qu'elle y croit : Plastibio, la fusion propre. Une utopie trop lisse pour être vraie, juste avant l'effondrement.

## Ce qu'on veut faire ressentir

- L'optimisme lumineux d'un fond d'écran : tout est propre, brillant, frais. On respire.
- Le confort sans friction : tout est fait pour vous, on n'a plus rien à décider.
- L'évolution par rapport à 2021–2025 : la galerie blanche et mate devient un monde brillant, saturé et vivant. Au blanc de keynote succèdent le bleu ciel et le vert, à l'enduit mat le verre et l'eau.
- Une gêne à peine perceptible : c'est **trop** parfait. Le ciel est un écran, l'herbe ne bouge pas, la pièce anticipe ce qu'on va faire. Elle n'est jamais menaçante. Pas de rouge, pas de caméras, pas de glitch appuyé : c'est réservé aux scènes suivantes.

## Rendu technique visé

Cinquième marche sur huit. La qualité monte encore et les matériaux deviennent **brillants**, ce qui est nouveau dans le couloir.
- Résolution de rendu : 0.9. Pas de filtre rétro. Le JSON de l'équipe contenu propose 0.8 avec `filtreRetro: 0.2` : écart à leur signaler.
- Textures lissées en 512 px, beaucoup de dégradés (ciel, verre, reflets).
- Matériaux standard ou physiques (PBR) : surfaces laquées brillantes, verre translucide teinté aqua, chrome. Sol nacré très réfléchissant.
- Lumière du jour, claire et légèrement froide, venue d'une grande verrière en ciel. Ombres et reflets **simulés** sans toucher au moteur : dégradés, bandes de reflet « gloss » sur le verre.
- Formes arrondies partout : angles en gorge, bords en boudin, rien de pointu.
- Brouillard léger bleu ciel.

## Palette

| Rôle | Couleur |
|---|---|
| Fond / brouillard | `#d4f0fc` (bleu ciel pâle) |
| Ciel de la verrière | `#2f9ee8` (zénith) → `#bfe8ff` (horizon), nuages `#ffffff` |
| Murs (laque blanche) | `#f4fbff` |
| Bande de verre aqua (bas des murs) | `#5ccfe6` → `#b8f0fa` |
| Sol (nacré) | `#e6f5fb` |
| Plafond, gorges | `#ffffff` |
| Accent vert (herbe, feuilles) | `#7ccf3f` → `#c3f07a` |
| Accent bleu (interface, reflets) | `#1e88e5` |
| Cadres (chrome bleuté) | `#cfe6f2` |
| Texte, curseur | `#0b3c5d` (bleu marine) |

## Décor

Structure : une galerie « aero » lumineuse. Murs laqués blancs, arrondis en gorge au plafond. Une bande de verre aqua court en bas des murs, avec un reflet brillant. Le sol est nacré et le plafond s'ouvre sur une grande **verrière en ciel** (dégradé bleu et nuages).
Objets, toujours hors de la zone des cadres :
- **Barre au sol** au début du couloir, version Aero : une bulle de notification en verre brillant, « C'est fait. Ne vous occupez de rien. ✓ ». Elle remplace la barre de prompt de 2021–2025 : on n'a plus besoin de taper.
- **Bulles** de savon et de verre qui montent doucement dans l'air, avec un reflet irisé.
- **Aquarium** : derrière la bande de verre, de l'eau et quelques poissons tropicaux qui passent.
- **Herbe et plantes** en jardinières de verre : c'est la dernière salle où il reste du vert.
- **Lumières qui anticipent** : la bande de verre s'illumine juste devant le joueur, avant qu'il arrive.
- **Notifications polies** : de petites bulles brillantes près des cadres (« Recommandé pour vous », « Déjà ajouté à votre collection ✓ »). C'est un texte décoratif, pas le contenu des cartes.
- **Écran d'état** au-dessus de la porte, façon gadget de bureau Vista : « Tout est sous contrôle », « 21 °C », « Confort optimal ».
- **Fausse note unique** : de temps en temps, le ciel de la verrière se fige ou l'écran affiche « Accès suspendu » une fraction de seconde, puis tout revient comme si de rien n'était.

## Placement des cartes

Comme en 2021–2025, pour la continuité : réparties régulièrement sur toute la longueur, par paires face à face (gauche puis droite, dans l'ordre chronologique). À 3 et 5 cartes, quinconce. Avec 5 ou 6 cartes, allonger le couloir.

## Transition d'entrée

« Je m'en occupe » (`transition.jsx`, environ 2,5 s). Fond de ciel bleu avec des bulles. Une fenêtre de notification en verre façon Vista arrive : « Votre visite 2026–2030 est prête ». L'interrupteur « Accepter » passe sur oui tout seul, avant qu'on ait pu cliquer. Fondu vers le couloir.

## Moodboard

Aucune image (choix assumé). Références pour se repérer :
- Frutiger Aero et Frutiger Eco : fonds d'écran de Windows Vista et 7, bulles, gouttes d'eau, aurores, poissons, herbe sous un ciel bleu ;
- les interfaces en verre translucide (« Aero glass ») et les icônes brillantes en 3D des années 2006–2012 ;
- le retour de cette esthétique en 2025–2026 (articles Kittl, Creative Bloq, Guardian).

## État

- [x] Brief validé (periode.md + moodboard)
- [x] ambiance
- [x] structure
- [x] eclairage
- [ ] decor
- [ ] cadres
- [ ] cartes
- [ ] transition

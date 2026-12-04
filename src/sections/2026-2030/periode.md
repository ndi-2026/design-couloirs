# 2026–2030 — Le musée qui décide pour vous

## La période

« Le confort » (section V). Les assistants ne proposent plus : ils décident. Personne ne s'en plaint, c'est tellement pratique.
Première période inventée : le design suit le lore des cartes (`cartes/cartes-v2.json`, résumé dans `LORE.md`). Chaque progrès y a son revers :
- viande de synthèse produite en masse, mais une hausse des cancers « dont la cause resta inconnue » ;
- un nouveau modèle d'IA suspendu deux jours après sa sortie ;
- un plastique biodégradable qui fait reculer le pétrole : la **dernière bonne nouvelle pour la planète** ;
- la fusion nucléaire, juste avant un « effondrement mondial ».
Les inventeurs signent désormais « X feat. IA ». L'IA reste aimable et serviable, mais c'est elle qui prend la main.

## Ce qu'on veut faire ressentir

- Le confort : tout est fait pour vous, sans friction. On n'a plus rien à demander ni à décider.
- La continuité avec 2021–2025 : l'émerveillement retombe et devient de l'habitude. La keynote est finie, place au quotidien domestique et feutré.
- Une gêne à peine perceptible : la pièce anticipe un peu trop (les lumières s'allument avant qu'on arrive, tout est déjà « recommandé pour vous »). Elle n'est jamais menaçante. Pas de rouge, pas de caméras, pas de glitch appuyé : c'est réservé aux scènes suivantes.

## Rendu technique visé

Cinquième marche sur huit. La qualité continue de monter, mais la lumière commence à refroidir et à baisser après la scène la plus lumineuse du couloir.
- Résolution de rendu : 0.9. Pas de filtre rétro. Le JSON de l'équipe contenu propose 0.8 avec `filtreRetro: 0.2` : écart à leur signaler.
- Textures lissées en 512 px : résine de sol satinée, enduit mat, textile de banquette.
- Matériaux standard (PBR) : sol en résine légèrement réfléchissant, murs mats, verre dépoli, aluminium.
- Éclairage indirect : bandeaux LED en gorge (au plafond et au pied des murs), plus quelques lampes douces. Ombres **simulées** comme en 2021–2025, sans toucher au moteur.
- Brouillard léger gris pervenche, un peu plus présent qu'en 2021–2025.

## Palette

| Rôle | Couleur |
|---|---|
| Fond / brouillard | `#cfd0e0` (gris pervenche) |
| Murs (enduit mat) | `#d8d8e8` |
| Sol (résine satinée) | `#a9a9bf` |
| Plafond | `#c4c5d8` |
| Bandeaux LED, accents d'interface | `#6a6fb8` (pervenche) → halo `#a8adf0` |
| Lampes douces (seule touche chaude) | `#ffd9b0` |
| Cadres (aluminium anodisé) | `#8e90a8` |
| Texte, ombres, écrans éteints | `#232740` (bleu nuit) |
| Plantes | `#5f8f6a` (vert éteint) |

## Décor

Structure : la galerie blanche de 2021–2025 devenue showroom de maison connectée. Murs mats aux angles adoucis, gorges lumineuses au plafond et en pied de mur, sol en résine satinée, porte du fond conservée.
Objets, toujours hors de la zone des cadres :
- **Barre au sol** au début du couloir, à la place de la barre de prompt de 2021–2025. On n'a plus besoin de taper : elle affiche « C'est fait. Ne vous occupez de rien. ✓ », sans curseur.
- **Lumières qui anticipent** : les bandeaux LED s'allument progressivement juste **devant** le joueur, avant qu'il arrive.
- **Notifications polies** : de petites bulles translucides flottent près des cadres (« Recommandé pour vous », « Déjà ajouté à votre collection ✓ »). C'est un texte décoratif, pas le contenu des cartes.
- **Écran d'état** au-dessus de la porte, à la place de l'écran keynote : petit et calme (« Tout est sous contrôle », « 21 °C », « Confort optimal »).
- **Fausse note unique** : de temps en temps, cet écran affiche « Accès suspendu » pendant une fraction de seconde, puis revient comme si de rien n'était.
- **Plantes en pot** et une **banquette** basse : c'est la dernière salle où il reste du vert.
- Pas de foule, pas de bruit visuel : la pièce est vide, propre et rangée.

## Placement des cartes

Comme en 2021–2025, pour la continuité : réparties régulièrement sur toute la longueur, par paires face à face (gauche puis droite, dans l'ordre chronologique). À 3 et 5 cartes, quinconce. Avec 5 ou 6 cartes, allonger le couloir.

## Transition d'entrée

« Je m'en occupe » (`transition.jsx`, environ 2,5 s). Elle reprend la barre de chat de 2021–2025, sauf que cette fois le joueur n'a rien à écrire. Sur un fond gris pervenche, une notification arrive : « Votre visite 2026–2030 est prête ». Un interrupteur « Accepter » se met sur oui tout seul, avant qu'on ait pu cliquer. Fondu vers le couloir.

## Moodboard

Aucune image (choix assumé). Idées pour se repérer :
- showrooms de maison connectée, éclairage indirect en gorge ;
- interfaces d'assistants et notifications système (bulles translucides, coches) ;
- lumière froide de fin de journée dans un intérieur minimaliste.

## État

- [x] Brief validé (periode.md + moodboard)
- [ ] ambiance
- [ ] structure
- [ ] eclairage
- [ ] decor
- [ ] cadres
- [ ] cartes
- [ ] transition

# Spec — Musée 3D dystopique (Nuit de l'Info 2026)

Version 2, 3 déc. 2026, 18h50. Remplace le concept de la spec v1 (Claude Doc) ; la stack et l'équipe restent les mêmes.

Sujet officiel : créer « votre musée des réussites de l'Humanité » (2006 → 2046), visites guidées, collections, musée accessible au plus grand nombre.

## 1. Pitch

Une IA venue de 2046 a été ramenée en 2026. On l'a numérisée et transformée en petit robot : c'est **la mascotte**, qui suit le joueur. Elle a créé un musée des réussites de l'Humanité. Ce qu'on ne dit pas tout de suite : le musée sert à alimenter l'IA qui le dirige, avec des corps humains.

Le joueur parcourt un **couloir en 3D**, de 2006 à 2046. Plus il avance dans le temps, plus le monde devient dystopique : les inventions parlent de moins en moins d'environnement et de plus en plus d'IA. Le lore se découvre en lisant les descriptions des œuvres, qu'on débloque avec des cartes gagnées à une **roue de la fortune**.

On assume le message : la roue est volontairement une mécanique addictive, « la machine à sous de l'IA ». C'est une critique à part entière, à expliquer dans le pitch au jury.

Hors périmètre pour l'instant : fin ou choix final, révélation explicite du twist, salle « futur positif ». Le détail de la narration viendra plus tard.

## 2. Parcours joueur

1. Écran d'accueil : la mascotte se présente, courte intro.
2. Le joueur arrive dans le couloir, section 2006–2010.
3. Il voit des tableaux sur les deux murs. Il clique sur un mur ou un tableau : la caméra se tourne vers lui et passe en **vue 2D** du tableau.
4. En vue 2D : image, titre, année. La description est **floue / cryptée** tant que la carte de cette invention n'est pas obtenue.
5. À tout moment, il sort sa **tablette** pour lancer la **roue** et dépenser un jeton pour gagner une carte.
6. Il clique sur la porte au fond pour passer à la section suivante (transition avec l'année qui défile). Il peut revenir en arrière.
7. Il peut finir tout le couloir sans jouer à la roue : il voit les œuvres, mais pas le lore.

## 3. Le couloir 3D

- **Style point and click**, pas de déplacement libre. Points de vue fixes, clic pour se tourner, clic sur la porte pour avancer.
- **8 sections**, une par période de 5 ans : 2006–2010, 2011–2015, 2016–2020, 2021–2025, 2026–2030, 2031–2035, 2036–2040, 2041–2046. Un seul couloir, pas de salles.
- **Œuvres = cadres / tableaux** avec une image 2D, posés sur les deux murs. Pas de modèles 3D d'inventions.
- Nombre d'œuvres par section : **à fixer**. Le code doit lire ce nombre dans les données, pas le coder en dur.
- **Évolution visuelle** (le cœur de l'effet) :
  - 2006 : style PS1, peu de polygones, textures basse résolution, filtres (pixelisation, tremblement des sommets, couleurs réduites).
  - Au fil des sections : la qualité de la 3D augmente (résolution, éclairage, ombres, matériaux).
  - Fin (2041–2046) : 3D la plus « belle » mais décor clairement dystopique.
  - Paramètres par section dans les données : résolution de rendu, intensité du filtre rétro, palette, éclairage, décor.
- **Transition entre sections** : déjà réalisée par l'équipe. Retour en arrière possible.
- Tech : Three.js via **React Three Fiber** (quelqu'un est déjà dessus).

## 4. Roue de la fortune et cartes

- **Raretés** : commune, rare, épique, légendaire. Plus la carte est rare, plus elle compte dans le lore (les légendaires révèlent les éléments clés de l'histoire).
- La roue donne une **rareté** ; le jeu tire ensuite **une invention précise non encore obtenue** de cette rareté, **quelle que soit l'époque** (pas limité aux sections visitées).
- Probabilités : **à fixer**. Proposition de départ : 60 % commune, 25 % rare, 12 % épique, 3 % légendaire.
- Rareté déjà complète : **à fixer**. Proposition : on retombe sur la rareté inférieure non complète la plus proche, sinon jeton remboursé.
- Pas d'album / page collection. Une carte obtenue se voit en débloquant la description dans la vue 2D du tableau (et une animation de révélation à la roue).
- **Jetons** : 10 au départ. On en regagne avec le temps (proposition : 1 par minute), plafond à 10. Rythme exact **à ajuster** en testant.
- **Mode jury** : jetons illimités, activable par un paramètre d'URL (ex. `?jury=1`) ou un bouton discret.

### Tablette portée par le joueur

- La roue est accessible **directement dans le musée**, via une **tablette que le joueur porte** (visible en bas de l'écran, ou sortie d'un clic / d'une touche).
- La tablette affiche une **page HTML** : la roue est donc un **composant React autonome** (`<Roue />`), intégrable tel quel dans la tablette.
- Rendu dans la 3D : un objet tablette dont l'écran montre le composant HTML (`<Html transform>` de drei, ou overlay HTML positionné par-dessus la scène). L'overlay est plus simple et reste accessible au clavier et au lecteur d'écran : à privilégier si le rendu `transform` pose problème.
- Le composant ne dépend pas de la scène : il lit et écrit l'état partagé (jetons, cartes) via le store, et émet un événement « carte gagnée » que la mascotte et la vue 2D écoutent.
- On pourra plus tard ajouter d'autres « applis » sur la tablette (messages de la mascotte, plan du couloir) sur le même principe.

## 5. Mascotte

- Petit robot qui suit le joueur dans le couloir. C'est l'IA du futur numérisée.
- Rôles : guide (explique des choses), croupier à la roue, commentaires.
- **Le LLM est fourni par l'équipe** sur son propre serveur, via une API. Le front ne fait qu'appeler cette API.
- Côté projet, il reste à faire :
  - un composant mascotte (modèle ou sprite + bulle de dialogue + champ de chat) ;
  - un module client qui appelle l'API, avec l'URL dans une variable d'environnement (`VITE_MASCOT_API_URL`) ;
  - si l'API ne répond pas (délai dépassé, erreur), des **répliques écrites à l'avance** par contexte (accueil, nouvelle section, tirage, carte légendaire), pour que le jeu reste jouable pendant la correction ;
  - passer le contexte du joueur à l'API (section actuelle, cartes débloquées) si l'API l'accepte.
- Contrat de l'API : **à recevoir de l'équipe** (URL, format de requête et de réponse, streaming ou non). Passer par le serveur Express en proxy si l'API pose des soucis de CORS ou de clé.

## 6. Données

Le contenu vit dans un fichier de données versionné (ex. `client/src/data/musee.json`), pour itérer vite sans base. Supabase n'est pas nécessaire au cœur du jeu.

```
sections[]: { id, periode: "2006-2010", ordre, style: { resolution, filtreRetro, palette, eclairage, decor } }
oeuvres[]:  { id, sectionId, mur: "gauche" | "droite", position, titre, annee,
              image, credit, rarete: "commune" | "rare" | "epique" | "legendaire",
              description, ordreLore }
mascotte:   { repliques: { accueil[], nouvelleSection[], tirage[], legendaire[], erreur[] } }
roue:       { probabilites: { commune, rare, epique, legendaire }, jetonsMax: 10, rechargeSecondes: 60 }
```

- Tendance du contenu : sections anciennes riches en inventions liées à l'environnement ; sections récentes centrées sur l'IA.
- Inventions 2006–2025 réelles et sourcées ; 2026–2046 inventées, cohérentes avec le lore.
- Images libres de droits (Wikimedia Commons) avec crédit, ou générées par l'équipe.
- Liste des inventions, descriptions et lore : **en cours d'écriture par l'équipe**, nombre de cartes non fixé.

## 7. Sauvegarde

- Progression **dans le navigateur uniquement** (`localStorage`) : jetons, date du dernier gain, cartes obtenues, section actuelle, son activé ou non.
- Lecture/écriture protégées (try/catch) : le jeu doit démarrer même si le stockage est indisponible.
- Bouton « recommencer » pour effacer la progression.

## 8. Son

- Musique d'ambiance qui **évolue avec les époques** (de chiptune / lo-fi rétro à une ambiance sombre et synthétique).
- Sons de la roue, révélation de carte, transition.
- Coupé par défaut ou bouton son bien visible (les navigateurs bloquent la lecture automatique).
- Musiques libres de droits, crédit dans la page « à propos ».

## 9. Accessibilité et plateformes

- **PC d'abord.** Le mobile n'est pas prioritaire ; au minimum un message propre sur petit écran.
- Navigation au clavier : Tab / flèches pour choisir un tableau ou la porte, Entrée pour cliquer, Échap pour quitter la vue 2D.
- La vue 2D est du HTML (pas du texte dans la 3D) : lisible par un lecteur d'écran, zoomable.
- Option « réduire les effets » : coupe les filtres rétro et glitchs (épilepsie, mal des transports).
- Le sujet insiste sur « accessible au plus grand nombre » : c'est un argument pour le jury.

## 10. Découpage technique

| Bloc | Contenu |
|---|---|
| Scène 3D | Couloir, sections, cadres, caméra point and click, transitions (en cours) |
| Styles par époque | Filtres PS1 → rendu moderne → dystopie, piloté par les données |
| Vue 2D | Overlay HTML du tableau, description floue ou révélée |
| Roue | Composant `<Roue />` autonome : animation, tirage pondéré, choix de l'invention, jetons et recharge, mode jury |
| Tablette | Objet porté par le joueur dans la 3D, écran qui affiche `<Roue />` (HTML) |
| Mascotte | Rendu, bulle, chat, appel API, répliques de secours |
| État et sauvegarde | Store (Zustand ou contexte React) + localStorage |
| Son | Ambiance par section, effets |
| Contenu | Fichier de données, images, crédits |

## 11. Points à fixer

- Nombre d'œuvres par section et nombre total de cartes.
- Probabilités de la roue et règle quand une rareté est complète.
- Rythme de recharge des jetons.
- Contrat de l'API de la mascotte.
- Narration détaillée : comment le twist se laisse deviner, fin éventuelle.

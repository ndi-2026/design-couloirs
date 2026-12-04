# design-couloirs

Bac à sable pour designer les 8 sections du couloir du musée (2006 → 2046), avec React Three Fiber.
Le moteur commun affiche le couloir ; chaque section ne s'occupe que de son apparence.
Spec complète du projet : [`sujet.md`](sujet.md).

```bash
npm install
npm run dev          # http://localhost:5174
```

Ouvrir directement une section : `http://localhost:5174/?section=2031-2035` (ou le menu de dev en haut à droite).
Clavier : ↑ section suivante, ↓ section précédente, Échap quitte la vue 2D.
Procédure pour designer une scène (brief, `/scene`, étapes) : [`WORKFLOW.md`](WORKFLOW.md).

## Organisation

```
src/
  moteur/                 infrastructure commune : on y touche peu, et à plusieurs on se prévient
    Couloir.jsx           assemble une section, place les cadres, gère les clics
    placement.js          range les cartes dans les emplacements (placement.json ou défauts)
    Camera.jsx            caméra point and click + résolution de rendu par section
    defauts.jsx           version par défaut de chaque morceau (murs, sol, cadre, porte, transition…)
    outils.js             aides réutilisables : textures canvas, pixelisation, effet PS1…
    Interface.jsx         HTML par-dessus la scène : bandeau, vue 2D, menu de dev
    dev.js                outils de dev : cartes de test, réglages dans l'URL
    store.js              état partagé (Zustand)
    sections.js           registre automatique des sections
  sections/
    2006-2010/            ← une section = un dossier ; chacun travaille dans les siens
      periode.md          brief : la période et comment la représenter
      moodboard/          images d'inspiration (jamais importées par le code)
      index.jsx           le design de la scène
      placement.json      où vont les cartes (facultatif)
    ...
  donnees/                couche d'accès aux cartes (source locale ou API)
```

**Ajouter ou renommer une section = créer un dossier `src/sections/AAAA-AAAA/`.** Le moteur les découvre seul, triées par année : personne n'a de fichier central à modifier.

## Le contrat d'une section

Un `index.jsx` qui exporte un objet. **Tout est optionnel** : ce qui n'est pas défini prend la version par défaut de `moteur/defauts.jsx`.

```jsx
export default {
  style: { ... },     // réglages (voir ci-dessous)
  Murs, Sol, Plafond, // structure du couloir
  Eclairage,          // lumières
  Decor,              // objets en plus, brouillard, animations…
  Cadre,              // apparence d'un tableau
  Porte,              // porte du fond (section suivante)
  MarqueurRetour,     // repère au sol (section précédente)
  PostEffets,         // composant 3D rendu en dernier (post-traitement, etc.)
  Transition,         // transition HTML jouée en ENTRANT dans cette section
};
```

### Réglages `style`

| Clé | Défaut | Rôle |
|---|---|---|
| `resolution` | `1` | fraction de la résolution native (`0.3` = gros pixels) |
| `couleurFond`, `couleurMurs`, `couleurSol`, `couleurPlafond`, `couleurCadre` | | couleurs utilisées par les morceaux par défaut |
| `lumiere` | `1` | multiplicateur de l'éclairage par défaut |
| `largeur`, `hauteur` | `6`, `4` | dimensions du couloir en mètres |
| `longueur` | `14` | longueur du couloir en mètres |
| `hauteurCadres` | `1.8` | hauteur du centre des cadres |

Les composants reçoivent aussi le `style` : vous pouvez y ajouter vos propres clés.

### Props reçues par les composants 3D

- **Tous** : `dims` (`{ largeur, hauteur, longueur }`), `style`, `section`.
- Le couloir est centré sur l'origine : sol en `y = 0`, entrée vers `+z`, porte du fond vers `-z`.
- **`Cadre`** : `{ oeuvre, texture, survol, style }`. À dessiner **à l'origine, face à +z**, centré. Le moteur le place sur le bon mur, à la bonne hauteur, et gère le clic. Toile conseillée : 1,6 × 1,2 m.
- **`Porte`** : `{ actif, survol }`. Posée au sol, face à +z ; `actif = false` dans la dernière section.
- **`MarqueurRetour`** : `{ survol }`. Posé à plat sur le sol.

### `Transition` (HTML, pas 3D)

Reçoit `{ de, vers, sens, changerSection, terminer }` (`de`/`vers` : sections avec `debut`, `fin`).
Elle doit appeler `changerSection()` quand l'écran est couvert, puis `terminer()` à la fin.
Voir `Transition` dans `moteur/defauts.jsx` (fondu au noir + année qui défile).

### Outils (`moteur/outils.js`)

- `textureCanvas(l, h, dessin, { pixel, repetition })` : texture dessinée au canvas 2D.
- `pixeliser(texture)` : désactive le lissage (look basse résolution).
- `appliquerPS1(materiau, { grille })` : sommets qui tremblent comme sur PS1.
- `texteTexture(texte, options)` : enseigne / panneau de texte.
- `useJetable(fabrique, deps)` : crée un objet Three.js et le libère quand le composant disparaît.

### Exemples

- **`2006-2010`** : style PS1 complet (résolution basse, textures 32 px, tremblement, brouillard, plantes low poly, cadre par défaut réutilisé avec texture pixelisée) et `placement.json` de 1 à 6 cartes.
- **`2041-2046`** : dystopie (métal, néons rouges qui pulsent, yeux de surveillance qui suivent la caméra, cadre personnalisé).
- Les 6 autres ne changent que quelques couleurs et la résolution : **à designer**.

## Placement des cartes (`placement.json`)

C'est la scène qui décide où vont ses cartes, pas les cartes. Une période peut avoir **de 1 à 6 cartes** ; la scène prévoit une disposition pour chaque nombre dans `src/sections/AAAA-AAAA/placement.json` :

```json
{
  "2": [ { "mur": "gauche", "z": 0.25 }, { "mur": "droite", "z": 0.25 } ],
  "3": [ { "mur": "gauche", "z": 0.15 }, { "mur": "droite", "z": 0.15 }, { "mur": "gauche", "z": 0.6 } ]
}
```

- `mur` : `"gauche"` ou `"droite"`, ou `"libre"` pour poser une carte ailleurs que sur un mur (pupitre, socle…) :
  `{ "mur": "libre", "position": [x, y, z], "rotation": [rx, ry, rz], "recul": 2.6 }`. `position` : centre du cadre (m), repère du couloir ; `rotation` (facultatif) : angles d'Euler en radians, défaut face à l'entrée ; `recul` (facultatif) : distance de la caméra au clic, le long de la normale du cadre. Exemple : `2046-2046`.
- `z` : de `0` (début de la zone d'exposition, côté entrée) à `1` (fin, côté porte). La zone exclut 4,5 m après le point de vue de départ et 3 m devant la porte.
- Les cartes sont rangées dans les emplacements **par année, puis par id** : l'entrée n°1 reçoit la carte la plus ancienne.
- Facultatif : sans fichier, ou sans entrée pour le nombre de cartes reçu, les dispositions par défaut de `moteur/placement.js` s'appliquent. Une entrée invalide est ignorée avec un avertissement ; au-delà de 6 cartes, disposition automatique.
- Les champs `mur` / `position` des cartes sont ignorés.
- Avec 5 ou 6 cartes, penser à allonger le couloir (`style.longueur`), sinon la première paire est collée au point de vue de départ. Exemple : `2006-2010` (16 m).

## Outils de dev

Menu en haut à droite, réglages conservés dans l'URL :

| Réglage | URL | Effet |
|---|---|---|
| Section | `?section=2016-2020` | aller à une section |
| Cartes | `?cartes=3` | remplace les vraies cartes par 1 à 6 cartes de test (« Emplacement 1 »…) |
| Emplacements | `?emplacements=1` | contour filaire + étiquette `#n · mur · z` sur chaque cadre ; `#n` = n° de l'entrée dans `placement.json` |

Pour régler un placement : `?section=2016-2020&cartes=4&emplacements=1`, modifier `placement.json`, la page se recharge seule.

## Source des cartes (`src/donnees/`)

Le moteur ne lit jamais les cartes directement : il appelle `chargerCartes()` de `src/donnees/index.js`.
- Par défaut, source **locale** : `src/donnees/cartes-locales.json` (cartes factices).
- Pour l'API de l'équipe contenu : `.env.local` avec `VITE_SOURCE_CARTES=api` et `VITE_CARTES_API_URL=…` (modèle : `.env.example`).
- Si le format de l'API change, seul `src/donnees/normaliser.js` est à adapter.

## Travailler à plusieurs

- Une branche par section ou par personne, à partir de `dev` : `section/2016-2020`, `moteur/transition`…
- Pull request vers `dev`. Si on modifie `src/moteur/`, on prévient l'autre : c'est le seul endroit partagé.
- Besoin d'un nouveau réglage ou d'un nouveau morceau remplaçable ? On l'ajoute au moteur **avec une valeur par défaut**, pour ne casser aucune autre section.
- `npm run build` doit passer avant de fusionner.

## Report dans le projet final (ndi-2026)

Mêmes versions de React et Vite que `ndi-2026/client`. À la fin : copier `src/moteur/`, `src/sections/`, `src/donnees/` et ajouter les dépendances `three`, `@react-three/fiber`, `@react-three/drei`, `zustand`.

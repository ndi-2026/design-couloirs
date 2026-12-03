# design-couloirs

Bac à sable pour designer les 8 sections du couloir du musée (2006 → 2046), avec React Three Fiber.
Le moteur commun affiche le couloir ; chaque section ne s'occupe que de son apparence.
Spec complète du projet : [`sujet.md`](sujet.md).

```bash
npm install
npm run dev          # http://localhost:5174
```

Ouvrir directement une section : `http://localhost:5174/?section=2031-2035` (ou le menu « Aller à » en haut à droite).
Clavier : ↑ section suivante, ↓ section précédente, Échap quitte la vue 2D.

## Organisation

```
src/
  moteur/                 infrastructure commune : on y touche peu, et à plusieurs on se prévient
    Couloir.jsx           assemble une section, place les cadres d'après les données, gère les clics
    Camera.jsx            caméra point and click + résolution de rendu par section
    defauts.jsx           version par défaut de chaque morceau (murs, sol, cadre, porte, transition…)
    outils.js             aides réutilisables : textures canvas, pixelisation, effet PS1…
    Interface.jsx         HTML par-dessus la scène : bandeau, vue 2D, sélecteur de section
    store.js              état partagé (Zustand)
    sections.js           registre automatique des sections
  sections/
    2006-2010/index.jsx   ← une section = un dossier ; chacun travaille dans les siens
    ...
  data/musee.json         œuvres (provisoires) : le nombre par section est libre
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
| `espacement` | `3.2` | distance entre deux cadres d'un même mur |
| `hauteurCadres` | `1.8` | hauteur du centre des cadres |

Les composants reçoivent aussi le `style` : vous pouvez y ajouter vos propres clés.

### Props reçues par les composants 3D

- **Tous** : `dims` (`{ largeur, hauteur, longueur }`, la longueur dépend du nombre d'œuvres), `style`, `section`.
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

- **`2006-2010`** : style PS1 complet (résolution basse, textures 32 px, tremblement, brouillard, plantes low poly, cadre par défaut réutilisé avec texture pixelisée).
- **`2041-2046`** : dystopie (métal, néons rouges qui pulsent, yeux de surveillance qui suivent la caméra, cadre personnalisé).
- Les 6 autres ne changent que quelques couleurs et la résolution : **à designer**.

## Travailler à plusieurs

- Une branche par section ou par personne, à partir de `dev` : `section/2016-2020`, `moteur/transition`…
- Pull request vers `dev`. Si on modifie `src/moteur/`, on prévient l'autre : c'est le seul endroit partagé.
- Besoin d'un nouveau réglage ou d'un nouveau morceau remplaçable ? On l'ajoute au moteur **avec une valeur par défaut**, pour ne casser aucune autre section.
- `npm run build` doit passer avant de fusionner.

## Report dans le projet final (ndi-2026)

Mêmes versions de React et Vite que `ndi-2026/client`. À la fin : copier `src/moteur/`, `src/sections/` et ajouter les dépendances `three`, `@react-three/fiber`, `@react-three/drei`, `zustand`. Le contenu de `data/musee.json` suit le format de la spec (§6).

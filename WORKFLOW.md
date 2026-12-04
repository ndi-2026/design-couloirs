# Workflow : designer une scène du couloir

Une scène = une période de 5 ans = un dossier `src/sections/AAAA-AAAA/`.
Le contenu des cartes (textes, images, lore) est fourni par l'autre équipe via une API JSON : ici, on ne fait que **le design des scènes** et le moteur qui les affiche.

## 1. Prendre une scène

On se répartit les périodes. Une scène n'a qu'un responsable à la fois.

## 2. Écrire le brief

Dans `src/sections/AAAA-AAAA/` :

- **`periode.md`** : la période et la façon de la représenter. Garder exactement ces titres :

  ```
  # 2016–2020 — <titre court>
  ## La période              contexte, inventions marquantes, ton (environnement → IA)
  ## Ce qu'on veut faire ressentir
  ## Rendu technique visé    niveau rétro → moderne (résolution, textures, éclairage, matériaux)
  ## Palette                 couleurs en hex
  ## Décor                   objets, ambiance, animations
  ## Placement des cartes    où vont les cartes quand il y en a de 1 à 6
  ## Transition d'entrée
  ## Moodboard               une ligne par image : `fichier.jpg` — ce qu'on en retient
  ## État                    checklist des étapes (cochée au fur et à mesure)
  ```

- **`moodboard/`** : images d'inspiration (le repo est privé). Chaque image est légendée dans `periode.md` : une image seule est ambiguë (« prendre la lumière, pas les couleurs »).

Exemple : `src/sections/2006-2010/periode.md`.

**On fait relire le brief par l'autre avant de lancer la construction.**

## 3. Construire la scène avec Claude

Dans Claude Code, à la racine du repo :

| Commande | Ce qui se passe |
|---|---|
| `/scene 2016-2020` | Claude lit le brief et le moodboard, pose ses questions s'il manque quelque chose, puis propose sa lecture de la scène et le plan. **Pas de code.** |
| `/scene 2016-2020 <étape>` | Claude implémente **cette étape seulement**, montre une capture, attend ta validation, puis coche l'étape et commite. |

Les étapes, dans l'ordre :

1. `ambiance` : résolution de rendu, couleurs, brouillard
2. `structure` : murs, sol, plafond
3. `eclairage` : lumières
4. `decor` : objets et animations
5. `cadres` : apparence des tableaux
6. `cartes` : placement des cartes, de 1 à 6 (fichier `placement.json`)
7. `transition` : transition d'entrée dans la scène

Tu n'es pas satisfait ? Tu le dis simplement (« plus sombre », « les néons trop forts »…) : Claude retouche la même étape tant que tu n'as pas validé.

## 4. Terminer la scène

- Toutes les cases de « État » sont cochées.
- `npm run build` passe, la console est propre, la scène reste fluide.
- On pousse la branche `section/AAAA-AAAA` et on ouvre une pull request vers `dev`, relue par l'autre.

## Règles communes

- On ne modifie que son dossier de scène. `src/moteur/` est partagé : toute modification se décide à deux, dans sa propre branche (`moteur/...`).
- Si une scène a besoin d'une capacité que le moteur n'a pas, on la note et on la traite à part, avant de reprendre la scène.
- Lancer le projet : `npm install` puis `npm run dev` → `http://localhost:5174/?section=2016-2020`.

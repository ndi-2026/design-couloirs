# design-couloirs : règles pour Claude

Bac à sable React Three Fiber pour designer les 8 scènes du couloir du musée (2006 → 2046).
Spec du projet : `sujet.md`. Procédure humaine : `WORKFLOW.md`. Contrat technique d'une scène : `README.md`.

## Périmètre

- Ce repo couvre **le design des scènes et le moteur** qui les affiche. Le contenu des cartes (titres, textes, images, lore) vient d'une autre équipe via une API JSON : ne jamais écrire de contenu de carte. Les cartes utilisées pour tester sont factices.
- Une scène = `src/sections/AAAA-AAAA/` : `periode.md` (brief), `moodboard/` (inspiration), `index.jsx` (design), `assets/` (si besoin).

## Façon de travailler

- **Une seule petite étape à la fois**, puis montrer le résultat et attendre la validation de l'utilisateur. Ne jamais enchaîner plusieurs étapes sans validation.
- Pour une scène, toujours partir de `periode.md` et des images de `moodboard/`. Si le brief est incomplet ou ambigu pour l'étape demandée, poser des questions plutôt qu'inventer.
- **Scènes à partir de 2026 (2026-2030 → 2041-2046)** : ces années sont inventées, le design doit suivre le lore des cartes (`cartes/cartes-v2.json`, résumé dans `LORE.md`). Décor, ambiance et transition ne doivent pas contredire ce que racontent les cartes de la période. En cas de conflit entre le brief et le lore, le signaler et demander plutôt que trancher.
- Ne modifier que le dossier de la scène en cours. **Ne pas toucher à `src/moteur/` sans accord explicite** ; si une scène a besoin d'une capacité du moteur, s'arrêter et la proposer comme changement séparé.
- Toute nouvelle option du moteur doit avoir une valeur par défaut, pour ne casser aucune autre scène.
- Réutiliser les outils de `src/moteur/outils.js` (`textureCanvas`, `pixeliser`, `appliquerPS1`, `texteTexture`, `useJetable`) et les morceaux par défaut de `src/moteur/defauts.jsx` avant d'écrire du neuf.

## Vérifier une étape

- `npm run build` doit passer.
- Ouvrir `http://localhost:5174/?section=AAAA-AAAA` (serveur : `npm run dev`), faire une capture, vérifier la console (aucune erreur).
- Montrer la capture à l'utilisateur avec un résumé court de ce qui a changé.

## Git

- Une branche par scène : `section/AAAA-AAAA`, créée depuis `dev`. Changements du moteur : branche `moteur/...`.
- Commiter seulement après validation de l'étape, un commit par étape : `feat(AAAA-AAAA): <étape> — <résumé>`.
- Ne pas pousser ni ouvrir de pull request sans qu'on le demande.

Tout le code, les commentaires et les messages sont en français.

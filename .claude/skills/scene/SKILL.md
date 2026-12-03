---
name: scene
description: Construire une scène du couloir étape par étape à partir de son brief (periode.md + moodboard). Utiliser quand l'utilisateur tape /scene <période> [étape].
argument-hint: <AAAA-AAAA> [ambiance|structure|eclairage|decor|cadres|cartes|transition]
---

# /scene : construire une scène à partir de son brief

Arguments : `$ARGUMENTS`. Le premier est la période (`2016-2020`), le second l'étape (facultatif).
Dossier de la scène : `src/sections/<période>/`. Respecter les règles de `CLAUDE.md`.

Étapes, dans l'ordre : `ambiance` (résolution, couleurs, brouillard), `structure` (murs, sol, plafond), `eclairage`, `decor`, `cadres`, `cartes` (placement de 1 à 6 cartes dans `placement.json`), `transition`.

## Sans étape : lire le brief et proposer un plan

1. Lire `periode.md` et **regarder chaque image** de `moodboard/` avec sa légende.
2. Vérifier que le brief est exploitable : chaque titre du modèle (voir `WORKFLOW.md`) est rempli, chaque image du moodboard est légendée. S'il manque quelque chose, poser les questions et s'arrêter là.
3. Lire `index.jsx` de la scène pour savoir ce qui existe déjà.
4. Répondre avec :
   - ta lecture de la scène en quelques lignes (ce que tu retiens du brief et du moodboard) ;
   - pour chaque étape, ce que tu comptes faire, en une ou deux phrases ;
   - les besoins éventuels côté moteur (à traiter à part).
5. **Ne pas écrire de code.** Attendre que l'utilisateur lance la première étape.

## Avec une étape : implémenter cette étape seulement

1. Se placer sur la branche `section/<période>` (la créer depuis `dev` si elle n'existe pas ; si l'arbre de travail n'est pas propre, demander d'abord).
2. Relire `periode.md` (rubriques utiles pour cette étape) et le moodboard.
3. Implémenter **uniquement** cette étape, dans le dossier de la scène. Si elle demande une capacité que le moteur n'a pas (ex. placement des cartes par scène), s'arrêter et la proposer comme changement séparé du moteur.
4. Vérifier : `npm run build`, puis ouvrir `http://localhost:5174/?section=<période>` (lancer `npm run dev` s'il ne tourne pas), faire une capture, contrôler la console.
5. Montrer la capture et un résumé court de ce qui a changé. Attendre la validation ; en cas de retouche demandée, rester sur la même étape.
6. Une fois validé : cocher l'étape dans la rubrique « État » de `periode.md`, puis commiter (`feat(<période>): <étape> — <résumé>`). Ne pas pousser.

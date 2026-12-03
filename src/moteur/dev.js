// Outils de développement pour designer les scènes sans dépendre des vraies cartes.

/** Cartes factices pour tester une disposition (même format que les cartes normalisées). */
export function cartesFactices(section, n) {
  return Array.from({ length: n }, (_, i) => ({
    id: `test-${section.id}-${i + 1}`,
    sectionId: section.id,
    titre: `Emplacement ${i + 1}`,
    annee: section.debut + i,
    inventeur: '',
    image: null,
    credit: '',
    rarete: 'commune',
    description: 'Carte de test, générée pour essayer le placement.',
    article: null,
  }));
}

/** Réglages de dev lus dans l'URL, pour les garder après un rechargement : ?cartes=3&emplacements=1 */
export function reglagesDevUrl() {
  const p = new URLSearchParams(location.search);
  const n = Number(p.get('cartes'));
  return {
    cartesTest: [2, 3, 4].includes(n) ? n : null,
    emplacementsVisibles: p.get('emplacements') === '1',
  };
}

export function majParamUrl(nom, valeur) {
  const url = new URL(location.href);
  if (valeur == null || valeur === false) url.searchParams.delete(nom);
  else url.searchParams.set(nom, valeur === true ? '1' : String(valeur));
  history.replaceState(null, '', url);
}

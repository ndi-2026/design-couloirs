// Transforme les cartes brutes (format de l'équipe contenu) au format du moteur.
// C'est le SEUL endroit à modifier si le format de l'API diffère du format actuel.
// Une carte invalide est ignorée avec un avertissement : elle ne doit pas casser le couloir.

export const RARETES = ['commune', 'rare', 'epique', 'legendaire'];
const MURS = ['gauche', 'droite'];

function probleme(b) {
  if (b == null || typeof b !== 'object') return 'pas un objet';
  if (b.id == null || b.id === '') return 'id manquant';
  if (!b.sectionId) return 'sectionId manquant';
  if (!MURS.includes(b.mur)) return `mur invalide : ${b.mur}`;
  if (!b.titre) return 'titre manquant';
  return null;
}

export function normaliserCartes(brutes) {
  if (!Array.isArray(brutes)) throw new Error("Les cartes reçues ne sont pas une liste");
  const cartes = [];
  const ids = new Set();
  for (const b of brutes) {
    const raison = probleme(b) ?? (ids.has(String(b.id)) ? `id en double : ${b.id}` : null);
    if (raison) {
      console.warn(`[cartes] carte ignorée (${raison})`, b);
      continue;
    }
    ids.add(String(b.id));
    cartes.push({
      id: String(b.id),
      sectionId: b.sectionId,
      mur: b.mur,
      position: Number(b.position) || 0,
      titre: b.titre,
      annee: Number(b.annee) || null,
      inventeur: b.inventeur || '',
      image: b.image || null,
      credit: b.credit || '',
      rarete: RARETES.includes(b.rarete) ? b.rarete : 'commune',
      description: b.description || '',
      article: b.article || null,
    });
  }
  return cartes;
}

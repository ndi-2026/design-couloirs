// Registre des sections : découvert automatiquement à partir des dossiers src/sections/AAAA-AAAA/.
// Ajouter une section = créer un dossier. Personne n'a besoin de modifier ce fichier.
import { DEFAUTS } from './defauts';
import musee from '../data/musee.json';

const modules = import.meta.glob('../sections/*/index.jsx', { eager: true });

export const SECTIONS = Object.entries(modules)
  .map(([chemin, mod]) => {
    const id = chemin.split('/').at(-2);           // "2006-2010"
    const [debut, fin] = id.split('-').map(Number);
    const def = mod.default ?? {};
    return {
      ...DEFAUTS,
      ...def,
      id,
      debut,
      fin,
      style: { ...DEFAUTS.style, ...def.style },
    };
  })
  .sort((a, b) => a.debut - b.debut);

/** Œuvres d'une section, séparées par mur et triées par position. */
export function oeuvresDe(sectionId) {
  const liste = musee.oeuvres.filter((o) => o.sectionId === sectionId);
  const tri = (mur) => liste.filter((o) => o.mur === mur).sort((a, b) => a.position - b.position);
  return { gauche: tri('gauche'), droite: tri('droite') };
}

/** Dimensions du couloir : la longueur s'adapte au nombre d'œuvres. */
export function dimensions(oeuvres, style) {
  const n = Math.max(oeuvres.gauche.length, oeuvres.droite.length, 1);
  const margeEntree = 4.5, margeFond = 3;
  return {
    largeur: style.largeur,
    hauteur: style.hauteur,
    longueur: margeEntree + n * style.espacement + margeFond,
    margeEntree,
  };
}

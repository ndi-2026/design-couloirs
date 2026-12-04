// Couche d'accès aux cartes. Le reste de l'application n'importe QUE ce fichier.
//
// Une « source » est un objet { nom, chargerCartes() } dont chargerCartes() renvoie
// une promesse de cartes brutes (au format de l'équipe contenu). La normalisation
// ci-dessous les transforme au format utilisé par le moteur, quelle que soit la source.
//
// Choix de la source : variable d'environnement VITE_SOURCE_CARTES (voir .env.example).
//   locale (défaut) : fichier cartes-locales.json, codé en dur
//   api             : l'API de l'équipe contenu (VITE_CARTES_API_URL)
import { sourceLocale } from './sourceLocale';
import { sourceApi } from './sourceApi';
import { normaliserCartes } from './normaliser';

const SOURCES = {
  [sourceLocale.nom]: sourceLocale,
  [sourceApi.nom]: sourceApi,
};

export const nomSource = import.meta.env.VITE_SOURCE_CARTES || sourceLocale.nom;

/** Charge toutes les cartes, normalisées. Lève une erreur si la source échoue. */
export async function chargerCartes() {
  const source = SOURCES[nomSource];
  if (!source) {
    throw new Error(`Source de cartes inconnue : « ${nomSource} » (possibles : ${Object.keys(SOURCES).join(', ')})`);
  }
  return normaliserCartes(await source.chargerCartes());
}

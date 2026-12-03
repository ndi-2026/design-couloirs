// Source locale : cartes codées en dur, en attendant l'API de l'équipe contenu.
import cartes from './cartes-locales.json';

export const sourceLocale = {
  nom: 'locale',
  chargerCartes: async () => cartes,
};

// Source API : prête à brancher quand l'équipe contenu aura livré son API.
// À ajuster au contrat réel (URL, forme de la réponse, authentification éventuelle).
const URL_API = import.meta.env.VITE_CARTES_API_URL;
const DELAI_MS = 8000;

export const sourceApi = {
  nom: 'api',
  async chargerCartes() {
    if (!URL_API) throw new Error("VITE_CARTES_API_URL n'est pas définie (voir .env.example)");
    const reponse = await fetch(URL_API, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(DELAI_MS),
    });
    if (!reponse.ok) throw new Error(`API des cartes : HTTP ${reponse.status}`);
    const json = await reponse.json();
    // Accepte une liste directe ou { cartes: [...] } ; à fixer avec l'équipe contenu.
    return Array.isArray(json) ? json : json.cartes;
  },
};

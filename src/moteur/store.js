// État partagé du couloir (Zustand). Même principe que le store prévu dans la spec.
import { create } from 'zustand';
import { SECTIONS } from './sections';
import { chargerCartes } from '../donnees';
import { majParamUrl, reglagesDevUrl } from './dev';

function indexDepart() {
  const id = new URLSearchParams(location.search).get('section');
  const i = SECTIONS.findIndex((s) => s.id === id);
  return i < 0 ? 0 : i;
}

function majUrl(id) {
  const url = new URL(location.href);
  url.searchParams.set('section', id);
  history.replaceState(null, '', url);
}

export const useMusee = create((set, get) => ({
  index: indexDepart(),
  mode: 'couloir',      // 'couloir' | 'oeuvre' | 'transition'
  oeuvre: null,         // œuvre affichée dans la vue 2D
  vue: null,            // cible de la caméra : { pos: [x,y,z], look: [x,y,z] }
  accueil: null,        // point de vue de départ de la section
  teleport: 0,          // incrémenté pour placer la caméra sans animation
  transition: null,     // { de, vers, sens }
  catalogue: [],        // toutes les cartes, fournies par la couche src/donnees
  etatCatalogue: 'attente', // 'attente' | 'chargement' | 'pret' | 'erreur'
  erreurCatalogue: null,
  cartesObtenues: [],   // ids des cartes obtenues (vue 2D : description lisible)

  // Outils de dev : cartesTest = 2 | 3 | 4 (cartes factices) ou null (vraies cartes)
  ...reglagesDevUrl(),
  setCartesTest: (n) => { majParamUrl('cartes', n); set({ cartesTest: n }); },
  setEmplacementsVisibles: (v) => { majParamUrl('emplacements', v); set({ emplacementsVisibles: v }); },

  chargerCatalogue: async () => {
    if (get().etatCatalogue !== 'attente') return; // un seul chargement
    set({ etatCatalogue: 'chargement' });
    try {
      set({ catalogue: await chargerCartes(), etatCatalogue: 'pret' });
    } catch (e) {
      console.error('[cartes]', e);
      set({ etatCatalogue: 'erreur', erreurCatalogue: e.message });
    }
  },

  setAccueil: (vue) => set((s) => ({ accueil: vue, vue, teleport: s.teleport + 1 })),

  ouvrirOeuvre: (oeuvre, vue) => {
    if (get().mode !== 'couloir') return;
    document.body.style.cursor = 'default';
    set({ mode: 'oeuvre', oeuvre, vue });
  },

  fermerOeuvre: () => set((s) => (s.mode === 'oeuvre' ? { mode: 'couloir', vue: s.accueil } : {})),

  allerSection: (sens) => {
    const { index, mode, accueil } = get();
    const vers = index + sens;
    if (mode !== 'couloir' || vers < 0 || vers >= SECTIONS.length) return;
    document.body.style.cursor = 'default';
    const [x, y, z] = accueil.pos;
    set({
      mode: 'transition',
      transition: { de: SECTIONS[index], vers: SECTIONS[vers], sens },
      vue: { pos: [x, y, sens > 0 ? z - 8 : z + 0.5], look: accueil.look }, // on « marche »
    });
  },

  changerSection: () => set((s) => {
    const i = SECTIONS.indexOf(s.transition.vers);
    majUrl(SECTIONS[i].id);
    return { index: i };
  }),

  terminerTransition: () => set({ mode: 'couloir', transition: null }),

  sauterA: (i) => { majUrl(SECTIONS[i].id); set({ index: i, mode: 'couloir', transition: null }); },

  basculerCarte: (id) => set((s) => ({
    cartesObtenues: s.cartesObtenues.includes(id)
      ? s.cartesObtenues.filter((c) => c !== id)
      : [...s.cartesObtenues, id],
  })),
}));

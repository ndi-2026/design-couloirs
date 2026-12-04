// 2036–2040 : « la salle abandonnée ». La salle de contrôle de 2031, en ruine ; seule l'IA fonctionne encore.
// Étapes faites : ambiance. Le reste vient encore du moteur (src/moteur/defauts.jsx).

const style = {
  resolution: 1,
  couleurFond: '#5a4f5e',     // gris mauve assombri : poussière en suspension, sert aussi au brouillard
  couleurMurs: '#2c2433',     // panneaux restants
  couleurSol: '#2a2330',      // laqué sous la poussière
  couleurPlafond: '#211a27',
  couleurCadre: '#3a3240',    // métal terni
  // Clés propres à la scène.
  couleurNuit: '#170f1f',     // ombres profondes (lore)
  couleurBeton: '#6e6670',    // béton nu, gravats
  couleurPoussiere: '#b8a9b8',// poussière, lumière diffuse (lore)
  couleurJour: '#dfe6ee',     // lumière du jour, froide
  couleurCiel: '#c9d2dc',
  couleurIA: '#9a3d6b',       // écrans de l'IA (prune, lore)
  couleurIAVif: '#e0569a',
  couleurNeonMort: '#7c5bb8', // le violet de 2031, éteint
};

// Brouillard clair de poussière : le fond est voilé de lumière, pas de nuit.
function Decor({ dims, style: s }) {
  return <fog attach="fog" args={[s.couleurFond, 4, dims.longueur + 6]} />;
}

export default { style, Decor };

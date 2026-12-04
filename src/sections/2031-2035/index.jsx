// 2031–2035 : « la salle de contrôle ». Le monde est délégué à un seul modèle ; personne aux commandes.
// Étapes faites : ambiance. Le reste vient encore du moteur (src/moteur/defauts.jsx).

const style = {
  resolution: 0.9,
  couleurFond: '#1d1833',     // nuit violette (lore) : sert aussi au brouillard
  couleurMurs: '#2a2440',     // panneaux sombres
  couleurSol: '#120f1f',      // noir laqué
  couleurPlafond: '#17132a',
  couleurCadre: '#3a3452',    // métal anodisé (cadres, consoles)
  // Clés propres à la scène.
  couleurNeon: '#7c5bb8',     // violet (lore)
  couleurNeonVif: '#a58bff',  // version lumineuse, pour les émissifs
  couleurTexte: '#c9c3dc',    // lilas (lore) : texte des écrans
  couleurOk: '#6fe0b0',       // données « tout va bien »
  couleurAnomalie: '#ffb45e', // anomalies, discrètes
};

// Brouillard violet nuit, assez présent : le fond du couloir se perd dans la pénombre.
function Decor({ dims, style: s }) {
  return <fog attach="fog" args={[s.couleurFond, 5, dims.longueur + 4]} />;
}

export default { style, Decor };

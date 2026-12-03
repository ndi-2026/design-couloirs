// 2016–2020 : « le musée instagrammable ». Pop, lisse, avec un premier malaise.
// Étape en cours : ambiance (résolution, couleurs, brouillard). Le reste vient encore du moteur.

const style = {
  resolution: 0.65,
  couleurFond: '#d6b9c3',     // rose poudré grisé : sert aussi au brouillard
  couleurMurs: '#f0c4cc',     // rose millennial
  couleurSol: '#e6ded4',      // base du futur terrazzo
  couleurPlafond: '#f7eff1',
  couleurCadre: '#c9a46a',    // laiton
  // Clés propres à la scène, pour les étapes suivantes.
  couleurNeon: '#ff4f9a',
  couleurFroide: '#a9bccb',   // fin de section : 2020, froid clinique
};

// Brume claire « filtre photo » : adoucit le fond du couloir sans l'assombrir.
function Decor({ dims, style: s }) {
  return <fog attach="fog" args={[s.couleurFond, 7, dims.longueur + 10]} />;
}

export default { style, Decor };

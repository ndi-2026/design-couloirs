// 2021–2025 : « le musée qui s'écrit tout seul ». Galerie blanche, lumineuse, générée en direct par l'IA.
// Étapes faites : ambiance. Le reste vient encore du moteur (src/moteur/defauts.jsx).

const style = {
  resolution: 0.8,
  couleurFond: '#f1f0f7',     // blanc lavande : sert aussi au brouillard
  couleurMurs: '#fafafc',     // blanc galerie
  couleurSol: '#d8d6dd',      // béton ciré clair
  couleurPlafond: '#ffffff',  // dalles lumineuses
  couleurCadre: '#dcdde3',    // aluminium fin
  // Clés propres à la scène.
  couleurTexte: '#1b1b24',    // texte, curseur
  couleurGrille: '#7b5cff',   // grille de génération
  irise: ['#7b5cff', '#3d8bff', '#ff9a6b'], // dégradé « IA » : violet → bleu → pêche
  couleurEcran: '#0d0d14',    // fond de l'écran keynote
};

// Brouillard très léger et lointain : il adoucit juste le fond, sans voiler le couloir.
function Decor({ dims, style: s }) {
  return <fog attach="fog" args={[s.couleurFond, 9, dims.longueur + 14]} />;
}

export default { style, Decor };

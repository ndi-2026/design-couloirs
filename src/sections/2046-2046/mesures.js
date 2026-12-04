// Mesures partagées de la salle IX (en mètres). Salle de 10 m : z va de +5 (entrée) à -5 (fond).

// Le trou au fond, à la place de la porte : une fosse rectangulaire aux bords nets.
export const TROU = {
  largeur: 2.4,
  zAvant: -3.0,     // bord côté visiteur
  zArriere: -4.7,   // bord côté fond
  profondeur: 8,    // on ne voit jamais le fond
};

// Le sol déborde largement de la salle : ses bords ne doivent jamais apparaître dans le noir.
export const SOL_ETENDU = 40;

// Le pupitre, reculé d'environ 1 m depuis le centre (le marqueur de retour du moteur est posé au centre), et le projecteur fixé au plafond juste au-dessus.
export const PUPITRE_Z = -1.4;
export const PROJECTEUR = {
  hauteur: 5,       // plafond invisible, perdu dans le noir
  rayonSol: 1.2,    // rayon du disque de lumière au sol
};

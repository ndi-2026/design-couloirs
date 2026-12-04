// Mesures partagées de la salle IX (en mètres). Salle de 10 m : z va de +5 (entrée) à -5 (fond).

// Le trou au fond, à la place de la porte : une fosse rectangulaire aux bords nets.
export const TROU = {
  largeur: 2.4,
  zAvant: -2.8,     // bord côté visiteur
  zArriere: -4.6,   // bord côté fond
  profondeur: 8,    // on ne voit jamais le fond
};

// Le sol déborde largement de la salle : ses bords ne doivent jamais apparaître dans le noir.
export const SOL_ETENDU = 40;

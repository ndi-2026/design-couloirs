// Mesures de la scène (m), partagées entre la structure, l'éclairage, le décor et la porte.
// Couloir : 6 m de large, 4 m de haut, 14 m de long (z de +7, entrée, à -7, porte).
//
// Les cadres sont centrés à 1,8 m de haut (de ~1,1 à ~2,5 m) et, selon placement.json,
// à z ≈ 1,9 / -0,05 / -1,05 / -2,0 / -4,0. Les trous évitent donc cette bande,
// sauf près de l'entrée (z > 2,9 : aucune carte, marge du moteur).

// Trous dans les murs longs. cote : -1 gauche, +1 droite ; z, y : centre ; l, h : taille ; graine : forme.
export const TROUS_MURS = [
  { cote: 1, z: 4.1, y: 2.25, l: 1.7, h: 2.5, graine: 3 },    // grand trou près de l'entrée, à droite (vue vers Mars)
  { cote: -1, z: 0.1, y: 3.3, l: 1.6, h: 0.9, graine: 7 },    // au-dessus des cadres, à gauche
  { cote: 1, z: -2.7, y: 3.3, l: 2.0, h: 0.95, graine: 11 },  // au-dessus des cadres, à droite
];

// Trous dans le plafond (caissons effondrés). x, z : centre ; l (selon x), p (selon z).
export const TROUS_PLAFOND = [
  { x: -0.6, z: 2.4, l: 1.9, p: 1.6, graine: 5 },
  { x: 0.9, z: -3.4, l: 1.6, p: 1.4, graine: 13 },
];

// Panneaux tombés : béton nu visible (pas de trou). Hors de la bande des cadres.
export const PANNEAUX_TOMBES = [
  { cote: -1, z: 3.6, y: 0.5, l: 1.2, h: 1 },
  { cote: -1, z: -3.0, y: 3.5, l: 1.2, h: 1 },
  { cote: 1, z: 0.9, y: 0.5, l: 1.2, h: 1 },
  { cote: 1, z: 1.1, y: 3.5, l: 1.2, h: 1 },
];

// Mur d'écrans du fond, en U autour de la porte (repris de 2031-2035).
export const MUR_ECRANS = [
  { x: -1.9, y: 1.75, l: 1.9, h: 2.5 },
  { x: 1.9, y: 1.75, l: 1.9, h: 2.5 },
  { x: 0, y: 3.5, l: 5.7, h: 0.7 },
];

// Rampes du plafond (reprises de 2031-2035). La droite est tombée : un tronçon pend en biais.
export const RAMPE = { x: 1.7, descente: 0.25, largeur: 0.12, epaisseur: 0.06 };
export const RAMPE_TOMBEE = { zHaut: -0.4, zBas: -4.4, yBas: 0.35 };

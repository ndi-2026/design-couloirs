// Structure de la salle IX : presque rien. Pas de murs ni de plafond, le noir en tient lieu.
// Un sol de pierre noire mate, très large, percé au fond d'une fosse aux bords nets.
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils.js';
import { TROU, SOL_ETENDU } from './mesures.js';

// Pas de murs ni de plafond : la salle n'a pas de limites visibles.
export function Murs() { return null; }
export function Plafond() { return null; }

// Grandes dalles de pierre mate, joints à peine plus sombres, grain léger. Dessinée en gris : la couleur du sol la teinte.
function textureDalles() {
  return textureCanvas(512, 512, (g, w, h) => {
    g.fillStyle = '#9a9a9a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    g.strokeStyle = 'rgba(0,0,0,0.55)';
    g.lineWidth = 3;
    g.strokeRect(0, 0, w, h);
  }, { repetition: [1 / 1.5, 1 / 1.5] }); // une dalle = 1,5 m (les UV du sol sont en mètres)
}

// Plan du sol (dans le plan x / -z) avec le trou découpé.
function geometrieSol() {
  const d = SOL_ETENDU / 2;
  const forme = new THREE.Shape([
    new THREE.Vector2(-d, -d), new THREE.Vector2(d, -d), new THREE.Vector2(d, d), new THREE.Vector2(-d, d),
  ]);
  const l = TROU.largeur / 2;
  // Le sol est tourné de -90° autour de x : y de la forme = -z du monde.
  forme.holes.push(new THREE.Path([
    new THREE.Vector2(-l, -TROU.zAvant), new THREE.Vector2(-l, -TROU.zArriere),
    new THREE.Vector2(l, -TROU.zArriere), new THREE.Vector2(l, -TROU.zAvant),
  ]));
  return new THREE.ShapeGeometry(forme);
}

export function Sol({ style }) {
  const geo = useJetable(geometrieSol, []);
  const tex = useJetable(textureDalles, []);
  const { largeur, zAvant, zArriere, profondeur: P } = TROU;
  const lz = zAvant - zArriere;
  const zc = (zAvant + zArriere) / 2;
  // Parois de la fosse, tournées vers l'intérieur : elles s'éteignent dans le noir en descendant.
  const parois = [
    { pos: [0, -P / 2, zAvant], rot: [0, Math.PI, 0], l: largeur },
    { pos: [0, -P / 2, zArriere], rot: [0, 0, 0], l: largeur },
    { pos: [-largeur / 2, -P / 2, zc], rot: [0, Math.PI / 2, 0], l: lz },
    { pos: [largeur / 2, -P / 2, zc], rot: [0, -Math.PI / 2, 0], l: lz },
  ];
  return (
    <group>
      <mesh geometry={geo} rotation-x={-Math.PI / 2}>
        <meshStandardMaterial color={style.couleurSol} map={tex} roughness={0.85} metalness={0} />
      </mesh>
      {parois.map((p, i) => (
        <mesh key={i} position={p.pos} rotation={p.rot}>
          <planeGeometry args={[p.l, P]} />
          <meshStandardMaterial color={style.couleurSol} roughness={0.95} />
        </mesh>
      ))}
      {/* Fond de la fosse : noir pur, on ne le voit jamais. */}
      <mesh position={[0, -P, zc]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[largeur, lz]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
    </group>
  );
}

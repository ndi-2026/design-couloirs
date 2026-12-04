// 2021–2025 : « le musée qui s'écrit tout seul ». Galerie blanche, lumineuse, générée en direct par l'IA.
// Étapes faites : ambiance, structure. Le reste vient encore du moteur (src/moteur/defauts.jsx).
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';

const style = {
  resolution: 0.8,
  hauteur: 5,                 // plafond haut de galerie : laisse la place à l'écran keynote au-dessus de la porte
  couleurFond: '#f1f0f7',     // blanc lavande : sert aussi au brouillard
  couleurMurs: '#fafafc',     // blanc galerie
  couleurSol: '#d8d6dd',      // béton ciré clair
  couleurPlafond: '#ffffff',  // dalles lumineuses
  couleurCadre: '#dcdde3',    // aluminium fin
  // Clés propres à la scène.
  couleurJoint: '#a9a7b3',    // creux d'ombre (plinthes en retrait, joints du plafond)
  couleurTexte: '#1b1b24',    // texte, curseur
  couleurGrille: '#7b5cff',   // grille de génération
  irise: ['#7b5cff', '#3d8bff', '#ff9a6b'], // dégradé « IA » : violet → bleu → pêche
  couleurEcran: '#0d0d14',    // fond de l'écran keynote
};

// Mesures de la scène (m).
const ESTRADE = { hauteur: 0.22, profondeur: 1.4, passage: 2.2 }; // passage : vide central devant la porte
const ECRAN = { largeur: 4.4, hauteur: 1.3, centreY: 3.9 };       // au-dessus de l'enseigne de la porte (≤ 3,1 m)
const MODULE_PLAFOND = 1.5;                                       // longueur d'un rang de dalles

/* ------------------------------------------------------------------ textures */

function textureLisse(t) {
  t.anisotropy = 8; // reste net vu en rasant (sol, plafond)
  return t;
}

// Enduit blanc : un grain à peine visible, pour que le mur ne soit pas un aplat de synthèse.
function dessinEnduit(s) {
  return (g, w, h) => {
    g.fillStyle = s.couleurMurs;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.018)' : 'rgba(255,255,255,0.5)';
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  };
}

// Béton ciré : nuages doux plus clairs et plus sombres, puis un fin moucheté.
function dessinBeton(s) {
  return (g, w, h) => {
    g.fillStyle = s.couleurSol;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 40 + Math.random() * 100;
      const clair = Math.random() < 0.5;
      const d = g.createRadialGradient(0, 0, 0, 0, 0, r);
      d.addColorStop(0, clair ? 'rgba(255,255,255,0.08)' : 'rgba(60,55,75,0.035)');
      d.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = d;
      // Dessiné aussi décalé d'une largeur / hauteur pour que la texture se raccorde quand elle se répète.
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        g.save();
        g.translate(x + dx, y + dy);
        g.fillRect(-r, -r, r * 2, r * 2);
        g.restore();
      }
    }
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(40,35,55,0.12)' : 'rgba(255,255,255,0.25)';
      g.fillRect(Math.random() * w, Math.random() * h, 1, 1);
    }
  };
}

// Plafond : un rang de 6 m (largeur) sur MODULE_PLAFOND m, répété sur la longueur.
// Bande centrale de 2 × 2 dalles lumineuses, bords mats. `lumineux` : version pour l'emissiveMap (dalles blanches, reste noir).
function dessinPlafond(s, lumineux) {
  return (g, w, h) => {
    const pxm = w / 6;
    g.fillStyle = lumineux ? '#000' : '#f3f3f6';
    g.fillRect(0, 0, w, h);
    const bande = 2.6 * pxm, joint = 0.05 * pxm;
    const x0 = (w - bande) / 2;
    g.fillStyle = lumineux ? '#000' : s.couleurJoint;
    g.fillRect(x0, 0, bande, h);
    g.fillStyle = lumineux ? '#fff' : s.couleurPlafond;
    for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      g.fillRect(x0 + joint + x * (bande / 2), y * (h / 2) + joint, bande / 2 - joint * 2 + (x ? joint : 0), h / 2 - joint * 2);
    }
  };
}

/* ------------------------------------------------------------------ structure */

function Murs({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const texLong = useJetable(
    () => textureLisse(textureCanvas(512, 256, dessinEnduit(s), { repetition: [L / 4, H / 2] })),
    [s, L, H],
  );
  const texCourt = useJetable(
    () => textureLisse(textureCanvas(512, 256, dessinEnduit(s), { repetition: [W / 4, H / 2] })),
    [s, W, H],
  );
  const matLong = useJetable(() => new THREE.MeshStandardMaterial({ map: texLong, roughness: 0.92 }), [texLong]);
  const matCourt = useJetable(() => new THREE.MeshStandardMaterial({ map: texCourt, roughness: 0.92 }), [texCourt]);
  // Creux d'ombre : les murs « flottent » au-dessus du sol (plinthe en retrait de galerie).
  const matJoint = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurJoint }), [s]);
  const creux = 0.05;

  return (
    <group>
      {[-1, 1].map((cote) => (
        <group key={cote}>
          <mesh position={[cote * W / 2, H / 2, 0]} rotation-y={-cote * Math.PI / 2} material={matLong}>
            <planeGeometry args={[L, H]} />
          </mesh>
          <mesh position={[cote * (W / 2 - 0.002), creux / 2, 0]} rotation-y={-cote * Math.PI / 2} material={matJoint}>
            <planeGeometry args={[L, creux]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, H / 2, -L / 2]} material={matCourt}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <mesh position={[0, creux / 2, -L / 2 + 0.002]} material={matJoint}>
        <planeGeometry args={[W, creux]} />
      </mesh>
      <mesh position={[0, H / 2, L / 2]} rotation-y={Math.PI} material={matCourt}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <Scene dims={dims} style={s} />
    </group>
  );
}

// Mur du fond : scène de keynote. Deux estrades basses de part et d'autre de la porte
// (le passage central reste libre pour la porte) et le cadre de l'écran géant, encore éteint.
function Scene({ dims, style: s }) {
  const { largeur: W, longueur: L } = dims;
  const fond = -L / 2;
  const largeurEstrade = (W - ESTRADE.passage) / 2;
  const matEstrade = useJetable(() => new THREE.MeshStandardMaterial({ color: '#f6f6f9', roughness: 0.6 }), []);
  const matJoint = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurJoint }), [s]);
  const matAlu = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, roughness: 0.35, metalness: 0.7 }), [s]);
  const matEcran = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurEcran, roughness: 0.2 }), [s]);

  return (
    <group>
      {[-1, 1].map((cote) => {
        const x = cote * (ESTRADE.passage / 2 + largeurEstrade / 2);
        const z = fond + ESTRADE.profondeur / 2;
        return (
          <group key={cote}>
            <mesh position={[x, ESTRADE.hauteur / 2 + 0.02, z]} material={matEstrade}>
              <boxGeometry args={[largeurEstrade, ESTRADE.hauteur - 0.04, ESTRADE.profondeur]} />
            </mesh>
            {/* socle en retrait : l'estrade semble posée en lévitation */}
            <mesh position={[x, 0.01, z - 0.03]} material={matJoint}>
              <boxGeometry args={[largeurEstrade - 0.06, 0.02, ESTRADE.profondeur - 0.06]} />
            </mesh>
          </group>
        );
      })}
      {/* Écran keynote : cadre aluminium + dalle noire (allumé à l'étape décor) */}
      <mesh position={[0, ECRAN.centreY, fond + 0.04]} material={matAlu}>
        <boxGeometry args={[ECRAN.largeur + 0.1, ECRAN.hauteur + 0.1, 0.06]} />
      </mesh>
      <mesh position={[0, ECRAN.centreY, fond + 0.071]} material={matEcran}>
        <planeGeometry args={[ECRAN.largeur, ECRAN.hauteur]} />
      </mesh>
    </group>
  );
}

function Sol({ dims, style: s }) {
  const tex = useJetable(
    () => textureLisse(textureCanvas(512, 512, dessinBeton(s), { repetition: [dims.largeur / 3, dims.longueur / 3] })),
    [s, dims.largeur, dims.longueur],
  );
  // Béton ciré : un peu satiné, il accrochera la lumière du plafond à l'étape éclairage.
  const mat = useJetable(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), [tex]);
  return (
    <mesh rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={[dims.largeur, dims.longueur]} />
    </mesh>
  );
}

function Plafond({ dims, style: s }) {
  const rangs = dims.longueur / MODULE_PLAFOND;
  const tex = useJetable(
    () => textureLisse(textureCanvas(512, 128, dessinPlafond(s, false), { repetition: [1, rangs] })),
    [s, rangs],
  );
  const texLum = useJetable(
    () => textureLisse(textureCanvas(512, 128, dessinPlafond(s, true), { repetition: [1, rangs] })),
    [s, rangs],
  );
  // Les dalles brillent d'elles-mêmes (emissive) : le plafond ne paraît plus gris, quel que soit l'éclairage.
  const mat = useJetable(
    () => new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: texLum, emissiveIntensity: 0.9, roughness: 1 }),
    [tex, texLum],
  );
  return (
    <mesh position-y={dims.hauteur} rotation-x={Math.PI / 2} material={mat}>
      <planeGeometry args={[dims.largeur, dims.longueur]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ décor */

// Brouillard très léger et lointain : il adoucit juste le fond, sans voiler le couloir.
function Decor({ dims, style: s }) {
  return <fog attach="fog" args={[s.couleurFond, 9, dims.longueur + 14]} />;
}

export default { style, Murs, Sol, Plafond, Decor };

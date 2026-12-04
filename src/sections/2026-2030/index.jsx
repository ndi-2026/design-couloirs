// 2026–2030 : « le musée qui décide pour vous », en néo-Frutiger Aero. L'utopie éco-tech brillante :
// laque blanche, verre aqua, sol nacré, verrière ouverte sur un ciel parfait (trop parfait).
// Étapes faites : ambiance, structure, éclairage. Le reste (cadres, porte, décor) vient encore du moteur.
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';

const style = {
  resolution: 0.9,            // pas de filtre rétro (écart volontaire avec le JSON : 0.8 + filtreRetro 0.2)
  hauteur: 4.5,               // un peu plus bas que la galerie de 2021–2025 (5 m), mais ouvert sur le ciel
  couleurFond: '#d4f0fc',     // bleu ciel pâle : sert aussi au brouillard
  couleurMurs: '#f4fbff',     // laque blanche
  couleurSol: '#e6f5fb',      // nacré
  couleurPlafond: '#ffffff',
  couleurCadre: '#cfe6f2',    // chrome bleuté
  // Clés propres à la scène.
  ciel: ['#2f9ee8', '#bfe8ff'],    // verrière : zénith → horizon
  verre: ['#5ccfe6', '#b8f0fa'],   // bande de verre aqua : bas → haut
  vert: ['#7ccf3f', '#c3f07a'],    // herbe, feuilles
  couleurAccent: '#1e88e5',        // interface, reflets
  couleurTexte: '#0b3c5d',         // texte, curseur
};

// Mesures de la scène (m).
const GORGE = 0.45;                         // rayon de l'arrondi entre murs et plafond
const BANDE = { hauteur: 0.95, avance: 0.03 }; // bande de verre aqua au bas des murs
const VERRIERE = { marge: 0.35, fondMarge: 1 };  // ouverture du plafond : retrait depuis les gorges et les bouts
const PASSAGE = 1.9;                        // vide laissé autour de la porte (1,6 m) sur le mur du fond
const e = 0.004;                            // décollement des surfaces superposées

/* ------------------------------------------------------------------ textures */

function textureLisse(t) {
  t.anisotropy = 8;
  return t;
}

// Verre « Aero » : dégradé aqua profond → clair, avec la brillance typique sur la moitié haute
// et un filet blanc au sommet.
function dessinVerre(s) {
  return (g, w, h) => {
    const d = g.createLinearGradient(0, h, 0, 0);
    d.addColorStop(0, s.verre[0]);
    d.addColorStop(1, s.verre[1]);
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
    const brillance = g.createLinearGradient(0, 0, 0, h * 0.5);
    brillance.addColorStop(0, 'rgba(255,255,255,0.75)');
    brillance.addColorStop(1, 'rgba(255,255,255,0.08)');
    g.fillStyle = brillance;
    g.fillRect(0, h * 0.04, w, h * 0.46);
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.fillRect(0, 0, w, h * 0.025);
  };
}

// Ciel de la verrière : dégradé du zénith (au centre) vers l'horizon (sur les bords), nuages ronds et doux.
// La texture est couchée sur le plafond : x = travers du couloir, y = longueur.
function dessinCiel(s) {
  return (g, w, h) => {
    const d = g.createLinearGradient(0, 0, w, 0);
    d.addColorStop(0, s.ciel[1]);
    d.addColorStop(0.5, s.ciel[0]);
    d.addColorStop(1, s.ciel[1]);
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
    // Nuages : grappes de disques flous, blancs.
    for (let n = 0; n < 9; n++) {
      const cx = w * (0.15 + Math.random() * 0.7), cy = (n + 0.5) * (h / 9) + (Math.random() - 0.5) * 30;
      for (let i = 0; i < 7; i++) {
        const x = cx + (Math.random() - 0.5) * w * 0.25, y = cy + (Math.random() - 0.5) * 40, r = 18 + Math.random() * 30;
        const nuage = g.createRadialGradient(x, y, 0, x, y, r);
        nuage.addColorStop(0, 'rgba(255,255,255,0.9)');
        nuage.addColorStop(0.6, 'rgba(255,255,255,0.55)');
        nuage.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = nuage;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }
  };
}

// Nacre : reflets doux, légèrement bleus et verts.
function dessinNacre(s) {
  return (g, w, h) => {
    g.fillStyle = s.couleurSol;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 80 + Math.random() * 140;
      const teinte = ['rgba(255,255,255,0.12)', 'rgba(150,220,255,0.05)', 'rgba(190,240,200,0.035)'][i % 3];
      const d = g.createRadialGradient(0, 0, 0, 0, 0, r);
      d.addColorStop(0, teinte);
      d.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = d;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        g.save();
        g.translate(x + dx, y + dy);
        g.fillRect(-r, -r, r * 2, r * 2);
        g.restore();
      }
    }
  };
}

// Dégradé vertical : blanc en bas de la texture, noir en haut. Sert d'alphaMap aux lueurs et aux ombres :
// le +y local du plan pointe vers là où l'effet s'efface.
function useDegrade() {
  return useJetable(() => textureCanvas(4, 128, (g, w, h) => {
    const d = g.createLinearGradient(0, h, 0, 0);
    d.addColorStop(0, '#fff');
    d.addColorStop(0.35, '#555');
    d.addColorStop(1, '#000');
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
  }), []);
}

/* ------------------------------------------------------------------ structure */

// Laque blanche brillante : vernis (clearcoat) qui accroche la lumière.
function useLaque(couleur) {
  return useJetable(() => new THREE.MeshPhysicalMaterial({ color: couleur, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }), [couleur]);
}

function Murs({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const laque = useLaque(s.couleurMurs);
  const matGorge = useJetable(() => {
    const m = laque.clone();
    m.side = THREE.DoubleSide;
    return m;
  }, [laque]);
  const texVerre = useJetable(() => textureLisse(textureCanvas(8, 256, dessinVerre(s))), [s]);
  const matVerre = useJetable(() => new THREE.MeshPhysicalMaterial({
    map: texVerre, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9,
  }), [texVerre]);
  const matChrome = useJetable(() => new THREE.MeshStandardMaterial({ color: '#e8f4fa', roughness: 0.15, metalness: 0.9 }), []);
  const largeurCote = (W - PASSAGE) / 2;
  const yBande = BANDE.hauteur / 2;

  return (
    <group>
      {[-1, 1].map((cote) => (
        <group key={cote}>
          <mesh position={[cote * W / 2, H / 2, 0]} rotation-y={-cote * Math.PI / 2} material={laque}>
            <planeGeometry args={[L, H]} />
          </mesh>
          {/* gorge arrondie entre le mur et le plafond */}
          <mesh position={[cote * (W / 2 - GORGE), H - GORGE, 0]} rotation-x={Math.PI / 2} material={matGorge}>
            <cylinderGeometry args={[GORGE, GORGE, L, 24, 1, true, cote > 0 ? Math.PI / 2 : Math.PI, Math.PI / 2]} />
          </mesh>
          {/* bande de verre aqua et son boudin chromé */}
          <mesh position={[cote * (W / 2 - BANDE.avance), yBande, 0]} rotation-y={-cote * Math.PI / 2} material={matVerre}>
            <planeGeometry args={[L, BANDE.hauteur]} />
          </mesh>
          <mesh position={[cote * (W / 2 - BANDE.avance), BANDE.hauteur + 0.02, 0]} rotation-x={Math.PI / 2} material={matChrome}>
            <cylinderGeometry args={[0.025, 0.025, L, 12]} />
          </mesh>
          {/* mur du fond : bande de part et d'autre de la porte */}
          <mesh position={[cote * (PASSAGE / 2 + largeurCote / 2), yBande, -L / 2 + BANDE.avance]} material={matVerre}>
            <planeGeometry args={[largeurCote, BANDE.hauteur]} />
          </mesh>
          <mesh position={[cote * (PASSAGE / 2 + largeurCote / 2), BANDE.hauteur + 0.02, -L / 2 + BANDE.avance]}
            rotation-z={Math.PI / 2} material={matChrome}>
            <cylinderGeometry args={[0.025, 0.025, largeurCote, 12]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, H / 2, -L / 2]} material={laque}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <mesh position={[0, H / 2, L / 2]} rotation-y={Math.PI} material={laque}>
        <planeGeometry args={[W, H]} />
      </mesh>
    </group>
  );
}

function Sol({ dims, style: s }) {
  const tex = useJetable(
    () => textureLisse(textureCanvas(512, 512, dessinNacre(s), { repetition: [dims.largeur / 4, dims.longueur / 4] })),
    [s, dims.largeur, dims.longueur],
  );
  const mat = useJetable(() => new THREE.MeshPhysicalMaterial({
    map: tex, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05,
  }), [tex]);
  return (
    <mesh rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={[dims.largeur, dims.longueur]} />
    </mesh>
  );
}

function Plafond({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const laque = useLaque(s.couleurPlafond);
  const largeurV = W - 2 * (GORGE + VERRIERE.marge);
  const longueurV = L - 2 * VERRIERE.fondMarge;
  const texCiel = useJetable(() => textureLisse(textureCanvas(256, 1024, dessinCiel(s))), [s]);
  // Le ciel brille de lui-même et ignore le brouillard : c'est une ouverture (ou un écran ?).
  const matCiel = useJetable(() => new THREE.MeshBasicMaterial({ map: texCiel, toneMapped: false, fog: false }), [texCiel]);
  const matChrome = useJetable(() => new THREE.MeshStandardMaterial({ color: '#f2f8fb', roughness: 0.2, metalness: 0.6 }), []);

  return (
    <group>
      <mesh position-y={H} rotation-x={Math.PI / 2} material={laque}>
        <planeGeometry args={[W, L]} />
      </mesh>
      <mesh position-y={H - e} rotation-x={Math.PI / 2} material={matCiel}>
        <planeGeometry args={[largeurV, longueurV]} />
      </mesh>
      {/* cadre arrondi de la verrière : boudins sur les quatre côtés */}
      {[-1, 1].map((cote) => (
        <group key={cote}>
          <mesh position={[cote * largeurV / 2, H - 0.04, 0]} rotation-x={Math.PI / 2} material={matChrome}>
            <cylinderGeometry args={[0.05, 0.05, longueurV + 0.1, 12]} />
          </mesh>
          <mesh position={[0, H - 0.04, cote * longueurV / 2]} rotation-z={Math.PI / 2} material={matChrome}>
            <cylinderGeometry args={[0.05, 0.05, largeurV + 0.1, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ éclairage */

// Plein jour : lumière blanche et fraîche qui tombe de la verrière, rebond légèrement vert (l'herbe, dehors).
function Eclairage({ dims, style: s }) {
  const k = s.lumiere ?? 1;
  const { hauteur: H, longueur: L } = dims;
  const sources = [];
  for (let z = L / 2 - 2.5; z > -L / 2 + 1; z -= 3.5) sources.push(z);
  const cible = useJetable(() => new THREE.Object3D(), []);

  return (
    <>
      <hemisphereLight args={['#ffffff', '#e3f6ee', 2.3 * k]} />
      <ambientLight intensity={0.6 * k} color="#f0f9ff" />
      {/* soleil, un peu de biais, pour que la laque et le sol accrochent un reflet */}
      <directionalLight position={[2.5, 10, 4]} target={cible} intensity={1.3 * k} color="#fffaf0" />
      <primitive object={cible} position={[0, 0, -2]} />
      {sources.map((z) => (
        <pointLight key={z} position={[0, H - 0.6, z]} intensity={4 * k} distance={9} decay={1.5} color="#f4fbff" />
      ))}
      <Lueurs dims={dims} style={s} />
    </>
  );
}

// Lueurs simulées (plans additifs) : la lumière du ciel qui lave les gorges et le haut des murs,
// et la bande de verre qui rayonne un peu sur le sol.
function Lueurs({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const degrade = useDegrade();
  const lueur = (couleur, opacite) => new THREE.MeshBasicMaterial({
    color: couleur, alphaMap: degrade, transparent: true, opacity: opacite,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const matHautMur = useJetable(() => lueur('#d8f1ff', 0.35), [degrade]);
  const matSol = useJetable(() => lueur(s.verre[0], 0.18), [degrade, s]);

  return (
    <group>
      {[-1, 1].map((cote) => (
        <group key={cote}>
          {/* haut du mur, sous la gorge : brillant en haut, s'efface vers le bas */}
          <mesh position={[cote * (W / 2 - e), H - GORGE - 0.5, 0]} rotation={[0, -cote * Math.PI / 2, Math.PI]} material={matHautMur}>
            <planeGeometry args={[L, 1]} />
          </mesh>
          {/* reflet aqua de la bande de verre sur le sol */}
          <mesh position={[cote * (W / 2 - 0.4), e, 0]} rotation={[-Math.PI / 2, 0, cote * Math.PI / 2]} material={matSol}>
            <planeGeometry args={[L, 0.8]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ décor */

// Pour l'instant, le décor se limite au brouillard bleu ciel : léger, il adoucit seulement le fond.
function Decor({ dims, style: s }) {
  return <fog attach="fog" args={[s.couleurFond, 9, dims.longueur + 14]} />;
}

export default { style, Murs, Sol, Plafond, Eclairage, Decor };

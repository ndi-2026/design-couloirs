// 2011–2015 : brief dans periode.md.
// Rendu « PS2 propre » : résolution moyenne, textures lissées, pas de tremblement des sommets.
// Décor skeuomorphe sur tout le couloir : lin d'iOS 5, lambris de noyer, parquet, fenêtres en bois sur un parc.
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useFrame, useThree } from '@react-three/fiber';
import { textureCanvas, useJetable } from '../../moteur/outils';

// Palette du brief.
const SKEUO = {
  lin: '#d9d2c3',
  noyer: '#6b4423',
  noyerFonce: '#4a2e17',
  parquet: '#7a4e2d',
  parquetFonce: '#5e3a20',
  plafond: '#3b2a1e',
  plafondFonce: '#2e2016',
  cuir: '#8b5a3c',
  laiton: '#b08d57',
  feutre: '#2e5e3a',
  surpiqure: '#e8d5b0',
};

const style = {
  resolution: 0.5,
  longueur: 16,          // jusqu'à 6 cartes sans serrer
  couleurFond: '#1e1712', // couloir fermé : le fond ne se voit pas ; pas de brouillard (pas d'effet laiteux)
  couleurCadre: SKEUO.cuir, // provisoire, en attendant l'étape « cadres »
};

/* ------------------------------------------------------------------ textures (canvas, lissées) */

// Graine fixe : les dessins « aléatoires » sont identiques à chaque chargement.
function generateur(graine) {
  return () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
}

// Lin d'iOS 5 : fils horizontaux et verticaux légèrement irréguliers.
function lin(g, w, h) {
  const alea = generateur(3);
  g.fillStyle = SKEUO.lin; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) {
    g.fillStyle = `rgba(${alea() > 0.5 ? '255,255,255' : '90,70,50'},${0.05 + alea() * 0.12})`;
    g.fillRect(0, y, w, 1);
  }
  for (let x = 0; x < w; x += 2) {
    g.fillStyle = `rgba(${alea() > 0.5 ? '255,255,255' : '90,70,50'},${0.04 + alea() * 0.1})`;
    g.fillRect(x, 0, 1, h);
  }
}

// Planches veinées (lambris, parquet, plafond). Les planches suivent l'axe v de la texture.
const planches = (clair, fonce, graine) => (g, w, h) => {
  const alea = generateur(graine);
  const l = w / 4;
  for (let i = 0; i < 4; i++) {
    g.fillStyle = alea() > 0.5 ? clair : fonce;
    g.fillRect(i * l, 0, l, h);
    // Veines : traits fins ondulés.
    g.strokeStyle = 'rgba(30,15,5,0.25)'; g.lineWidth = 1;
    for (let v = 0; v < 6; v++) {
      const x0 = i * l + 3 + alea() * (l - 6), amp = 1 + alea() * 2, per = 20 + alea() * 30;
      g.beginPath();
      for (let y = 0; y <= h; y += 4) g.lineTo(x0 + Math.sin(y / per) * amp, y);
      g.stroke();
    }
    // Joints : bord sombre de chaque planche, et un joint en bout décalé.
    g.fillStyle = 'rgba(20,10,4,0.55)';
    g.fillRect(i * l, 0, 1, h);
    g.fillRect(i * l, Math.floor(alea() * h), l, 1);
  }
};

function parc(g, w, h) {
  const ciel = g.createLinearGradient(0, 0, 0, h * 0.62);
  ciel.addColorStop(0, '#7fbde8');
  ciel.addColorStop(1, '#e3f1f8');
  g.fillStyle = ciel; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7fb069'; g.fillRect(0, h * 0.62, w, h * 0.38);
  const alea = generateur(7);
  for (let i = 0; i < 26; i++) {
    const x = alea() * w, r = 14 + alea() * 24, base = h * (0.62 + alea() * 0.04);
    g.fillStyle = '#5b3d24'; g.fillRect(x - 2, base - r * 0.8, 4, r * 0.8);
    g.fillStyle = alea() > 0.5 ? '#2f6b3a' : '#4a8f45';
    g.beginPath(); g.arc(x, base - r * 1.4, r, 0, Math.PI * 2); g.fill();
  }
}

/* ------------------------------------------------------------------ géométrie des murs */

const BAS_FENETRE = 2.6;     // fenêtres au-dessus des cadres
const HAUT_FENETRE = 3.5;
const LARGEUR_FENETRE = 1.1;
const LARGEUR_PORTE = 1.8;   // porte du moteur (1,6 m) + jeu : rien ne doit la recouvrir
const TUILE_LIN = 0.5;       // taille d'une tuile de lin (m) : fils fins

// Une fenêtre par mur, au milieu du couloir.
const positionsFenetres = () => [0];

// Rectangles pleins d'un mur [z0, z1] × [0, H], percé d'ouvertures de même hauteur.
function rectanglesMur(z0, z1, H, ouvertures, largeur, bas, haut) {
  const rects = [{ z0, z1, y0: 0, y1: bas }, { z0, z1, y0: haut, y1: H }];
  const bords = [z0, ...[...ouvertures].sort((a, b) => a - b).flatMap((z) => [z - largeur / 2, z + largeur / 2]), z1];
  for (let i = 0; i < bords.length; i += 2) rects.push({ z0: bords[i], z1: bords[i + 1], y0: bas, y1: haut });
  return rects.filter((r) => r.z1 - r.z0 > 1e-3 && r.y1 - r.y0 > 1e-3);
}

// Fusionne les rectangles des deux murs latéraux en une géométrie, UV en mètres (texture continue).
function geometrieMurs(rects, W, tuile) {
  const morceaux = [];
  for (const cote of [-1, 1]) {
    for (const r of rects) {
      const lz = r.z1 - r.z0, ly = r.y1 - r.y0, zc = (r.z0 + r.z1) / 2, yc = (r.y0 + r.y1) / 2;
      const geo = new THREE.PlaneGeometry(lz, ly);
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (zc + cote * pos.getX(i)) / tuile, (yc + pos.getY(i)) / tuile);
      geo.rotateY(-cote * Math.PI / 2); // face vers l'intérieur du couloir
      geo.translate(cote * W / 2, yc, zc);
      morceaux.push(geo);
    }
  }
  const fusion = mergeGeometries(morceaux);
  morceaux.forEach((g) => g.dispose());
  return fusion;
}

/* ------------------------------------------------------------------ murs */

function Murs({ dims }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;

  // Murs latéraux : lin percé de fenêtres en bois.
  const texLin = useJetable(() => textureCanvas(128, 128, lin, { repetition: [1, 1] }), []);
  const matLin = useJetable(() => new THREE.MeshStandardMaterial({ map: texLin, roughness: 0.95 }), [texLin]);
  const geoLin = useJetable(() => geometrieMurs(
    rectanglesMur(-L / 2, L / 2, H, positionsFenetres(L), LARGEUR_FENETRE, BAS_FENETRE, HAUT_FENETRE), W, TUILE_LIN), [W, H, L]);

  // Murs du fond et de l'entrée : lin à la même échelle.
  const texBout = useJetable(() => textureCanvas(128, 128, lin, { repetition: [W / TUILE_LIN, H / TUILE_LIN] }), [W, H]);
  const matBout = useJetable(() => new THREE.MeshStandardMaterial({ map: texBout, roughness: 0.95 }), [texBout]);

  return (
    <group>
      <mesh geometry={geoLin} material={matLin} />
      <mesh position={[0, H / 2, -L / 2]} material={matBout}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <mesh position={[0, H / 2, L / 2]} rotation-y={Math.PI} material={matBout}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <Lambris dims={dims} />
      {positionsFenetres(L).map((z) => [-1, 1].map((c) => <FenetreBois key={`${z}${c}`} z={z} cote={c} W={W} />))}
      <Paysage dims={dims} />
    </group>
  );
}

// Lambris de noyer (0 → 1 m) et sa cimaise, sur les deux murs latéraux et le fond.
function Lambris({ dims }) {
  const { largeur: W, longueur: L } = dims;
  const tex = useJetable(() => textureCanvas(128, 128, planches(SKEUO.noyer, SKEUO.noyerFonce, 11), { repetition: [L / 0.8, 1] }), [L]);
  // Mur du fond : deux morceaux, de part et d'autre de la porte (1,6 m, plus 10 cm de jeu de chaque côté).
  const lFond = (W - LARGEUR_PORTE) / 2, xFond = (LARGEUR_PORTE + lFond) / 2;
  const texFond = useJetable(() => textureCanvas(128, 128, planches(SKEUO.noyer, SKEUO.noyerFonce, 11), { repetition: [lFond / 0.8, 1] }), [lFond]);
  const mat = useJetable(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }), [tex]);
  const matFond = useJetable(() => new THREE.MeshStandardMaterial({ map: texFond, roughness: 0.55 }), [texFond]);
  const matCimaise = useJetable(() => new THREE.MeshStandardMaterial({ color: SKEUO.noyerFonce, roughness: 0.4 }), []);
  return (
    <group>
      {[-1, 1].map((c) => (
        <group key={c} position-x={c * (W / 2 - 0.02)}>
          <mesh position-y={0.5} rotation-y={-c * Math.PI / 2} material={mat}>
            <planeGeometry args={[L, 1]} />
          </mesh>
          <mesh position={[-c * 0.02, 1.02, 0]} material={matCimaise}>
            <boxGeometry args={[0.08, 0.06, L]} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((c) => (
        <group key={c} position={[c * xFond, 0, -L / 2 + 0.01]}>
          <mesh position-y={0.5} material={matFond}><planeGeometry args={[lFond, 1]} /></mesh>
          <mesh position={[0, 1.02, 0.03]} material={matCimaise}><boxGeometry args={[lFond, 0.06, 0.06]} /></mesh>
        </group>
      ))}
    </group>
  );
}

// Matériaux des fenêtres en bois.
function useMenuiseries() {
  const bois = useJetable(() => new THREE.MeshStandardMaterial({ color: SKEUO.noyerFonce, roughness: 0.45 }), []);
  const verre = useJetable(() => new THREE.MeshBasicMaterial({
    color: '#cfe6ee', transparent: true, opacity: 0.12, depthWrite: false,
  }), []);
  return { bois, verre };
}

// Fenêtre en bois à croisillons, ouverte dans le mur de lin.
function FenetreBois({ z, cote, W }) {
  const { bois, verre } = useMenuiseries();
  const l = LARGEUR_FENETRE, h = HAUT_FENETRE - BAS_FENETRE, e = 0.07, p = 0.16;
  return (
    <group position={[cote * W / 2, (BAS_FENETRE + HAUT_FENETRE) / 2, z]} rotation-y={-cote * Math.PI / 2}>
      {/* Dormant : quatre côtés. */}
      <mesh position-y={h / 2 - e / 2} material={bois}><boxGeometry args={[l, e, p]} /></mesh>
      <mesh position-y={-h / 2 + e / 2} material={bois}><boxGeometry args={[l, e, p]} /></mesh>
      <mesh position-x={-l / 2 + e / 2} material={bois}><boxGeometry args={[e, h, p]} /></mesh>
      <mesh position-x={l / 2 - e / 2} material={bois}><boxGeometry args={[e, h, p]} /></mesh>
      {/* Croisillons. */}
      <mesh material={bois}><boxGeometry args={[0.035, h, 0.05]} /></mesh>
      <mesh material={bois}><boxGeometry args={[l, 0.035, 0.05]} /></mesh>
      {/* Appui. */}
      <mesh position={[0, -h / 2 - 0.03, 0.08]} material={bois}><boxGeometry args={[l + 0.16, 0.05, 0.14]} /></mesh>
      <mesh position-z={-0.02} material={verre}><planeGeometry args={[l, h]} /></mesh>
    </group>
  );
}

// Le parc, derrière les fenêtres. Toujours lumineux, hors brouillard.
function Paysage({ dims }) {
  const { largeur: W, longueur: L } = dims;
  const D = 7; // distance du parc derrière les fenêtres
  const tex = useJetable(() => textureCanvas(1024, 256, parc, { repetition: [2, 1] }), []);
  const mat = useJetable(() => new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false }), [tex]);
  // Assez large pour les vues obliques.
  return [-1, 1].map((c) => (
    <mesh key={c} position={[c * (W / 2 + D), 3, 0]} rotation-y={-c * Math.PI / 2} material={mat}>
      <planeGeometry args={[L + 4 * D, 12]} />
    </mesh>
  ));
}

/* ------------------------------------------------------------------ sol et plafond */

function Sol({ dims }) {
  const { largeur: W, longueur: L } = dims;
  const tex = useJetable(() => textureCanvas(128, 128, planches(SKEUO.parquet, SKEUO.parquetFonce, 5), { repetition: [W / 0.8, L / 1.6] }), [W, L]);
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[W, L]} />
      <meshStandardMaterial map={tex} roughness={0.45} />
    </mesh>
  );
}

// Plafond en lattes de noyer sombre.
function Plafond({ dims }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const tex = useJetable(() => textureCanvas(128, 128, planches(SKEUO.plafond, SKEUO.plafondFonce, 13), { repetition: [W / 0.8, L / 2] }), [W, L]);
  return (
    <mesh position-y={H} rotation-x={Math.PI / 2}>
      <planeGeometry args={[W, L]} />
      <meshStandardMaterial map={tex} roughness={0.8} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ éclairage */

// Lumière de musée chaude (suspensions à globe opalin) + soleil d'après-midi par les deux fenêtres.
// Pas d'ombres portées (rendu « PS2 propre »).
const HAUT_GLOBE = 3.0;

// Cible d'un spot : un objet posé dans la scène.
function useCible(position) {
  return useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(...position);
    return o;
  }, [position[0], position[1], position[2]]); // eslint-disable-line react-hooks/exhaustive-deps
}

function Spot({ position, cible, ...props }) {
  const target = useCible(cible);
  return (
    <>
      <primitive object={target} />
      <spotLight position={position} target={target} decay={2} {...props} />
    </>
  );
}

// Suspension : fil, cache en laiton, globe opalin lumineux, et la lumière juste dessous.
function Suspension({ z, H }) {
  return (
    <group position-z={z}>
      <mesh position-y={(H + HAUT_GLOBE + 0.2) / 2}>
        <cylinderGeometry args={[0.008, 0.008, H - HAUT_GLOBE - 0.2, 4]} />
        <meshStandardMaterial color="#1a120c" />
      </mesh>
      <mesh position-y={HAUT_GLOBE + 0.17}>
        <cylinderGeometry args={[0.04, 0.07, 0.08, 12]} />
        <meshStandardMaterial color={SKEUO.laiton} metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position-y={HAUT_GLOBE}>
        <sphereGeometry args={[0.15, 20, 14]} />
        <meshStandardMaterial color="#fff4e0" emissive="#ffd9a0" emissiveIntensity={1.4} />
      </mesh>
      <pointLight position-y={HAUT_GLOBE - 0.25} intensity={9} decay={2} color="#ffcf8f" />
    </group>
  );
}

function Eclairage({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const k = s.lumiere ?? 1;
  // Suspensions de part et d'autre de la fenêtre du milieu, et une près de la porte.
  const suspensions = [2.5, -2.5, -L / 2 + 2];
  return (
    <>
      {/* Base douce : ciel chaud, rebond brun du parquet. */}
      <hemisphereLight args={['#ffe9cc', '#3a2414', 0.9 * k]} />
      <ambientLight intensity={0.2 * k} />
      {suspensions.map((z) => <Suspension key={z} z={z} H={H} />)}
      {/* Lumière hors champ au-dessus du point de vue de départ : éclaire le premier plan. */}
      <pointLight position={[0, H - 0.4, L / 2 - 1.5]} intensity={8 * k} decay={2} color="#ffcf8f" />
      {/* Soleil : chaque fenêtre projette une tache claire sur le parquet, côté opposé. */}
      {[-1, 1].map((c) => (
        <Spot key={c} position={[c * (W / 2 + 2.5), 5.2, 0.6]} cible={[-c * 1.2, 0, -0.4]}
          angle={0.32} penumbra={0.7} intensity={70 * k} color="#fff0d2" />
      ))}
      {/* La porte du fond, éclairée de face pour rester lisible. */}
      <Spot position={[0, H - 0.3, -L / 2 + 1.8]} cible={[0, 1.3, -L / 2]}
        angle={0.6} penumbra={0.6} intensity={35 * k} color="#ffd9a8" />
    </>
  );
}

/* ------------------------------------------------------------------ décor */

// Feutre vert de Game Center : grain fin, bord surpiqué.
function feutre(g, w, h) {
  const alea = generateur(17);
  g.fillStyle = SKEUO.feutre; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = `rgba(${alea() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + alea() * 0.05})`;
    g.fillRect(alea() * w, alea() * h, 1, 1);
  }
  g.strokeStyle = SKEUO.surpiqure; g.lineWidth = 1.5; g.setLineDash([6, 4]);
  g.strokeRect(8, 8, w - 16, h - 16);
}

function Tapis() {
  const tex = useJetable(() => textureCanvas(256, 512, feutre), []);
  return (
    <mesh position-y={0.006} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[1.8, 3.6]} />
      <meshStandardMaterial map={tex} roughness={1} />
    </mesh>
  );
}

// Webcam au plafond, dans le coin droit près de la porte, tournée vers le couloir.
// Le voyant vert s'allume brièvement toutes les 3 s : quelqu'un regarde déjà.
function Webcam({ dims }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const voyant = useRef();
  useFrame(({ clock }) => {
    if (voyant.current) voyant.current.emissiveIntensity = clock.elapsedTime % 3 < 0.35 ? 3 : 0.15;
  });
  return (
    <group position={[W / 2 - 0.25, H - 0.12, -L / 2 + 0.35]} rotation={[0.35, -0.4, 0, 'YXZ']}>
      {/* Support fixé au plafond. */}
      <mesh position-y={0.07}>
        <cylinderGeometry args={[0.012, 0.012, 0.12, 6]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh>
        <boxGeometry args={[0.12, 0.07, 0.07]} />
        <meshStandardMaterial color="#141414" roughness={0.35} />
      </mesh>
      {/* Objectif. */}
      <mesh position-z={0.04} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.022, 0.022, 0.012, 16]} />
        <meshStandardMaterial color="#05070a" metalness={0.8} roughness={0.15} />
      </mesh>
      <mesh position={[0.042, 0.018, 0.036]}>
        <sphereGeometry args={[0.006, 8, 6]} />
        <meshStandardMaterial ref={voyant} color="#1f5e2c" emissive="#3dff6a" emissiveIntensity={0.15} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Decor({ dims }) {
  return (
    <>
      <Tapis />
      <Webcam dims={dims} />
    </>
  );
}

/* ------------------------------------------------------------------ filtre Instagram */

// Filtre façon Instagram 2011 (Valencia / Earlybird) : chaleur, sépia léger, noirs délavés, vignettage.
// Fait en CSS sur le canvas et deux calques HTML : aucun post-traitement 3D, rien à ajouter au moteur.
const FILTRE = 'sepia(0.3) saturate(1.2) contrast(0.9) brightness(1.04)';

function calque(styleCss) {
  const div = document.createElement('div');
  Object.assign(div.style, { position: 'absolute', inset: '0', pointerEvents: 'none', ...styleCss });
  return div;
}

function PostEffets() {
  const gl = useThree((etat) => etat.gl);

  useEffect(() => {
    const canvas = gl.domElement;
    // Noirs délavés : « lighten » remonte les noirs vers un brun chaud.
    const voile = calque({ background: '#3a2618', mixBlendMode: 'lighten' });
    // Vignettage : coins assombris en brun.
    const vignette = calque({
      background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(40,20,5,0.6) 100%)',
      mixBlendMode: 'multiply',
    });
    canvas.parentElement.append(voile, vignette);
    canvas.style.filter = FILTRE;
    return () => {
      voile.remove();
      vignette.remove();
      canvas.style.filter = '';
    };
  }, [gl]);

  return null;
}

export default { style, Murs, Sol, Plafond, Eclairage, Decor, PostEffets };

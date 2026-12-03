// 2011–2015 : « Du cuir au flat ». Brief : periode.md.
// Rendu « PS2 propre » : résolution moyenne, textures lissées, pas de tremblement des sommets.
// Le couloir bascule net au milieu : moitié skeuomorphe (entrée, z > 0), moitié flat (porte, z < 0).
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

// Palette du brief.
const SKEUO = {
  fond: '#1e1712',
  lin: '#d9d2c3',
  noyer: '#6b4423',
  parquet: '#7a4e2d',
  plafond: '#3b2a1e',
  cuir: '#8b5a3c',
};
const FLAT = {
  fond: '#f2f2f7',
  blanc: '#f7f7f7',
  gris: '#e5e5ea',
  plafond: '#ffffff',
};

const style = {
  resolution: 0.5,
  // Le fond du couloir, vu depuis l'entrée, est le côté flat : le brouillard tire vers le blanc.
  couleurFond: FLAT.fond,
  // Couleurs provisoires (zone skeuo) en attendant l'étape « structure » et la bascule.
  couleurMurs: SKEUO.lin,
  couleurSol: SKEUO.parquet,
  couleurPlafond: SKEUO.plafond,
  couleurCadre: SKEUO.cuir,
};

// Brouillard léger : il ne fait que fondre le fond du couloir.
function Decor({ dims, style: s }) {
  return <fog attach="fog" args={[s.couleurFond, 8, dims.longueur + 8]} />;
}

/* ------------------------------------------------------------------ filtre Instagram */

// Filtre façon Instagram 2011 (Valencia / Earlybird) : chaleur, sépia léger, noirs délavés, vignettage.
// Fait en CSS sur le canvas et deux calques HTML : aucun post-traitement 3D, rien à ajouter au moteur.
// Intensité 1 côté skeuo (z > 0), 0 côté flat : le filtre s'efface quand la caméra passe la bascule.
const filtreCss = (k) =>
  k < 0.01 ? '' : `sepia(${0.3 * k}) saturate(${1 + 0.2 * k}) contrast(${1 - 0.1 * k}) brightness(${1 + 0.04 * k})`;

function calque(styleCss) {
  const div = document.createElement('div');
  Object.assign(div.style, { position: 'absolute', inset: '0', pointerEvents: 'none', ...styleCss });
  return div;
}

function PostEffets() {
  const { gl, camera } = useThree();
  const calques = useRef(null);
  const intensite = useRef(-1);

  useEffect(() => {
    const canvas = gl.domElement;
    const parent = canvas.parentElement;
    // Noirs délavés : « lighten » remonte les noirs vers un brun chaud.
    const voile = calque({ background: '#3a2618', mixBlendMode: 'lighten' });
    // Vignettage : coins assombris en brun.
    const vignette = calque({
      background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(40,20,5,0.6) 100%)',
      mixBlendMode: 'multiply',
    });
    parent.append(voile, vignette);
    calques.current = { canvas, voile, vignette };
    intensite.current = -1;
    return () => {
      voile.remove();
      vignette.remove();
      canvas.style.filter = '';
      calques.current = null;
    };
  }, [gl]);

  useFrame((_, dt) => {
    const c = calques.current;
    if (!c) return;
    const cible = camera.position.z > 0 ? 1 : 0;
    // Fondu court (~0,5 s) quand on passe la bascule ; valeur directe à la première image.
    let k = intensite.current < 0 ? cible : intensite.current + (cible - intensite.current) * Math.min(1, dt * 6);
    if (Math.abs(cible - k) < 0.01) k = cible; // fin du fondu : valeur exacte
    if (k === intensite.current) return;
    intensite.current = k;
    c.canvas.style.filter = filtreCss(k);
    c.voile.style.opacity = String(k);
    c.vignette.style.opacity = String(k);
  });

  return null;
}

export default { style, Decor, PostEffets };

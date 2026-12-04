// Assemble une section : structure, cadres placés selon placement.json (voir placement.js), porte, marqueur de retour.
// Le moteur gère le placement et les clics ; la section ne fait que le rendu de chaque morceau.
import { useLayoutEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useMusee } from './store';
import { SECTIONS, dimensions } from './sections';
import { placerCartes } from './placement';
import { texteTexture, useJetable, useTextureOeuvre } from './outils';
import { cartesFactices } from './dev';

const HAUTEUR_YEUX = 1.7;

function useSurvol(actif = true) {
  const [survol, setSurvol] = useState(false);
  const libre = () => useMusee.getState().mode === 'couloir';
  return [survol, {
    onPointerOver: (e) => {
      e.stopPropagation();
      if (!actif || !libre()) return;
      setSurvol(true);
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => { setSurvol(false); document.body.style.cursor = 'default'; },
  }];
}

// Repère de dev : contour filaire du cadre et étiquette « #n · mur · z » (ne capte pas les clics).
function Repere({ texte }) {
  const tex = useJetable(() => texteTexture(texte, { couleur: '#00e5ff', fond: 'rgba(0,0,0,.75)' }), [texte]);
  return (
    <group raycast={() => null}>
      <mesh raycast={() => null}>
        <boxGeometry args={[1.95, 1.55, 0.12]} />
        <meshBasicMaterial color="#00e5ff" wireframe toneMapped={false} />
      </mesh>
      <mesh position={[0, 1, 0.07]} raycast={() => null}>
        <planeGeometry args={[1.6, 0.3]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} depthTest={false} />
      </mesh>
    </group>
  );
}

function Emplacement({ oeuvre, pose, vue, section, repere }) {
  const [survol, survolProps] = useSurvol();
  const texture = useTextureOeuvre(oeuvre);
  const { Cadre } = section;
  return (
    <group
      position={pose.position}
      rotation={pose.rotation}
      {...survolProps}
      onClick={(e) => { e.stopPropagation(); useMusee.getState().ouvrirOeuvre(oeuvre, vue); }}
    >
      <Cadre oeuvre={oeuvre} texture={texture} survol={survol} style={section.style} section={section} />
      {repere && <Repere texte={repere} />}
    </group>
  );
}

// Position, rotation et vue de clic d'un emplacement.
// Sur un mur : calculées depuis le côté et z. Libre : données par la scène, la caméra recule selon la normale du cadre.
function poseEmplacement(emplacement, dims, style) {
  const L = dims.longueur;
  if (emplacement.mur === 'libre') {
    const { position, rotation, recul } = emplacement;
    const normale = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(...rotation));
    const pos = new THREE.Vector3(...position).addScaledVector(normale, recul);
    return { pose: { position, rotation }, vue: { pos: pos.toArray(), look: position } };
  }
  const cote = emplacement.mur === 'gauche' ? -1 : 1;
  const z = L / 2 - dims.margeEntree - emplacement.z * (L - dims.margeEntree - dims.margeFond);
  const x = cote * (dims.largeur / 2 - 0.06);
  const y = style.hauteurCadres;
  return {
    pose: { position: [x, y, z], rotation: [0, cote < 0 ? Math.PI / 2 : -Math.PI / 2, 0] },
    vue: { pos: [x - cote * 2.6, y, z], look: [x, y, z] },
  };
}

export default function Couloir({ section }) {
  const index = SECTIONS.indexOf(section);
  const catalogue = useMusee((s) => s.catalogue);
  const cartesTest = useMusee((s) => s.cartesTest);
  const emplacementsVisibles = useMusee((s) => s.emplacementsVisibles);
  const emplacements = useMemo(() => {
    const cartes = cartesTest
      ? cartesFactices(section, cartesTest)
      : catalogue.filter((c) => c.sectionId === section.id);
    return placerCartes(section.id, cartes);
  }, [section, catalogue, cartesTest]);
  const dims = useMemo(() => dimensions(section.style), [section.style]);
  const L = dims.longueur;

  // Point de vue de départ, posé sans animation à l'arrivée dans la section.
  useLayoutEffect(() => {
    useMusee.getState().setAccueil({ pos: [0, HAUTEUR_YEUX, L / 2 - 0.6], look: [0, HAUTEUR_YEUX - 0.15, -L / 2] });
  }, [L]);

  const suivante = index < SECTIONS.length - 1;
  const [survolPorte, porteProps] = useSurvol(suivante);
  const [survolRetour, retourProps] = useSurvol();

  const { Murs, Sol, Plafond, Eclairage, Decor, Porte, MarqueurRetour, PostEffets } = section;
  const p = { dims, style: section.style, section };

  return (
    <>
      <color attach="background" args={[section.style.couleurFond]} />
      <Murs {...p} />
      <Sol {...p} />
      <Plafond {...p} />
      <Eclairage {...p} />
      {Decor && <Decor {...p} />}

      {emplacements.map((e, i) => (
        <Emplacement key={e.carte.id} oeuvre={e.carte} section={section} {...poseEmplacement(e, dims, section.style)}
          repere={emplacementsVisibles ? `#${i + 1} · ${e.mur}${e.mur === 'libre' ? '' : ` · z ${e.z}`}` : null} />
      ))}

      <group position={[0, 0, -L / 2 + 0.02]} {...porteProps}
        onClick={(e) => { e.stopPropagation(); if (suivante) useMusee.getState().allerSection(1); }}>
        <Porte actif={suivante} survol={survolPorte} {...p} />
      </group>

      {index > 0 && (
        <group position={[0, 0, L / 2 - 4.6]} {...retourProps}
          onClick={(e) => { e.stopPropagation(); useMusee.getState().allerSection(-1); }}>
          <MarqueurRetour survol={survolRetour} {...p} />
        </group>
      )}

      {PostEffets && <PostEffets {...p} />}
    </>
  );
}

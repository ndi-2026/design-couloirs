// Assemble une section : structure, cadres placés selon placement.json (voir placement.js), porte, marqueur de retour.
// Le moteur gère le placement et les clics ; la section ne fait que le rendu de chaque morceau.
import { useLayoutEffect, useMemo, useState } from 'react';
import { useMusee } from './store';
import { SECTIONS, dimensions } from './sections';
import { placerCartes } from './placement';
import { useTextureOeuvre } from './outils';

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

function Emplacement({ oeuvre, cote, z, dims, section }) {
  const [survol, survolProps] = useSurvol();
  const texture = useTextureOeuvre(oeuvre);
  const x = cote * (dims.largeur / 2 - 0.06);         // cote : -1 gauche, +1 droite
  const y = section.style.hauteurCadres;
  const vue = { pos: [x - cote * 2.6, y, z], look: [x, y, z] };
  const { Cadre } = section;
  return (
    <group
      position={[x, y, z]}
      rotation-y={cote < 0 ? Math.PI / 2 : -Math.PI / 2}
      {...survolProps}
      onClick={(e) => { e.stopPropagation(); useMusee.getState().ouvrirOeuvre(oeuvre, vue); }}
    >
      <Cadre oeuvre={oeuvre} texture={texture} survol={survol} style={section.style} section={section} />
    </group>
  );
}

export default function Couloir({ section }) {
  const index = SECTIONS.indexOf(section);
  const catalogue = useMusee((s) => s.catalogue);
  const emplacements = useMemo(
    () => placerCartes(section.id, catalogue.filter((c) => c.sectionId === section.id)),
    [section.id, catalogue],
  );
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

      {emplacements.map(({ carte, mur, z }) => (
        <Emplacement key={carte.id} oeuvre={carte} cote={mur === 'gauche' ? -1 : 1} dims={dims} section={section}
          z={L / 2 - dims.margeEntree - z * (L - dims.margeEntree - dims.margeFond)} />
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

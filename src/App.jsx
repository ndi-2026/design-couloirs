import { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import Couloir from './moteur/Couloir';
import { CameraRig, Resolution } from './moteur/Camera';
import { Bandeau, Vue2D } from './moteur/Interface';
import { SECTIONS } from './moteur/sections';
import { useMusee } from './moteur/store';

function useClavier() {
  useEffect(() => {
    const touche = (e) => {
      const s = useMusee.getState();
      if (e.target.tagName === 'SELECT') return;
      if (e.key === 'Escape') s.fermerOeuvre();
      else if (e.key === 'ArrowUp') s.allerSection(1);
      else if (e.key === 'ArrowDown') s.allerSection(-1);
    };
    addEventListener('keydown', touche);
    return () => removeEventListener('keydown', touche);
  }, []);
}

export default function App() {
  const index = useMusee((s) => s.index);
  const transition = useMusee((s) => s.transition);
  const changerSection = useMusee((s) => s.changerSection);
  const terminer = useMusee((s) => s.terminerTransition);
  const section = SECTIONS[index];
  useClavier();
  useEffect(() => { useMusee.getState().chargerCatalogue(); }, []);

  // La transition jouée est celle de la section dans laquelle on entre.
  const Transition = transition?.vers.Transition;

  return (
    <div className={'app' + (section.style.resolution < 1 ? ' pixelise' : '')}>
      <Canvas camera={{ fov: 60, near: 0.1, far: 200 }}>
        <Resolution facteur={section.style.resolution} />
        <CameraRig />
        <Couloir key={section.id} section={section} />
      </Canvas>
      <Bandeau section={section} />
      <Vue2D />
      {transition && (
        <Transition key={transition.vers.id} {...transition} changerSection={changerSection} terminer={terminer} />
      )}
    </div>
  );
}

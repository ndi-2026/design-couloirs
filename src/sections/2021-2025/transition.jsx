// 2021–2025 : transition d'entrée « le prompt » (~2 s).
// Écran blanc lavande, une barre de chat au centre : le prompt s'écrit tout seul, on « envoie »,
// une barre de génération avance pendant que l'année défile. Puis l'écran se remplit de bruit coloré
// qui se débruite par paliers, comme une image de diffusion, et laisse place au couloir
// (qui commence alors sa génération en direct, voir generation.jsx).
// Contrat du moteur : changerSection() quand l'écran est couvert, puis terminer().
// Avec « réduire les animations » (prefers-reduced-motion), pas de bruit : simple fondu.
import { useEffect, useRef, useState } from 'react';
import './transition.css';

const FOND = [241, 240, 247];                                   // #f1f0f7, fond de la scène
const IRISE = [[123, 92, 255], [61, 139, 255], [255, 154, 107], [255, 255, 255]];

// Durées (ms), enchaînées.
const COUVRE = 200;     // le fond lavande couvre l'écran → changerSection()
const FRAPPE = 650;     // le prompt se tape
const ENVOI = 120;      // le bouton d'envoi s'allume
const GENERE = 600;     // barre de génération + année qui défile
const BRUIT = 450;      // débruitage
const T_FRAPPE = COUVRE;
const T_ENVOI = T_FRAPPE + FRAPPE;
const T_GENERE = T_ENVOI + ENVOI;
const T_BRUIT = T_GENERE + GENERE;
const T_FIN = T_BRUIT + BRUIT;

const doux = (k) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
const borne = (k) => Math.max(0, Math.min(1, k));

// Une étape de débruitage : gros pixels au début, de plus en plus fins et de plus en plus rares.
function dessinerBruit(canvas, k) {
  const taille = Math.max(2, Math.round(56 * (1 - k) ** 2.2));   // côté d'un pixel de bruit (px écran)
  const w = Math.ceil(innerWidth / taille);
  const h = Math.ceil(innerHeight / taille);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const g = canvas.getContext('2d');
  const img = g.createImageData(w, h);
  const d = img.data;
  const densite = 1 - k;                                          // part des pixels encore « bruités »
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    if (Math.random() < densite) {
      const c = IRISE[(Math.random() * IRISE.length) | 0];
      const m = 0.35 + Math.random() * 0.65;                      // mêlé au fond, pour rester doux
      d[o] = FOND[0] + (c[0] - FOND[0]) * m;
      d[o + 1] = FOND[1] + (c[1] - FOND[1]) * m;
      d[o + 2] = FOND[2] + (c[2] - FOND[2]) * m;
      d[o + 3] = 255;
    } else {
      d[o + 3] = 0;
    }
  }
  g.putImageData(img, 0, 0);
}

export function Transition({ de, vers, changerSection, terminer }) {
  const [t, setT] = useState(0);
  const bruit = useRef(null);
  const sansBruit = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches);
  const prompt = `Génère un musée des réussites de l'Humanité, ${vers.debut}–${vers.fin}`;

  useEffect(() => {
    let raf;
    let couvert = false;
    const t0 = performance.now();
    const pas = (maintenant) => {
      const e = maintenant - t0;
      if (!couvert && e >= COUVRE) { couvert = true; changerSection(); }
      if (e >= T_BRUIT && bruit.current && !sansBruit.current) dessinerBruit(bruit.current, borne((e - T_BRUIT) / BRUIT));
      setT(e);
      if (e < T_FIN) raf = requestAnimationFrame(pas);
      else terminer();
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [changerSection, terminer]);

  const lettres = Math.round(prompt.length * borne((t - T_FRAPPE) / FRAPPE));
  const envoye = t >= T_ENVOI;
  const progres = doux(borne((t - T_GENERE) / GENERE));
  const annee = Math.round(de.debut + (vers.debut - de.debut) * progres);
  const enBruit = t >= T_BRUIT;
  const kBruit = borne((t - T_BRUIT) / BRUIT);

  return (
    <div
      className="gen"
      style={{
        opacity: t < COUVRE ? t / COUVRE : 1,
        background: enBruit ? `rgba(241,240,247,${1 - doux(kBruit)})` : '#f1f0f7',
      }}
      aria-live="polite"
    >
      <div className="gen-boite" style={{ opacity: enBruit ? 0 : 1 }}>
        <div className="gen-annee" aria-label={`Année ${annee}`}>{annee}</div>
        <div className={'gen-chat' + (envoye ? ' gen-envoye' : '')}>
          <span className="gen-texte">
            {prompt.slice(0, lettres)}
            {!envoye && <i className="gen-curseur" />}
          </span>
          <span className="gen-envoi" aria-hidden="true">↑</span>
        </div>
        <div className="gen-statut" style={{ opacity: envoye ? 1 : 0 }}>
          <span>{progres < 1 ? `génération… ${Math.round(progres * 100)} %` : 'terminé ✓'}</span>
          <span className="gen-barre"><i style={{ width: `${progres * 100}%` }} /></span>
        </div>
      </div>
      {!sansBruit.current && <canvas ref={bruit} className="gen-bruit" style={{ opacity: enBruit ? 1 : 0 }} />}
    </div>
  );
}

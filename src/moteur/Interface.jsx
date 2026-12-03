// Tout ce qui est en HTML par-dessus la scène : bandeau, vue 2D, sélecteur de section (dev).
import { useEffect, useRef } from 'react';
import { useMusee } from './store';
import { SECTIONS } from './sections';
import { urlImage } from './outils';

const RARETES = { commune: 'Commune', rare: 'Rare', epique: 'Épique', legendaire: 'Légendaire' };

export function Bandeau({ section }) {
  const index = SECTIONS.indexOf(section);
  const mode = useMusee((s) => s.mode);
  const sauterA = useMusee((s) => s.sauterA);
  return (
    <>
      <header className="bandeau">
        <div className="sur-titre">Section {index + 1} / {SECTIONS.length}</div>
        <h1>{section.debut} – {section.fin}</h1>
      </header>

      <label className="selecteur-dev">
        <span>Aller à</span>
        <select value={index} onChange={(e) => sauterA(Number(e.target.value))}>
          {SECTIONS.map((s, i) => <option key={s.id} value={i}>{s.id}</option>)}
        </select>
      </label>

      <p className={'aide' + (mode === 'couloir' ? '' : ' cachee')}>
        Cliquez sur un tableau · Porte au fond ou ↑ : section suivante · Flèche au sol ou ↓ : section précédente
      </p>
    </>
  );
}

export function Vue2D() {
  const mode = useMusee((s) => s.mode);
  const oeuvre = useMusee((s) => s.oeuvre);
  const cartes = useMusee((s) => s.cartes);
  const fermer = useMusee((s) => s.fermerOeuvre);
  const basculerCarte = useMusee((s) => s.basculerCarte);
  const ouverte = mode === 'oeuvre';
  const bouton = useRef(null);

  useEffect(() => { if (ouverte) setTimeout(() => bouton.current?.focus(), 600); }, [ouverte]);

  const debloquee = oeuvre && cartes.includes(oeuvre.id);
  return (
    <div className={'vue2d' + (ouverte ? ' ouverte' : '')} role="dialog" aria-modal="true"
      aria-hidden={!ouverte} aria-label={oeuvre?.titre}>
      {oeuvre && (
        <article>
          <img src={urlImage(oeuvre)} alt={oeuvre.titre} />
          <div className="texte">
            <span className={'rarete ' + oeuvre.rarete}>{RARETES[oeuvre.rarete]}</span>
            <h2>{oeuvre.titre}</h2>
            <p className="annee">{oeuvre.annee}</p>
            <p className={'description' + (debloquee ? '' : ' cryptee')} aria-hidden={!debloquee}>
              {oeuvre.description}
            </p>
            {!debloquee && <p className="verrou">Obtenez la carte de cette invention à la roue pour lire sa description.</p>}
            <div className="boutons">
              <button ref={bouton} className="principal" onClick={fermer}>← Retour au couloir</button>
              <button onClick={() => basculerCarte(oeuvre.id)}>
                {debloquee ? 'Simuler : perdre la carte' : 'Simuler : obtenir la carte'}
              </button>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}

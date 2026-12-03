// Tout ce qui est en HTML par-dessus la scène : bandeau, vue 2D, sélecteur de section (dev).
import { useEffect, useRef } from 'react';
import { useMusee } from './store';
import { SECTIONS } from './sections';
import { urlImage } from './outils';
import { NOMBRE_MAX, NOMBRE_MIN } from './placement';

const RARETES = { commune: 'Commune', rare: 'Rare', epique: 'Épique', legendaire: 'Légendaire' };

function OutilsDev({ index, sauterA }) {
  const cartesTest = useMusee((s) => s.cartesTest);
  const setCartesTest = useMusee((s) => s.setCartesTest);
  const emplacementsVisibles = useMusee((s) => s.emplacementsVisibles);
  const setEmplacementsVisibles = useMusee((s) => s.setEmplacementsVisibles);
  return (
    <div className="outils-dev">
      <label>
        <span>Section</span>
        <select value={index} onChange={(e) => sauterA(Number(e.target.value))}>
          {SECTIONS.map((s, i) => <option key={s.id} value={i}>{s.id}</option>)}
        </select>
      </label>
      <label>
        <span>Cartes</span>
        <select value={cartesTest ?? ''} onChange={(e) => setCartesTest(e.target.value ? Number(e.target.value) : null)}>
          <option value="">Données</option>
          {Array.from({ length: NOMBRE_MAX - NOMBRE_MIN + 1 }, (_, i) => NOMBRE_MIN + i).map((n) => (
            <option key={n} value={n}>Test : {n}</option>
          ))}
        </select>
      </label>
      <label>
        <input type="checkbox" checked={emplacementsVisibles} onChange={(e) => setEmplacementsVisibles(e.target.checked)} />
        <span>Emplacements</span>
      </label>
    </div>
  );
}

export function Bandeau({ section }) {
  const index = SECTIONS.indexOf(section);
  const mode = useMusee((s) => s.mode);
  const sauterA = useMusee((s) => s.sauterA);
  const etatCatalogue = useMusee((s) => s.etatCatalogue);
  const erreurCatalogue = useMusee((s) => s.erreurCatalogue);
  return (
    <>
      {etatCatalogue === 'chargement' && <p className="etat-cartes">Chargement des œuvres…</p>}
      {etatCatalogue === 'erreur' && (
        <p className="etat-cartes erreur" role="alert">Impossible de charger les œuvres : {erreurCatalogue}</p>
      )}
      <header className="bandeau">
        <div className="sur-titre">Section {index + 1} / {SECTIONS.length}</div>
        <h1>{section.debut} – {section.fin}</h1>
      </header>

      <OutilsDev index={index} sauterA={sauterA} />

      <p className={'aide' + (mode === 'couloir' ? '' : ' cachee')}>
        Cliquez sur un tableau · Porte au fond ou ↑ : section suivante · Flèche au sol ou ↓ : section précédente
      </p>
    </>
  );
}

export function Vue2D() {
  const mode = useMusee((s) => s.mode);
  const oeuvre = useMusee((s) => s.oeuvre);
  const cartesObtenues = useMusee((s) => s.cartesObtenues);
  const fermer = useMusee((s) => s.fermerOeuvre);
  const basculerCarte = useMusee((s) => s.basculerCarte);
  const ouverte = mode === 'oeuvre';
  const bouton = useRef(null);

  useEffect(() => { if (ouverte) setTimeout(() => bouton.current?.focus(), 600); }, [ouverte]);

  const debloquee = oeuvre && cartesObtenues.includes(oeuvre.id);
  return (
    <div className={'vue2d' + (ouverte ? ' ouverte' : '')} role="dialog" aria-modal="true"
      aria-hidden={!ouverte} aria-label={oeuvre?.titre}>
      {oeuvre && (
        <article>
          <figure>
            <img key={oeuvre.id} src={urlImage(oeuvre)} alt={oeuvre.titre}
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = urlImage({ ...oeuvre, image: null }); }} />
            {oeuvre.credit && <figcaption>{oeuvre.credit}</figcaption>}
          </figure>
          <div className="texte">
            <span className={'rarete ' + oeuvre.rarete}>{RARETES[oeuvre.rarete]}</span>
            <h2>{oeuvre.titre}</h2>
            <p className="annee">{[oeuvre.annee, oeuvre.inventeur].filter(Boolean).join(' · ')}</p>
            <p className={'description' + (debloquee ? '' : ' cryptee')} aria-hidden={!debloquee}>
              {oeuvre.description}
            </p>
            {!debloquee && <p className="verrou">Obtenez la carte de cette invention à la roue pour lire sa description.</p>}
            {debloquee && oeuvre.article && (
              <p><a className="article" href={oeuvre.article} target="_blank" rel="noreferrer">En savoir plus ↗</a></p>
            )}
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

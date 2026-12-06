import { useEffect, useRef, useState } from 'react'
import HoldButton from '../components/HoldButton.jsx'
import LineBadge from '../components/LineBadge.jsx'
import Sheet, { openSheet } from '../components/Sheet.jsx'
import Stamp from '../components/Stamp.jsx'
import { closeIcon } from '../components/icons.jsx'
import { anecdotes } from '../data/anecdotes.js'
import { histories } from '../data/histories.js'
import { lineById } from '../data/lines.js'
import { stations } from '../data/stations.js'
import { lineTermini } from '../features/display.js'
import { formatDate } from '../lib/date.js'
import { formatNumber } from '../lib/numbers.js'

// « Paris 11e et 12e » → arrondissements ; hors Paris, une ou plusieurs communes.
function placeLabel(place) {
  const base = place.startsWith('Paris ') ? 'Arrondissement' : 'Commune'
  return place.includes(' et ') ? `${base}s` : base
}

// Bulle du tutoriel, au-dessus du bouton de validation.
function TutorialCallout() {
  return (
    <div className="tutorial-callout">
      <p role="status">Maintenez le bouton appuyé pour tamponner la station</p>
      <svg className="tutorial-arrow" viewBox="0 0 120 90" aria-hidden="true">
        <path d="M14 10c10 44 44 66 90 70M92 66l13 14-17 6" />
      </svg>
    </div>
  )
}

// Stations tamponnées sur une ligne.
function lineStats(id, visited) {
  const members = stations.filter(({ lines }) => lines.includes(id))
  const done = members.filter((station) => visited.includes(station.id)).length
  return { done, total: members.length }
}

function LineRow({ id, visited, compact }) {
  const { done, total } = lineStats(id, visited)
  return (
    <div className="station-line-row" style={{ '--line': lineById[id].color }}>
      <p className="station-line-head">
        <LineBadge id={id} size={compact ? 24 : 32} />
        <span className="station-line-termini">{lineTermini(id)}</span>
        <span className="station-line-count">
          {done}
          <span>/{total}</span>
        </span>
      </p>
      <div
        className="station-line-bar"
        role="img"
        aria-label={`Ligne ${id} : ${done} stations tamponnées sur ${total}`}
      >
        <div style={{ width: `${(done / total) * 100}%` }} />
      </div>
    </div>
  )
}

// Avancement des lignes de la station, dans une seule carte. Plusieurs lignes :
// une rangée compacte par ligne (pastille, terminus, x/y, jauge fine).
function LinesCard({ ids, visited }) {
  const compact = ids.length > 1
  return (
    <section className={compact ? 'station-line is-compact' : 'station-line'}>
      {ids.map((id) => (
        <LineRow key={id} id={id} visited={visited} compact={compact} />
      ))}
    </section>
  )
}

// `reveal` : la station vient d'être visitée depuis une liste ; son histoire se
// dévoile en animation à l'ouverture de la fiche.
// `tutorial` : afficher le tutoriel de la première visite.
export default function Station({
  station,
  tab,
  isVisited,
  visitedAt,
  visited,
  tutorial,
  reveal,
  onRevealed,
  onVisit,
  onUndo,
}) {
  // Le tampon ne s'anime qu'à la validation, pas à l'ouverture d'une station déjà visitée.
  const [justStamped, setJustStamped] = useState(false)
  const [revealing, setRevealing] = useState(reveal)
  const [pressing, setPressing] = useState(false)
  const [tutorialClosed, setTutorialClosed] = useState(false)
  const showTutorial = !isVisited && tutorial && !tutorialClosed
  const menu = useRef(null)

  useEffect(() => {
    if (reveal) onRevealed()
  }, [reveal, onRevealed])

  // Remplace l'entrée d'historique : le retour du téléphone ne rouvre pas la fiche.
  const goBack = (event) => {
    event.preventDefault()
    window.location.replace(`#/${tab}`)
  }

  const handleVisit = () => {
    // Le bouton disparaît sans signaler la fin de l'appui : on la note ici,
    // sinon « Restez appuyé… » resterait affiché si la visite est refusée.
    setPressing(false)
    setJustStamped(true)
    setRevealing(true)
    onVisit()
  }

  return (
    <>
      <div className="station-body">
        <div className="station-nav">
          <a className="icon-button" href={`#/${tab}`} onClick={goBack} aria-label="Retour">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 5-7 7 7 7" />
            </svg>
          </a>
          {isVisited && (
            <button
              type="button"
              className="icon-button station-more"
              aria-label="Plus d’options"
              aria-haspopup="dialog"
              onClick={() => openSheet(menu)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="5.5" cy="12" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="18.5" cy="12" r="2" />
              </svg>
            </button>
          )}
        </div>

        <div className={isVisited ? 'station-heading is-stamped' : 'station-heading'}>
          <p className="station-number">
            {formatNumber(station.id)} / {stations.length}
          </p>
          <h1>{station.name}</h1>
          <div className="stamp-slot" role="status">
            {isVisited ? (
              <Stamp date={visitedAt} animated={justStamped} />
            ) : (
              <span className="stamp-placeholder" aria-hidden="true">
                À tamponner
              </span>
            )}
          </div>
        </div>

        <LinesCard ids={station.lines} visited={visited} />

        <div className="station-facts">
          <section className="station-card-box">
            <h2>{placeLabel(station.place)}</h2>
            <p>{station.place}</p>
          </section>
          <section className="station-card-box">
            <h2>Ouverture</h2>
            {station.opened ? <p>{formatDate(station.opened)}</p> : <p className="upcoming">À venir</p>}
          </section>
        </div>

        {isVisited ? (
          <div className={revealing ? 'discoveries is-revealing' : 'discoveries'}>
            <section className="station-card-box station-story">
              <h2>Histoire</h2>
              <p>{histories[station.id]}</p>
            </section>
            {anecdotes[station.id] && (
              <section className="station-card-box station-story">
                <h2>Anecdote</h2>
                <p>{anecdotes[station.id]}</p>
              </section>
            )}
          </div>
        ) : (
          <section className="station-card-box station-story is-locked">
            <h2>Histoire</h2>
            <p>
              <span className="locked-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              </span>
              Tamponnez la station pour débloquer son histoire.
            </p>
          </section>
        )}
        {/* Dans le flux : flottant sur grand écran, sous le contenu sur petit écran. */}
        {!isVisited && (
          <HoldButton
            label="J’y suis passé !"
            hint={pressing ? 'Restez appuyé…' : 'Maintenez pour tamponner'}
            onComplete={handleVisit}
            onPressChange={setPressing}
          >
            {showTutorial && <TutorialCallout />}
          </HoldButton>
        )}
      </div>

      {/* Toujours présent : un panneau retiré pendant sa fermeture bloquait le défilement. */}
      <Sheet ref={menu} label={station.name} variant="menu">
        <button
          type="button"
          className="sheet-action is-danger"
          onClick={() => {
            menu.current.close()
            // On reste sur la fiche, qui repasse à « À tamponner ».
            setJustStamped(false)
            setRevealing(false)
            onUndo()
          }}
        >
          Annuler la visite
        </button>
        <button type="button" className="sheet-dismiss" onClick={() => menu.current.close()}>
          Fermer
        </button>
      </Sheet>

      {showTutorial && (
        <div className="tutorial" onClick={() => setTutorialClosed(true)}>
          <button
            type="button"
            className="tutorial-close"
            aria-label="Fermer le tutoriel"
            onClick={() => setTutorialClosed(true)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {closeIcon}
            </svg>
          </button>
        </div>
      )}
    </>
  )
}

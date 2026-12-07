import { useEffect, useRef, useState } from 'react'
import HoldButton from '../components/HoldButton.jsx'
import LineBadge from '../components/LineBadge.jsx'
import Sheet, { openSheet } from '../components/Sheet.jsx'
import Stamp, { GoldStamp } from '../components/Stamp.jsx'
import { anecdotes } from '../data/anecdotes.js'
import { histories } from '../data/histories.js'
import { lineById } from '../data/lines.js'
import { stations } from '../data/stations.js'
import { dailyStationId, isGolden } from '../features/daily.js'
import { lineTermini, parisDay } from '../features/display.js'
import { playStamp } from '../features/sound.js'
import { transition } from '../lib/motion.js'
import { formatDate } from '../lib/date.js'
import { formatNumber } from '../lib/numbers.js'

// « Paris 11e et 12e » → arrondissements ; hors Paris, une ou plusieurs communes.
function placeLabel(place) {
  const base = place.startsWith('Paris ') ? 'Arrondissement' : 'Commune'
  return place.includes(' et ') ? `${base}s` : base
}

// Stations tamponnées sur une ligne.
function lineStats(id, visited) {
  const members = stations.filter(({ lines }) => lines.includes(id))
  const done = members.filter((station) => visited.includes(station.id)).length
  return { done, total: members.length }
}

function LineRow({ id, visited, compact, fresh }) {
  const { done, total } = lineStats(id, visited)
  return (
    <div className="station-line-row" style={{ '--line': lineById[id].color }}>
      <p className="station-line-head">
        <LineBadge id={id} size={compact ? 24 : 32} />
        <span className="station-line-termini">{lineTermini(id)}</span>
        <span className="station-line-count">
          {/* Juste tamponnée : le nouveau nombre monte à sa place. */}
          <span className={fresh ? 'count-roll is-fresh' : 'count-roll'}>
            <span key={done}>{done}</span>
          </span>
          <span className="station-line-total">/{total}</span>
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
// `fresh` : la station vient d'être tamponnée (« +1 », compteur qui monte).
function LinesCard({ ids, visited, fresh, golden }) {
  const compact = ids.length > 1
  return (
    <section className={compact ? 'station-line is-compact' : 'station-line'}>
      {fresh && (
        <span className={golden ? 'plus-one is-golden' : 'plus-one'} aria-hidden="true">
          +1
        </span>
      )}
      {ids.map((id) => (
        <LineRow key={id} id={id} visited={visited} compact={compact} fresh={fresh} />
      ))}
    </section>
  )
}

// `reveal` : la station vient d'être visitée depuis une liste ; son histoire se
// dévoile en animation à l'ouverture de la fiche.
export default function Station({
  station,
  tab,
  isVisited,
  visitedAt,
  visited,
  reveal,
  onRevealed,
  onVisit,
  onUndo,
}) {
  // Le tampon ne s'anime qu'à la validation, pas à l'ouverture d'une station déjà visitée.
  const [justStamped, setJustStamped] = useState(false)
  const [revealing, setRevealing] = useState(reveal)
  const [pressing, setPressing] = useState(false)
  const menu = useRef(null)

  useEffect(() => {
    if (reveal) onRevealed()
  }, [reveal, onRevealed])

  // Remplace l'entrée d'historique : le retour du téléphone ne rouvre pas la fiche.
  const goBack = (event) => {
    event.preventDefault()
    window.location.replace(`#/${tab}`)
  }

  const golden = isVisited && isGolden(station.id, visitedAt)

  const handleVisit = () => {
    // Le bouton disparaît sans signaler la fin de l'appui : on la note ici,
    // sinon « Restez appuyé… » resterait affiché si la visite est refusée.
    setPressing(false)
    // Le son tombe à l'impact du tampon (55 % de son animation de 0,5 s).
    playStamp({ delay: 0.25, golden: station.id === dailyStationId(parisDay()) })
    setJustStamped(true)
    setRevealing(true)
    onVisit()
  }

  return (
    <>
      <div className={justStamped ? 'station-body is-stamping' : 'station-body'}>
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
            {golden ? (
              <GoldStamp date={visitedAt} animated={justStamped} />
            ) : isVisited ? (
              <Stamp date={visitedAt} animated={justStamped} />
            ) : (
              <span className="stamp-placeholder" aria-hidden="true">
                À tamponner
              </span>
            )}
          </div>
        </div>

        <LinesCard
          ids={station.lines}
          visited={visited}
          fresh={justStamped && isVisited}
          golden={golden}
        />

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
          />
        )}
      </div>

      {/* Toujours présent : un panneau retiré pendant sa fermeture bloquait le défilement. */}
      <Sheet ref={menu} label={station.name} variant="menu">
        <button
          type="button"
          className="sheet-action is-danger"
          onClick={() => {
            menu.current.close()
            // On reste sur la fiche, qui repasse à « À tamponner » en fondu : le
            // tampon s'efface, le reste de la fiche change sans à-coup.
            transition('undo', () => {
              setJustStamped(false)
              setRevealing(false)
              onUndo()
            })
          }}
        >
          Annuler la visite
        </button>
        <button type="button" className="sheet-dismiss" onClick={() => menu.current.close()}>
          Fermer
        </button>
      </Sheet>
    </>
  )
}

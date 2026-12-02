import { useEffect, useState } from 'react'
import HoldButton from '../components/HoldButton.jsx'
import LineBadge from '../components/LineBadge.jsx'
import Menu from '../components/Menu.jsx'
import Stamp from '../components/Stamp.jsx'
import { VisitIcon } from '../components/StationList.jsx'
import {
  bookIcon,
  bulbIcon,
  calendarIcon,
  closeIcon,
  lockIcon,
  pinIcon,
  routeIcon,
} from '../components/icons.jsx'
import { anecdotes } from '../data/anecdotes.js'
import { histories } from '../data/histories.js'
import { stations } from '../data/stations.js'
import { formatDate } from '../lib/date.js'
import { formatNumber } from '../lib/numbers.js'

// `box` : bords gauche et droit du dessin, trait compris. L'icône est recadrée
// dessus pour que l'écart avec le texte soit le même quelle que soit sa forme.
function Label({ icon, box: [left, right], children }) {
  return (
    <h2 className="label">
      <svg
        viewBox={`${left} 0 ${right - left} 24`}
        style={{ width: `${((right - left) / 24) * 16}px` }}
        aria-hidden="true"
      >
        {icon}
      </svg>
      {children}
    </h2>
  )
}

// « Paris 11e et 12e » → arrondissements ; hors Paris, une ou plusieurs communes.
function placeLabel(place) {
  const base = place.startsWith('Paris ') ? 'Arrondissement' : 'Commune'
  return place.includes(' et ') ? `${base}s` : base
}

// Bulle du tutoriel, au-dessus du bouton de validation.
function TutorialCallout({ pressing }) {
  return (
    <div className="tutorial-callout">
      <p role="status">
        {pressing ? 'Restez appuyé…' : 'Maintenez le bouton appuyé pour visiter la station'}
      </p>
      <svg className="tutorial-arrow" viewBox="0 0 120 90" aria-hidden="true">
        <path d="M14 10c10 44 44 66 90 70M92 66l13 14-17 6" />
      </svg>
    </div>
  )
}

// `reveal` : la station vient d'être visitée depuis une liste ; son histoire se
// dévoile en animation à l'ouverture de la fiche.
// `tutorial` : afficher le tutoriel de la première visite.
export default function Station({
  station,
  tab,
  isVisited,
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

  useEffect(() => {
    if (reveal) onRevealed()
  }, [reveal, onRevealed])

  // Remplace l'entrée d'historique : le retour du téléphone ne rouvre pas la fiche.
  const goBack = (event) => {
    event.preventDefault()
    window.location.replace(`#/${tab}`)
  }

  const handleVisit = () => {
    setJustStamped(true)
    setRevealing(true)
    onVisit()
  }

  return (
    <>
      <div className="station-body">
        <div className="station-nav">
          <a className="back" href={`#/${tab}`} onClick={goBack} aria-label="Retour">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 5-7 7 7 7" />
            </svg>
          </a>
          {isVisited && (
            <Menu
              label="Plus d’options"
              icon={<path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" />}
              items={[
                {
                  id: 'undo',
                  label: 'Annuler la visite',
                  icon: closeIcon,
                  danger: true,
                  // Retour à l'onglet Collection, sans garder la fiche dans l'historique.
                  onSelect: () => {
                    onUndo()
                    window.location.replace('#/collection')
                  },
                },
              ]}
            />
          )}
        </div>
        <div className="station-heading">
          <div>
            <h1>{station.name}</h1>
            <p className="station-number">
              {formatNumber(station.id)} <span>/ {stations.length}</span>
            </p>
          </div>
          <div className="stamp-slot" role="status">
            {isVisited ? (
              <Stamp animated={justStamped} />
            ) : (
              <span className="never-visited">
                <VisitIcon isVisited={false} />
                Jamais visitée
              </span>
            )}
          </div>
        </div>

        <section className="card station-facts">
          <div>
            <Label icon={pinIcon} box={[4.25, 19.75]}>{placeLabel(station.place)}</Label>
            <p>{station.place}</p>
          </div>
          <div>
            <Label icon={calendarIcon} box={[3.25, 20.75]}>Date d’ouverture</Label>
            {station.opened ? (
              <p>{formatDate(station.opened)}</p>
            ) : (
              <p className="upcoming">À venir : date en cours de vérification.</p>
            )}
          </div>
        </section>

        <section className="card">
          <Label icon={routeIcon} box={[1.75, 20.25]}>
            {station.lines.length > 1 ? 'Lignes' : 'Ligne'}
          </Label>
          <div className="line-badges">
            {station.lines.map((id) => (
              <LineBadge key={id} id={id} />
            ))}
          </div>
        </section>

        {isVisited ? (
          <div className={revealing ? 'discoveries is-revealing' : 'discoveries'}>
            <section className="card">
              <Label icon={bookIcon} box={[3.25, 20.75]}>
                Histoire
              </Label>
              <p>{histories[station.id]}</p>
            </section>

            {anecdotes[station.id] && (
              <section className="card">
                <Label icon={bulbIcon} box={[5.25, 18.75]}>
                  Anecdote
                </Label>
                <p>{anecdotes[station.id]}</p>
              </section>
            )}
          </div>
        ) : (
          <section className="card locked">
            <div className="locked-lines" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="locked-content">
              <span className="locked-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {lockIcon}
                </svg>
              </span>
              <p>Visite cette station pour en apprendre plus.</p>
            </div>
          </section>
        )}
        {/* Dans le flux : flottant sur grand écran, sous le contenu sur petit écran. */}
        {!isVisited && (
          <HoldButton label="Station visitée" onComplete={handleVisit} onPressChange={setPressing}>
            {showTutorial && <TutorialCallout pressing={pressing} />}
          </HoldButton>
        )}
      </div>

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

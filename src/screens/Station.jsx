import { useState } from 'react'
import LineBadge from '../components/LineBadge.jsx'
import Menu from '../components/Menu.jsx'
import Stamp from '../components/Stamp.jsx'
import { bookIcon, bulbIcon, calendarIcon, closeIcon, pinIcon, routeIcon } from '../components/icons.jsx'
import { anecdotes } from '../data/anecdotes.js'
import { histories } from '../data/histories.js'
import { formatDate } from '../lib/date.js'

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

export default function Station({ station, tab, isVisited, onToggle }) {
  // Le tampon ne s'anime qu'à l'appui, pas à l'ouverture d'une station déjà visitée.
  const [justStamped, setJustStamped] = useState(false)

  // Remplace l'entrée d'historique : le retour du téléphone ne rouvre pas la fiche.
  const goBack = (event) => {
    event.preventDefault()
    window.location.replace(`#/${tab}`)
  }

  const handleToggle = () => {
    setJustStamped(!isVisited)
    onToggle()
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
                  // Retour à l'onglet Visitées, sans garder la fiche dans l'historique.
                  onSelect: () => {
                    onToggle()
                    window.location.replace('#/collection')
                  },
                },
              ]}
            />
          )}
        </div>
        <div className="station-heading">
          <h1>{station.name}</h1>
          <div className="stamp-slot" role="status">
            {isVisited && <Stamp animated={justStamped} />}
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

        <section className="card">
          <Label icon={bookIcon} box={[3.25, 20.75]}>Histoire</Label>
          {histories[station.id] ? (
            <p>{histories[station.id]}</p>
          ) : (
            <p className="upcoming">
              Histoire à venir ! Le texte de cette station arrivera dans une prochaine mise à
              jour.
            </p>
          )}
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

      {!isVisited && (
        <div className="station-action">
          <button type="button" className="primary" onClick={handleToggle}>
            Station visitée
          </button>
        </div>
      )}
    </>
  )
}

import { useState } from 'react'
import LineBadge from '../components/LineBadge.jsx'
import Menu from '../components/Menu.jsx'
import Stamp from '../components/Stamp.jsx'
import { bookIcon, calendarIcon, closeIcon, pinIcon, routeIcon } from '../components/icons.jsx'
import { histories } from '../data/histories.js'
import { formatDate } from '../lib/date.js'

function Label({ icon, children }) {
  return (
    <h2 className="label">
      <svg viewBox="0 0 24 24" aria-hidden="true">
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
                  onSelect: handleToggle,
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
            <Label icon={pinIcon}>{placeLabel(station.place)}</Label>
            <p>{station.place}</p>
          </div>
          <div>
            <Label icon={calendarIcon}>Date d’ouverture</Label>
            {station.opened ? (
              <p>{formatDate(station.opened)}</p>
            ) : (
              <p className="missing">Manquante : date pas encore vérifiée.</p>
            )}
          </div>
        </section>

        <section className="card">
          <Label icon={routeIcon}>{station.lines.length > 1 ? 'Lignes' : 'Ligne'}</Label>
          <div className="line-badges">
            {station.lines.map((id) => (
              <LineBadge key={id} id={id} />
            ))}
          </div>
        </section>

        <section className="card">
          <Label icon={bookIcon}>Histoire</Label>
          {histories[station.id] ? (
            <p>{histories[station.id]}</p>
          ) : (
            <p className="missing">
              Texte manquant : l’histoire de cette station n’a pas encore été rédigée.
            </p>
          )}
        </section>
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

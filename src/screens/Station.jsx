import LineBadge from '../components/LineBadge.jsx'

export default function Station({ station, tab, isVisited, onToggle }) {
  // Remplace l'entrée d'historique : le retour du téléphone ne rouvre pas la fiche.
  const goBack = (event) => {
    event.preventDefault()
    window.location.replace(`#/${tab}`)
  }

  return (
    <>
      <a className="back" href={`#/${tab}`} onClick={goBack}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m15 5-7 7 7 7" />
        </svg>
        Retour
      </a>
      <h1>{station.name}</h1>
      <ul className="station-lines">
        {station.lines.map((id) => (
          <li key={id} aria-label={`Ligne ${id}`}>
            <LineBadge id={id} />
          </li>
        ))}
      </ul>
      {isVisited ? (
        <div className="visited">
          <p role="status">Station visitée</p>
          <button type="button" className="text-button" onClick={onToggle}>
            Annuler
          </button>
        </div>
      ) : (
        <button type="button" className="primary" onClick={onToggle}>
          J’y suis passé !
        </button>
      )}
    </>
  )
}

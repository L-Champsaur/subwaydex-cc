import LineBadge from './LineBadge.jsx'

function VisitMark({ isVisited }) {
  return (
    <svg
      className={isVisited ? 'visit-mark is-visited' : 'visit-mark'}
      viewBox="0 0 24 24"
      role="img"
      aria-label={isVisited ? 'Visitée' : 'Non visitée'}
    >
      {isVisited ? (
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      ) : (
        <circle cx="12" cy="12" r="8" strokeDasharray="2.2 2.827" />
      )}
    </svg>
  )
}

// Sans `visited`, les cards n'affichent pas l'indicateur de visite.
export default function StationList({ stations, tab, visited }) {
  return (
    <ul className="station-list">
      {stations.map((station) => (
        <li key={station.id}>
          <a className="card station-card" href={`#/${tab}/${station.id}`}>
            <span>
              <span className="station-name">{station.name}</span>
              <span className="line-badges">
                {station.lines.map((id) => (
                  <LineBadge key={id} id={id} neutral />
                ))}
              </span>
            </span>
            {visited && <VisitMark isVisited={visited.includes(station.id)} />}
          </a>
        </li>
      ))}
    </ul>
  )
}

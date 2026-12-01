import LineBadge from './LineBadge.jsx'
import { scallop } from '../lib/scallop.js'

// Même forme que le tampon de la fiche, à la taille du cercle en pointillé.
const outline = scallop({ center: 12, radius: 8.1, depth: 0.6, waves: 14 })

function VisitMark({ isVisited }) {
  return (
    <svg
      className={isVisited ? 'visit-mark is-visited' : 'visit-mark'}
      viewBox="0 0 24 24"
      role="img"
      aria-label={isVisited ? 'Visitée' : 'Non visitée'}
    >
      {isVisited ? (
        <>
          <polygon points={outline} />
          <path d="m8.8 12.3 2.2 2.2 4.2-4.6" />
        </>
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
          <a
            className={
              visited?.includes(station.id)
                ? 'card station-card is-visited'
                : 'card station-card'
            }
            href={`#/${tab}/${station.id}`}
          >
            <span>
              <span className="station-name">{station.name}</span>
              <span className="line-badges">
                {station.lines.map((id) => (
                  <LineBadge key={id} id={id} soft />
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

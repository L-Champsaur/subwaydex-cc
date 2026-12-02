import { formatNumber } from '../lib/numbers.js'
import LineBadge from './LineBadge.jsx'

// Vue « classeur » : une case par station, dans l'ordre des numéros de collection.
// Les stations visitées sont des cartes ; les autres, des emplacements vides.
export default function Album({ stations, visited, tab }) {
  return (
    <ol className="album">
      {stations.map((station) =>
        visited.includes(station.id) ? (
          <li key={station.id}>
            <a className="album-card" href={`#/${tab}/${station.id}`}>
              <span className="album-number">{formatNumber(station.id)}</span>
              <span className="album-name">{station.name}</span>
              <span className="line-badges">
                {station.lines.map((id) => (
                  <LineBadge key={id} id={id} />
                ))}
              </span>
            </a>
          </li>
        ) : (
          <li key={station.id} className="album-slot" aria-label="Emplacement vide">
            <span className="album-number">{formatNumber(station.id)}</span>
          </li>
        ),
      )}
    </ol>
  )
}

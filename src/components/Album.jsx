import { formatNumber } from '../lib/numbers.js'
import LineBadge from './LineBadge.jsx'

// Vue « classeur » : une case par station, dans l'ordre reçu.
// Les stations visitées sont des cartes ; les autres, des emplacements vides.
// `leavingId` : carte dont la visite vient d'être annulée ; elle s'efface en
// fondu par-dessus l'emplacement vide qui la remplace, sans changer de taille.
export default function Album({ stations, visited, tab, leavingId, onLeft }) {
  return (
    <ol className="album">
      {stations.map((station) =>
        station.id === leavingId ? (
          <li key={station.id} className="is-leaving">
            <a className="album-slot" href={`#/${tab}/${station.id}`} aria-label={`${formatNumber(station.id)}, pas encore tamponnée`}>
              <span className="album-number">{formatNumber(station.id)}</span>
            </a>
            <span
              className="album-card"
              aria-hidden="true"
              onAnimationEnd={(event) => {
                if (event.animationName === 'album-leave') onLeft()
              }}
            >
              <span className="album-number">{formatNumber(station.id)}</span>
              <span className="album-name">{station.name}</span>
              <span className="line-badges">
                {station.lines.map((id) => (
                  <LineBadge key={id} id={id} size={16} />
                ))}
              </span>
            </span>
          </li>
        ) : visited.includes(station.id) ? (
          <li key={station.id}>
            <a className="album-card" href={`#/${tab}/${station.id}`}>
              <span className="album-number">{formatNumber(station.id)}</span>
              <span className="album-name">{station.name}</span>
              <span className="line-badges">
                {station.lines.map((id) => (
                  <LineBadge key={id} id={id} size={16} />
                ))}
              </span>
            </a>
          </li>
        ) : (
          <li key={station.id}>
            <a className="album-slot" href={`#/${tab}/${station.id}`} aria-label={`${formatNumber(station.id)}, pas encore tamponnée`}>
              <span className="album-number">{formatNumber(station.id)}</span>
            </a>
          </li>
        ),
      )}
    </ol>
  )
}

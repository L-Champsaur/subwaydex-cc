import { useState } from 'react'
import LineBadge from '../components/LineBadge.jsx'
import StationList from '../components/StationList.jsx'
import { lines } from '../data/lines.js'
import { stations } from '../data/stations.js'
import { filterStations } from '../lib/search.js'

export default function Explorer() {
  const [query, setQuery] = useState('')
  const [line, setLine] = useState(null)
  const results = filterStations(stations, { query, line })

  return (
    <>
      <input
        className="search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Rechercher une station"
        aria-label="Rechercher une station"
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
        enterKeyHint="search"
      />

      <div
        className={line === null ? 'line-filter' : 'line-filter has-selection'}
        role="group"
        aria-label="Filtrer par ligne"
      >
        {lines.map(({ id }) => (
          <button
            key={id}
            type="button"
            aria-label={`Ligne ${id}`}
            aria-pressed={id === line}
            onClick={() => setLine(id === line ? null : id)}
          >
            <LineBadge id={id} />
          </button>
        ))}
      </div>

      {line !== null && (
        <p className="filter-status">
          Ligne {line}
          <button type="button" className="text-button" onClick={() => setLine(null)}>
            Toutes les lignes
          </button>
        </p>
      )}

      {results.length > 0 ? (
        <StationList stations={results} tab="explorer" />
      ) : (
        <p className="empty">Aucune station ne correspond.</p>
      )}
    </>
  )
}

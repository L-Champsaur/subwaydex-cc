import { useState } from 'react'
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
      <h1>Explorer</h1>

      <label className="search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm4.8 11.3L20 20" />
        </svg>
        <input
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
      </label>

      <div
        className={line === null ? 'line-filter' : 'line-filter has-selection'}
        role="group"
        aria-label="Filtrer par ligne"
      >
        {lines.map(({ id, color, text }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === line}
            onClick={() => setLine(id === line ? null : id)}
          >
            <span className="pill" style={{ background: color, color: text }}>
              Ligne {id}
            </span>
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

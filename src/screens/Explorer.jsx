import { useState } from 'react'
import LineFilter from '../components/LineFilter.jsx'
import Menu from '../components/Menu.jsx'
import StationList from '../components/StationList.jsx'
import { stations } from '../data/stations.js'
import { groupStations, sorts } from '../lib/group.js'
import { filterStations } from '../lib/search.js'

export default function Explorer({ visited }) {
  const [query, setQuery] = useState('')
  const [line, setLine] = useState(null)
  const [sort, setSort] = useState('alpha')
  const groups = groupStations(filterStations(stations, { query, line }), { sort, line })

  return (
    <>
      <div className="screen-header">
        <h1>Explorer</h1>
        <Menu
          label="Trier les stations"
          icon={<path d="M4 7h9M4 12h7M4 17h5M17 6v12m0 0 3-3m-3 3-3-3" />}
          items={sorts.map(({ id, label }) => ({
            id,
            label,
            selected: id === sort,
            onSelect: () => setSort(id),
          }))}
        />
      </div>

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

      <LineFilter line={line} onChange={setLine} />

      {groups.length > 0 ? (
        groups.map((group) => (
          <section key={`${sort}-${group.id}`} className="station-group">
            <h2>{group.title}</h2>
            <StationList stations={group.stations} tab="explorer" visited={visited} />
          </section>
        ))
      ) : (
        <p className="empty">Aucune station ne correspond.</p>
      )}
    </>
  )
}

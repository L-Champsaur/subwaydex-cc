import { useState } from 'react'
import { groupStations, sorts } from '../lib/group.js'
import { filterStations } from '../lib/search.js'
import { alphaIcon, metroIcon } from './icons.jsx'
import LineFilter from './LineFilter.jsx'
import Menu from './Menu.jsx'
import StationList from './StationList.jsx'

const sortIcons = { alpha: alphaIcon, line: metroIcon }

// Titre, tri, recherche, filtre et liste groupée : commun aux deux onglets.
// `empty` remplace la navigation s'il n'y a aucune station à parcourir.
export default function StationBrowser({ title, tab, stations, visited, empty = null }) {
  const [query, setQuery] = useState('')
  const [line, setLine] = useState(null)
  const [sort, setSort] = useState('alpha')
  const isEmpty = stations.length === 0
  const groups = groupStations(filterStations(stations, { query, line }), { sort, line })

  return (
    <>
      <div className="screen-header">
        <h1>{title}</h1>
        {!isEmpty && (
          <Menu
            label="Trier les stations"
            icon={<path d="M4 7h9M4 12h7M4 17h5M17 6v12m0 0 3-3m-3 3-3-3" />}
            items={sorts.map(({ id, label }) => ({
              id,
              label,
              icon: sortIcons[id],
              selected: id === sort,
              onSelect: () => setSort(id),
            }))}
          />
        )}
      </div>

      {isEmpty ? (
        <p className="empty">{empty}</p>
      ) : (
        <>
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
                <StationList stations={group.stations} tab={tab} visited={visited} />
              </section>
            ))
          ) : (
            <p className="empty">Aucune station ne correspond.</p>
          )}
        </>
      )}
    </>
  )
}

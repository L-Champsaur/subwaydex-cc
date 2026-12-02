import { useRef, useState } from 'react'
import Illustration from './Illustration.jsx'
import { groupStations, sorts } from '../lib/group.js'
import { filterStations } from '../lib/search.js'
import { alphaIcon, closeIcon, metroIcon } from './icons.jsx'
import LineFilter from './LineFilter.jsx'
import Menu from './Menu.jsx'
import StationList from './StationList.jsx'

const sortIcons = { alpha: alphaIcon, line: metroIcon }

// Titre, tri, recherche, filtre et liste groupée : commun aux deux onglets.
function EmptyState({ kind, title, children }) {
  return (
    <div className="empty-state">
      <Illustration kind={kind} />
      <p className="empty-title">{title}</p>
      {children && <p className="empty-hint">{children}</p>}
    </div>
  )
}

// `empty` remplace la navigation s'il n'y a aucune station à parcourir :
// { title, hint }. Les autres props sont transmises à la liste.
export default function StationBrowser({
  title,
  tab,
  stations,
  visited,
  empty = null,
  showMark = false,
  onToggle,
  leavingId = null,
  onLeft,
}) {
  const [query, setQuery] = useState('')
  const searchInput = useRef(null)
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
        <EmptyState kind="no-visit" title={empty.title}>
          {empty.hint}
        </EmptyState>
      ) : (
        <>
          <label className="search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm4.8 11.3L20 20" />
            </svg>
            <input
              ref={searchInput}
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
            {query && (
              <button
                type="button"
                className="search-clear"
                aria-label="Effacer la recherche"
                onClick={() => {
                  setQuery('')
                  searchInput.current.focus()
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {closeIcon}
                </svg>
              </button>
            )}
          </label>

          <LineFilter line={line} onChange={setLine} />

          {groups.length > 0 ? (
            groups.map((group) => (
              <section key={`${sort}-${group.id}`} className="station-group">
                <h2>{group.title}</h2>
                <StationList
                  stations={group.stations}
                  tab={tab}
                  visited={visited}
                  showMark={showMark}
                  onToggle={onToggle}
                  leavingId={leavingId}
                  onLeft={onLeft}
                />
              </section>
            ))
          ) : (
            <EmptyState kind="not-found" title="Aucune station ne correspond">
              Essayez une autre recherche.
            </EmptyState>
          )}
        </>
      )}
    </>
  )
}

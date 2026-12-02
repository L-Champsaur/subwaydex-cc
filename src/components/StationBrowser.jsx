import { useEffect, useRef, useState } from 'react'
import Album from './Album.jsx'
import Illustration from './Illustration.jsx'
import { groupStations, sorts } from '../lib/group.js'
import { filterStations } from '../lib/search.js'
import { stations as allStations } from '../data/stations.js'
import { alphaIcon, closeIcon, gridIcon, metroIcon, numberIcon, rowsIcon } from './icons.jsx'
import LineFilter from './LineFilter.jsx'
import Menu from './Menu.jsx'
import StationList from './StationList.jsx'

const sortIcons = { alpha: alphaIcon, line: metroIcon, number: numberIcon }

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
// { title, hint }. `subtitle` s'affiche sous le titre. `album` propose la vue
// classeur (toutes les stations, emplacements vides compris). `active` : faux
// quand l'utilisateur est sur un autre onglet ; la recherche est alors effacée.
// Les autres props sont transmises à la liste.
export default function StationBrowser({
  title,
  tab,
  stations,
  visited,
  empty = null,
  subtitle = null,
  album = false,
  active = true,
  showMark = false,
  onToggle,
  leavingId = null,
  onLeft,
}) {
  const [query, setQuery] = useState('')
  const searchInput = useRef(null)
  const [line, setLine] = useState(null)
  const [view, setView] = useState(album ? 'album' : 'list')
  const isAlbum = album && view === 'album'
  // Un tri par vue : le classeur suit par défaut l'ordre des numéros.
  const [sortByView, setSortByView] = useState({ list: 'alpha', album: 'number' })
  const sort = sortByView[view]
  const setSort = (id) => setSortByView((current) => ({ ...current, [view]: id }))

  useEffect(() => {
    if (!active) setQuery('')
  }, [active])
  const isEmpty = stations.length === 0
  // Le classeur montre toutes les stations, emplacements vides compris.
  const groups = groupStations(filterStations(isAlbum ? allStations : stations, { query, line }), {
    sort,
    line,
  })
  const hasResults = groups.length > 0

  return (
    <>
      <div className="screen-header">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="screen-subtitle">{subtitle}</p>}
        </div>
        {!isEmpty && album && (
          <button
            type="button"
            className="view-toggle"
            aria-label={isAlbum ? 'Afficher en liste' : 'Afficher en classeur'}
            onClick={() => setView(isAlbum ? 'list' : 'album')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {isAlbum ? rowsIcon : gridIcon}
            </svg>
          </button>
        )}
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

          {hasResults ? (
            groups.map((group) => (
              <section key={`${view}-${sort}-${group.id}`} className="station-group">
                {group.caption ? (
                  <h2>
                    <span className="station-group-title">{group.title}</span>
                    <span className="station-group-dot" aria-hidden="true">·</span>
                    {group.caption}
                  </h2>
                ) : (
                  <h2>{group.title}</h2>
                )}
                {isAlbum ? (
                  <Album
                    stations={group.stations}
                    visited={visited}
                    tab={tab}
                    leavingId={leavingId}
                    onLeft={onLeft}
                  />
                ) : (
                  <StationList
                    stations={group.stations}
                    tab={tab}
                    visited={visited}
                    showMark={showMark}
                    onToggle={onToggle}
                    leavingId={leavingId}
                    onLeft={onLeft}
                  />
                )}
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

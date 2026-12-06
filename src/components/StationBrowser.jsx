import { useEffect, useRef, useState } from 'react'
import Album from './Album.jsx'
import Illustration from './Illustration.jsx'
import { groupStations, sorts } from '../lib/group.js'
import { filterStations } from '../lib/search.js'
import { stations as allStations } from '../data/stations.js'
import { alphaIcon, closeIcon, gridIcon, metroIcon, numberIcon, rowsIcon } from './icons.jsx'
import { lineTermini } from '../features/display.js'
import LineBadge from './LineBadge.jsx'
import LineFilter from './LineFilter.jsx'
import Menu from './Menu.jsx'
import StationList from './StationList.jsx'

const sortIcons = { alpha: alphaIcon, line: metroIcon, number: numberIcon }

const sortIcon = <path d="M4 6h12M4 12h9M4 18h6M18 8v12m0 0-3-3m3 3 3-3" />

// Stations tamponnées sur un groupe, en chiffres : '18/25'.
function Count({ done, total }) {
  return (
    <span className="group-count">
      {done}
      <span>/{total}</span>
    </span>
  )
}

// En-tête d'un groupe de la liste, selon le tri :
// lettre ; ligne (pastille, terminus ou branche, stations tamponnées) ;
// tranche de numéros (« N° 001 – 050 · 5 sur 50 »).
function GroupHeading({ group, sort, visited }) {
  const done = group.stations.filter(({ id }) => visited.includes(id)).length
  if (sort === 'line') {
    const id = group.id.replace(/-\d+$/, '')
    return (
      <h2 className="group-heading is-line">
        <LineBadge id={id} size={26} />
        <span className="group-heading-text">{group.caption ?? lineTermini(id)}</span>
        <Count done={done} total={group.stations.length} />
      </h2>
    )
  }
  if (sort === 'number') {
    const start = Number(group.id)
    const end = Math.min(start + 49, 321)
    const pad = (n) => String(n).padStart(3, '0')
    return (
      <h2 className="group-heading">
        N° {pad(start)} – {pad(end)} · {done} sur {end - start + 1}
      </h2>
    )
  }
  return <h2 className="group-heading">{group.title}</h2>
}

// Titre, tri, recherche, filtre et liste groupée : commun aux deux onglets.
// `action` : { label, href } d'un bouton principal sous le texte.
function EmptyState({ kind, title, action, children }) {
  return (
    <div className={`empty-state is-${kind}`}>
      <Illustration kind={kind} />
      <p className="empty-title">{title}</p>
      {children && <p className="empty-hint">{children}</p>}
      {action && (
        <a className="button-primary" href={action.href}>
          {action.label}
        </a>
      )}
    </div>
  )
}

// `empty` remplace la navigation s'il n'y a aucune station à parcourir :
// { title, hint, action }. `subtitle` s'affiche sous le titre. `badge` : à droite du
// titre (niveau). `intro` : entre le titre et la recherche (station du jour). `album` propose la vue
// classeur (toutes les stations, emplacements vides compris). `active` : faux
// quand l'utilisateur est sur un autre onglet ; la recherche est alors effacée.
// Les autres props sont transmises à la liste.
export default function StationBrowser({
  title,
  tab,
  stations,
  visited,
  visitedAt,
  empty = null,
  subtitle = null,
  badge = null,
  intro = null,
  album = false,
  active = true,
  showDates = false,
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
  const defaultSort = view === 'album' ? 'number' : 'alpha'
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
        {badge}
        {!isEmpty && album && (
          <button
            type="button"
            className="icon-button"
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
            icon={sortIcon}
            pressed={sort !== defaultSort}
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

      {/* Station du jour masquée pendant une recherche ou un filtre de ligne. */}
      {!query && !line && intro}

      {isEmpty ? (
        <EmptyState kind="no-visit" title={empty.title} action={empty.action}>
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

          {/* Ligne filtrée, hors tri par ligne : son terminus et ses stations tamponnées. */}
          {line && sort !== 'line' && (
            <p className="group-heading is-filter">
              <span className="group-heading-text">
                <strong>Ligne {line}</strong> · {lineTermini(line)}
              </span>
              <Count
                done={allStations.filter(({ id, lines }) => lines.includes(line) && visited.includes(id)).length}
                total={allStations.filter(({ lines }) => lines.includes(line)).length}
              />
            </p>
          )}

          {hasResults ? (
            groups.map((group) => (
              <section key={`${view}-${sort}-${group.id}`} className="station-group">
                <GroupHeading group={group} sort={sort} visited={visited} />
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
                    visitedAt={visitedAt}
                    showDates={showDates}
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

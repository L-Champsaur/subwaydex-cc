import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import About from '../components/About.jsx'
import LineBadge from '../components/LineBadge.jsx'
import LineFilter from '../components/LineFilter.jsx'
import { MiniStamp } from '../components/Stamp.jsx'
import { openSheet } from '../components/Sheet.jsx'
import { closeIcon, infoIcon } from '../components/icons.jsx'
import { filterStations } from '../lib/search.js'
import { lineById } from '../data/lines.js'
import { mapData } from '../data/map.js'
import { stationById, stations } from '../data/stations.js'
import { project } from '../lib/projection.js'
import { formatNumber } from '../lib/numbers.js'
import { shortDate, toDate } from '../features/display.js'

// Carte schématique dessinée par l'app : la vue est une transformation
// écran = monde × s + (tx, ty), le monde étant en mètres (voir projection.js).
// Pendant un geste, seule la transformation du calque change (pas de rendu React).

const points = stations.map((station) => ({ station, xy: project(station.lat, station.lng) }))
const MAX_ZOOM = 40 // par rapport à la vue d'ensemble du réseau
const TAP_RADIUS = 28 // px : on choisit la station la plus proche du doigt
const INSETS = { top: 130, bottom: 100, side: 16 } // place prise par les commandes

// Paliers de zoom (pixels par mètre) : noms des grandes correspondances, puis de toutes les stations.
const zoomClass = (s) => (s >= 0.13 ? 'zoom-3' : s >= 0.065 ? 'zoom-2' : 'zoom-1')

// Taille des points (px) selon le zoom : petits en vue d'ensemble pour laisser
// voir les lignes, plus gros en zoomant pour bien les repérer.
const dotSize = (s) => Math.min(7, Math.max(1.8, 3 + Math.log2(s / 0.05) * 1.6))

function boundsOf(xys) {
  const xs = xys.map(([x]) => x)
  const ys = xys.map(([, y]) => y)
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) }
}

// Portions de ligne découvertes : sur chaque ligne, dès que DISCOVERY stations
// visitées se suivent, le tracé entre elles se colore.
const DISCOVERY = 2

function discoveredEdges(visited) {
  const seen = new Set(visited)
  const result = {}
  for (const [line, edges] of Object.entries(mapData.lineEdges)) {
    const links = edges.filter(([a, b]) => seen.has(a) && seen.has(b))
    // Composantes connexes des stations visitées le long de la ligne.
    const parent = {}
    const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])))
    for (const [a, b] of links) {
      parent[a] ??= a
      parent[b] ??= b
      parent[find(a)] = find(b)
    }
    const size = {}
    for (const x of Object.keys(parent)) size[find(x)] = (size[find(x)] ?? 0) + 1
    result[line] = links.filter(([a]) => size[find(a)] >= DISCOVERY).map(([, , d]) => d)
  }
  return result
}

// Vue de départ : les stations situées dans Paris (les bois, très étendus,
// décentreraient la carte).
const parisView = () =>
  boundsOf(points.filter(({ station }) => station.place.startsWith('Paris')).map(({ xy }) => xy))

// `active` : faux quand l'utilisateur est ailleurs (la bulle se ferme alors).
// `recenter` : compteur ; chaque incrément recadre la carte.
export default function Carte({ visited, visitedAt, onOpen, active, recenter }) {
  const box = useRef(null)
  const layer = useRef(null)
  const svg = useRef(null)
  const about = useRef(null)
  const view = useRef(null)
  const size = useRef({ width: 0, height: 0 })
  const pointers = useRef(new Map())
  const gesture = useRef(null)
  const lastTap = useRef(null)
  const frame = useRef(0)
  const [selected, setSelected] = useState(null)
  const [line, setLine] = useState(null)
  const [query, setQuery] = useState('')
  const matches = query ? filterStations(stations, { query, line: null }).slice(0, 6) : []

  // Recherche : la carte zoome sur la station choisie et ouvre sa bulle.
  const goToStation = (station) => {
    setQuery('')
    setLine(null)
    setSelected(station)
    const [x, y] = project(station.lat, station.lng)
    const { width, height } = size.current
    const s = Math.max(view.current.s, 0.16)
    animateTo({ s, tx: width / 2 - x * s, ty: (height - INSETS.bottom) / 2 - y * s }, 480)
  }
  const discovered = useMemo(() => discoveredEdges(visited), [visited])

  // Vue qui fait tenir un cadre (en mètres) dans la zone libre de l'écran.
  const fit = (bounds) => {
    const { width, height } = size.current
    const w = width - 2 * INSETS.side
    const h = height - INSETS.top - INSETS.bottom
    const s = Math.min(w / (bounds.maxX - bounds.minX), h / (bounds.maxY - bounds.minY))
    return {
      s,
      tx: INSETS.side + (w - (bounds.maxX - bounds.minX) * s) / 2 - bounds.minX * s,
      ty: INSETS.top + (h - (bounds.maxY - bounds.minY) * s) / 2 - bounds.minY * s,
    }
  }

  const minScale = () => fit(mapData.bounds).s * 0.9

  const apply = (next) => {
    const s = Math.min(Math.max(next.s, minScale()), minScale() * MAX_ZOOM)
    view.current = { ...next, s }
    layer.current.setAttribute('transform', `translate(${next.tx} ${next.ty}) scale(${s})`)
    layer.current.style.setProperty('--k', 1 / s)
    layer.current.style.setProperty('--dot', dotSize(s))
    svg.current.setAttribute('class', `map-svg ${zoomClass(s)}`)
  }

  // Zoom autour d'un point de l'écran (le point sous le doigt ne bouge pas).
  const zoomAt = (from, factor, x, y) => {
    const minS = minScale()
    const s = Math.min(Math.max(from.s * factor, minS), minS * MAX_ZOOM)
    const ratio = s / from.s
    return { s, tx: x - (x - from.tx) * ratio, ty: y - (y - from.ty) * ratio }
  }

  const animateTo = (target, duration = 380) => {
    cancelAnimationFrame(frame.current)
    const from = view.current
    const start = performance.now()
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const e = 1 - (1 - t) ** 3
      const lerp = (a, b) => a + (b - a) * e
      apply({ s: lerp(from.s, target.s), tx: lerp(from.tx, target.tx), ty: lerp(from.ty, target.ty) })
      if (t < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }

  // Première mise en place, puis suivi de la taille de l'écran.
  useLayoutEffect(() => {
    const element = box.current
    const measure = () => {
      const { width, height } = element.getBoundingClientRect()
      if (!width || !height) return
      const first = size.current.width === 0
      size.current = { width, height }
      if (first) apply(fit(parisView()))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Molette (ordinateur) : écouteur non passif pour empêcher le défilement de la page.
  useEffect(() => {
    const element = svg.current
    const onWheel = (event) => {
      event.preventDefault()
      const rect = element.getBoundingClientRect()
      apply(
        zoomAt(view.current, Math.exp(-event.deltaY * 0.0015), event.clientX - rect.left, event.clientY - rect.top),
      )
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [])

  const local = (event) => {
    const rect = svg.current.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  // Station la plus proche d'un point de l'écran, dans un rayon de TAP_RADIUS.
  const stationAt = (x, y) => {
    const { s, tx, ty } = view.current
    let best = null
    let bestDistance = TAP_RADIUS
    for (const { station, xy } of points) {
      if (line && !station.lines.includes(line)) continue
      const distance = Math.hypot(xy[0] * s + tx - x, xy[1] * s + ty - y)
      if (distance < bestDistance) {
        best = station
        bestDistance = distance
      }
    }
    return best
  }

  const onPointerDown = (event) => {
    cancelAnimationFrame(frame.current)
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, local(event))
    const [a, b] = [...pointers.current.values()]
    gesture.current = b
      ? { kind: 'pinch', view: view.current, distance: Math.hypot(a.x - b.x, a.y - b.y), center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }
      : { kind: 'pan', view: view.current, start: a, moved: 0, time: performance.now() }
  }

  const onPointerMove = (event) => {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, local(event))
    const g = gesture.current
    const [a, b] = [...pointers.current.values()]
    if (g.kind === 'pinch' && b) {
      const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      const zoomed = zoomAt(g.view, Math.hypot(a.x - b.x, a.y - b.y) / g.distance, g.center.x, g.center.y)
      apply({ ...zoomed, tx: zoomed.tx + center.x - g.center.x, ty: zoomed.ty + center.y - g.center.y })
    } else if (g.kind === 'pan') {
      const dx = a.x - g.start.x
      const dy = a.y - g.start.y
      g.moved = Math.max(g.moved, Math.hypot(dx, dy))
      apply({ ...g.view, tx: g.view.tx + dx, ty: g.view.ty + dy })
    }
  }

  const onPointerUp = (event) => {
    const point = pointers.current.get(event.pointerId)
    pointers.current.delete(event.pointerId)
    const g = gesture.current
    if (pointers.current.size > 0) {
      // Fin d'un pincement : le doigt restant reprend un déplacement.
      const [rest] = [...pointers.current.values()]
      gesture.current = { kind: 'pan', view: view.current, start: rest, moved: 99, time: 0 }
      return
    }
    gesture.current = null
    if (g?.kind !== 'pan' || g.moved > 6 || performance.now() - g.time > 400) return
    // Tape : double tape = zoom, sinon sélection de la station la plus proche.
    const now = performance.now()
    const previous = lastTap.current
    if (previous && now - previous.time < 300 && Math.hypot(point.x - previous.x, point.y - previous.y) < 30) {
      lastTap.current = null
      animateTo(zoomAt(view.current, 2, point.x, point.y), 260)
      return
    }
    lastTap.current = { ...point, time: now }
    // Un nom de station touché sélectionne sa station ; sinon, la plus proche du doigt.
    const label = document.elementFromPoint(event.clientX, event.clientY)?.closest('.map-station')
    const byLabel = label && !label.classList.contains('is-dim') ? stationById[label.dataset.id] : null
    setSelected(byLabel ?? stationAt(point.x, point.y))
  }

  useEffect(() => {
    if (!active) setSelected(null)
  }, [active])

  useEffect(() => {
    if (!recenter || size.current.width === 0) return
    setSelected(null)
    const xys = line ? points.filter(({ station }) => station.lines.includes(line)).map(({ xy }) => xy) : null
    animateTo(fit(xys ? boundsOf(xys) : parisView()))
  }, [recenter])

  const chooseLine = (id) => {
    setLine(id)
    setSelected(null)
    if (size.current.width === 0) return
    const xys = id
      ? points.filter(({ station }) => station.lines.includes(id)).map(({ xy }) => xy)
      : null
    animateTo(fit(xys ? boundsOf(xys) : parisView()))
  }

  return (
    <div className="map" ref={box}>
      <svg
        ref={svg}
        className="map-svg zoom-1"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="img"
        aria-label="Carte des stations du métro"
      >
        <g ref={layer}>
          <path className="map-park" d={mapData.parks} />
          <path className="map-street is-small" d={mapData.smallStreets} />
          <path className="map-street is-minor" d={mapData.minorStreets} />
          <path className="map-street" d={mapData.streets} />
          <path className="map-seine" d={mapData.seine} />
          {mapData.arrondissements.map(({ n, d }) => (
            <path key={n} className="map-district" d={d} />
          ))}
          <path className="map-ring" d={mapData.peripherique} />
          {mapData.arrondissements.map(({ n, label: [x, y] }) => (
            <text key={n} className="map-district-label" x={x} y={y}>
              {n === 1 ? '1er' : `${n}e`}
            </text>
          ))}
          {/* Lignes en gris ; les portions découvertes reprennent leur couleur. */}
          {Object.entries(mapData.lines).map(([id, d]) => (
            <path key={id} className={line && line !== id ? 'map-line is-dim' : 'map-line'} d={d} />
          ))}
          {Object.entries(discovered).map(([id, paths]) =>
            paths.length ? (
              <path
                key={id}
                className={line && line !== id ? 'map-discovered is-dim' : 'map-discovered'}
                d={paths.join('')}
                style={{ stroke: lineById[id].color }}
              />
            ) : null,
          )}
          {/* Stations allumées : un halo de la couleur de la ligne pulse derrière. */}
          <g className="map-pulses" aria-hidden="true">
            {points
              .filter(({ station }) => visited.includes(station.id))
              .map(({ station, xy: [x, y] }, i) => (
                <circle
                  key={station.id}
                  className={line && !station.lines.includes(line) ? 'map-pulse is-dim' : 'map-pulse'}
                  cx={x}
                  cy={y}
                  style={{
                    '--station': lineById[station.lines[0]].color,
                    animationDelay: `${((i * 0.37) % 2.6).toFixed(1)}s`,
                  }}
                />
              ))}
          </g>
          {points.map(({ station, xy: [x, y] }) => {
            const dim = line && !station.lines.includes(line)
            const classes = [
              'map-station',
              visited.includes(station.id) && 'is-visited',
              station.lines.length >= 3 && 'is-hub',
              dim && 'is-dim',
              selected?.id === station.id && 'is-selected',
            ]
            return (
              <g
                key={station.id}
                data-id={station.id}
                className={classes.filter(Boolean).join(' ')}
                style={{ '--station': lineById[station.lines[0]].color }}
              >
                <circle cx={x} cy={y} />
                <text x={x} y={y}>
                  {station.name}
                </text>
              </g>
            )
          })}
        </g>
      </svg>

      <div className="map-top">
        <h1 className="visually-hidden">Carte</h1>
        <div className="map-search">
          <label className="search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm4.8 11.3L20 20" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && matches[0]) goToStation(matches[0])
              }}
              placeholder="Rechercher une station"
              aria-label="Rechercher une station sur la carte"
              autoComplete="off"
              autoCorrect="off"
              spellCheck="false"
              enterKeyHint="search"
            />
            {query && (
              <button type="button" className="search-clear" aria-label="Effacer la recherche" onClick={() => setQuery('')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {closeIcon}
                </svg>
              </button>
            )}
          </label>
          {query && (
            <ul className="map-results card">
              {matches.length ? (
                matches.map((station) => (
                  <li key={station.id}>
                    <button type="button" onClick={() => goToStation(station)}>
                      <span>{station.name}</span>
                      <span className="line-badges">
                        {station.lines.map((id) => (
                          <LineBadge key={id} id={id} />
                        ))}
                      </span>
                    </button>
                  </li>
                ))
              ) : (
                <li className="map-results-empty">Aucune station ne correspond</li>
              )}
            </ul>
          )}
        </div>
        <LineFilter line={line} onChange={chooseLine} />
        {/* Stations tamponnées : allumées sur la carte. */}
        <p className="map-count">
          <span className="map-count-dot" aria-hidden="true" />
          {visited.length} <span>allumée{visited.length > 1 ? 's' : ''} sur {stations.length}</span>
        </p>
      </div>

      <button type="button" className="map-credits" onClick={() => openSheet(about)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {infoIcon}
        </svg>
        © IDFM · OpenStreetMap · Ville de Paris
      </button>

      {selected && (
        <div className="map-bubble" role="dialog" aria-label={selected.name}>
          {/* Le fond de la bulle s'étire jusqu'à devenir la fiche (View Transitions). */}
          {visited.includes(selected.id) ? (
            <MiniStamp />
          ) : (
            <span className="map-bubble-todo" role="img" aria-label="Pas encore tamponnée" />
          )}
          <div className="map-bubble-text">
            <p className="map-bubble-name">{selected.name}</p>
            <p className="map-bubble-meta">
              {formatNumber(selected.id)}
              {visitedAt[selected.id] && toDate(visitedAt[selected.id])
                ? ` · tamponnée le ${shortDate(visitedAt[selected.id])}`
                : visited.includes(selected.id)
                  ? ' · tamponnée'
                  : ''}
              {selected.lines.map((id) => (
                <LineBadge key={id} id={id} />
              ))}
            </p>
          </div>
          <button type="button" className="map-bubble-open" onClick={() => onOpen(selected.id)}>
            Voir
          </button>
          <button
            type="button"
            className="map-bubble-close"
            aria-label="Fermer"
            onClick={() => setSelected(null)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {closeIcon}
            </svg>
          </button>
        </div>
      )}

      <About ref={about} />
    </div>
  )
}

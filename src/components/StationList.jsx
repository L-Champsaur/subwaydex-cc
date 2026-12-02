import { useLayoutEffect, useRef, useState } from 'react'
import { haptic } from '../lib/haptics.js'
import { scallop } from '../lib/scallop.js'
import { checkIcon, undoIcon } from './icons.jsx'
import { formatNumber } from '../lib/numbers.js'
import LineBadge from './LineBadge.jsx'

// Même forme que le tampon de la fiche, à la taille du cercle en pointillé.
const outline = scallop({ center: 12, radius: 8.1, depth: 0.6, waves: 14 })
const THRESHOLD = 64
const STRETCH = 44

// Distance parcourue vers la gauche : la card suit le doigt jusqu'au seuil, puis
// s'étire de moins en moins (jusqu'à STRETCH px de plus), comme un élastique.
const follow = (distance) => {
  const d = Math.max(0, distance)
  if (d <= THRESHOLD) return d
  return THRESHOLD + STRETCH * (1 - Math.exp(-(d - THRESHOLD) / 70))
}

// Petite icône d'état : badge festonné vert (visitée) ou cercle en pointillé.
export function VisitIcon({ isVisited, className = '' }) {
  return (
    <svg
      className={`visit-icon ${isVisited ? 'is-visited' : ''} ${className}`}
      viewBox="0 0 24 24"
      role="img"
      aria-label={isVisited ? 'Visitée' : 'Pas encore visitée'}
    >
      {isVisited ? (
        <>
          <polygon points={outline} />
          <path d="m8.8 12.3 2.2 2.2 4.2-4.6" />
        </>
      ) : (
        <circle cx="12" cy="12" r="8" strokeDasharray="2.2 2.827" />
      )}
    </svg>
  )
}

// Indicateur des stations visitées ; rien pour les autres.
function VisitMark({ isVisited }) {
  if (!isVisited) return null
  return (
    <span className="visited-label">
      Visitée
      <svg className="visit-mark is-visited" viewBox="0 0 24 24" aria-hidden="true">
        <polygon points={outline} />
        <path d="m8.8 12.3 2.2 2.2 4.2-4.6" />
      </svg>
    </span>
  )
}

// Card glissable vers la gauche : relâchée au-delà du seuil, elle marque la
// station comme visitée, ou annule la visite ; elle revient ensuite en rebondissant.
// `compact` : card réduite au nom (station visitée, onglet Stations).
function SwipeCard({ station, tab, isVisited, showMark, showNumber, compact, onToggle }) {
  const [shift, setShift] = useState(0)
  // Distance réelle, à jour à chaque mouvement : l'état affiché peut avoir un temps
  // de retard, et un relâchement rapide doit décider sur la position du doigt.
  const distance = useRef(0)
  const gesture = useRef(null)
  const swiped = useRef(false)
  const card = useRef(null)
  const height = useRef(0)
  const wasVisited = useRef(isVisited)

  // Changement d'état : la hauteur glisse de l'ancienne à la nouvelle, pendant que
  // le contenu réapparaît en fondu.
  useLayoutEffect(() => {
    const element = card.current
    const previous = height.current
    height.current = element.offsetHeight
    if (wasVisited.current === isVisited) return
    wasVisited.current = isVisited
    const easing = 'cubic-bezier(0.22, 1, 0.36, 1)'
    if (previous && previous !== height.current) {
      element.animate([{ height: `${previous}px` }, { height: `${height.current}px` }], {
        duration: 480,
        easing,
      })
    }
    for (const child of element.children) {
      child.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], {
        duration: 420,
        delay: 80,
        easing,
        fill: 'backwards',
      })
    }
  }, [isVisited, compact])

  const reset = () => {
    gesture.current = null
    distance.current = 0
    setShift(0)
  }

  return (
    <div className={shift > 0 ? 'swipe is-swiping' : 'swipe'}>
      <div
        className={isVisited ? 'swipe-action is-undo' : 'swipe-action is-visit'}
        aria-hidden="true"
      >
        {/* Libellé centré entre le bord de la card et le bout du glissement. */}
        <span className="swipe-label" style={{ width: `${shift}px` }}>
          <svg viewBox="0 0 24 24">{isVisited ? undoIcon : checkIcon}</svg>
          <span>{isVisited ? 'Annuler' : 'Visitée'}</span>
        </span>
      </div>
      <a
        ref={card}
        href={`#/${tab}/${station.id}`}
        className={compact ? 'card station-card is-compact' : 'card station-card'}
        style={{ transform: shift ? `translateX(${-shift}px)` : undefined }}
        onPointerDown={(event) => {
          if (event.pointerType === 'mouse' && event.button !== 0) return
          gesture.current = { x: event.clientX, y: event.clientY, axis: null }
          swiped.current = false
        }}
        onPointerMove={(event) => {
          const g = gesture.current
          if (!g) return
          const dx = event.clientX - g.x
          const dy = event.clientY - g.y
          if (!g.axis && Math.hypot(dx, dy) > 8) {
            g.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
            if (g.axis === 'x') event.currentTarget.setPointerCapture(event.pointerId)
          }
          if (g.axis !== 'x') return
          swiped.current = true
          const next = follow(-dx)
          if (next >= THRESHOLD && distance.current < THRESHOLD) haptic()
          distance.current = next
          setShift(next)
        }}
        onPointerUp={() => {
          // Le clic qui suit immédiatement le glissement est ignoré, pas les suivants.
          if (swiped.current) setTimeout(() => (swiped.current = false), 0)
          if (gesture.current?.axis === 'x' && distance.current >= THRESHOLD) {
            haptic()
            onToggle(station.id)
          }
          reset()
        }}
        onPointerCancel={reset}
        onClickCapture={(event) => {
          // Un glissement ne doit pas ouvrir la fiche.
          if (swiped.current) {
            event.preventDefault()
            swiped.current = false
          }
        }}
        onDragStart={(event) => event.preventDefault()}
      >
        <span>
          <span className="station-name">
            {showNumber && <span className="station-card-number">{formatNumber(station.id)}</span>}
            {station.name}
          </span>
          {!compact && (
            <span className="line-badges">
              {station.lines.map((id) => (
                <LineBadge key={id} id={id} />
              ))}
            </span>
          )}
        </span>
        {showMark && <VisitMark isVisited={isVisited} />}
      </a>
    </div>
  )
}

// `showMark` : affiche l'indicateur de visite (onglet Stations).
// `leavingId` : station retirée de la liste, qui s'efface avec une animation.
export default function StationList({
  stations,
  tab,
  visited,
  showMark,
  showNumber,
  onToggle,
  leavingId,
  onLeft,
}) {
  return (
    <ul className="station-list">
      {stations.map((station) => (
        <li
          key={station.id}
          className={station.id === leavingId ? 'is-leaving' : undefined}
          onAnimationEnd={(event) => {
            if (event.animationName === 'leave') onLeft()
          }}
        >
          <SwipeCard
            station={station}
            tab={tab}
            isVisited={visited.includes(station.id)}
            showMark={showMark}
            showNumber={showNumber}
            compact={showMark && visited.includes(station.id)}
            onToggle={onToggle}
          />
        </li>
      ))}
    </ul>
  )
}

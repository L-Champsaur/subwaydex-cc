import { useLayoutEffect, useRef, useState } from 'react'
import { haptic } from '../lib/haptics.js'
import { scallop } from '../lib/scallop.js'
import { checkIcon, closeIcon } from './icons.jsx'
import LineBadge from './LineBadge.jsx'

// Même forme que le tampon de la fiche, à la taille du cercle en pointillé.
const outline = scallop({ center: 12, radius: 8.1, depth: 0.6, waves: 14 })
const THRESHOLD = 60
const MAX_SHIFT = 96

// Glissement vers la gauche : la card suit le doigt, freine après le seuil et
// s'arrête net à MAX_SHIFT. Renvoie une distance positive.
const follow = (dx) => {
  const distance = Math.max(0, -dx)
  if (distance <= THRESHOLD) return distance
  return Math.min(MAX_SHIFT, THRESHOLD + (distance - THRESHOLD) * 0.5)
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
// station comme visitée, ou annule la visite si elle l'était déjà.
// `compact` : card réduite au nom (station visitée, onglet Stations).
function SwipeCard({ station, tab, isVisited, showMark, compact, onToggle }) {
  const [shift, setShift] = useState(0)
  const gesture = useRef(null)
  const swiped = useRef(false)
  const card = useRef(null)
  const wasVisited = useRef(isVisited)

  // Changement d'état (visite ou annulation) : petite animation de la card.
  useLayoutEffect(() => {
    if (wasVisited.current === isVisited) return
    wasVisited.current = isVisited
    const element = card.current
    element.classList.remove('is-now-visited', 'is-now-unvisited')
    void element.offsetWidth // relance l'animation si elle était déjà en cours
    element.classList.add(isVisited ? 'is-now-visited' : 'is-now-unvisited')
  }, [isVisited])

  const reset = () => {
    gesture.current = null
    setShift(0)
  }

  return (
    <div className={shift > 0 ? 'swipe is-swiping' : 'swipe'}>
      <div
        className={[
          'swipe-action',
          isVisited ? 'is-undo' : 'is-visit',
          shift >= THRESHOLD && 'is-armed',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24">{isVisited ? closeIcon : checkIcon}</svg>
        <span>{isVisited ? 'Annuler la visite' : 'Visitée'}</span>
      </div>
      <a
        ref={card}
        href={`#/${tab}/${station.id}`}
        onAnimationEnd={(event) => {
          if (event.animationName.startsWith('state-')) {
            event.currentTarget.classList.remove('is-now-visited', 'is-now-unvisited')
          }
        }}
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
          const next = follow(dx)
          if (next >= THRESHOLD && shift < THRESHOLD) haptic()
          setShift(next)
        }}
        onPointerUp={() => {
          // Le clic qui suit immédiatement le glissement est ignoré, pas les suivants.
          if (swiped.current) setTimeout(() => (swiped.current = false), 0)
          if (gesture.current?.axis === 'x' && shift >= THRESHOLD) {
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
          <span className="station-name">{station.name}</span>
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
            compact={showMark && visited.includes(station.id)}
            onToggle={onToggle}
          />
        </li>
      ))}
    </ul>
  )
}

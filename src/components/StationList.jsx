import { useLayoutEffect, useRef, useState } from 'react'
import { haptic } from '../lib/haptics.js'
import { checkIcon, undoIcon } from './icons.jsx'
import { shortDate, toDate } from '../features/display.js'
import { formatNumber } from '../lib/numbers.js'
import LineBadge from './LineBadge.jsx'
import { MiniStamp } from './Stamp.jsx'

const THRESHOLD = 64
const STRETCH = 44

// Distance parcourue vers la gauche : la card suit le doigt jusqu'au seuil, puis
// s'étire de moins en moins (jusqu'à STRETCH px de plus), comme un élastique.
const follow = (distance) => {
  const d = Math.max(0, distance)
  if (d <= THRESHOLD) return d
  return THRESHOLD + STRETCH * (1 - Math.exp(-(d - THRESHOLD) / 70))
}

// Card glissable vers la gauche : relâchée au-delà du seuil, elle marque la
// station comme visitée, ou annule la visite ; elle revient ensuite en rebondissant.
// Station visitée : fond légèrement éclairci, nom en couleur de texte et petit
// tampon crème ; sinon, nom pâle et rond vide en pointillés (comme les
// emplacements vides du classeur). `date` : date de visite affichée après le numéro (onglet Collection).
function SwipeCard({ station, tab, isVisited, date, onToggle }) {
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
  }, [isVisited])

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
        className={isVisited ? 'station-card is-visited' : 'station-card'}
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
        <span className="station-card-text">
          <span className="station-name">{station.name}</span>
          <span className="station-card-meta">
            {formatNumber(station.id)}
            {date && toDate(date) && ` · ${shortDate(date)}`}
            {station.lines.map((id) => (
              <LineBadge key={id} id={id} />
            ))}
          </span>
        </span>
        {isVisited ? <MiniStamp /> : <span className="station-slot" aria-hidden="true" />}
      </a>
    </div>
  )
}

// `showDates` : date de visite après le numéro (onglet Collection).
// `leavingId` : station retirée de la liste, qui s'efface avec une animation.
export default function StationList({
  stations,
  tab,
  visited,
  visitedAt,
  showDates,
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
            date={showDates ? visitedAt[station.id] : null}
            onToggle={onToggle}
          />
        </li>
      ))}
    </ul>
  )
}

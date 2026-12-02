import { useEffect, useRef } from 'react'
import { haptic } from '../lib/haptics.js'
import { checkIcon } from './icons.jsx'

const DURATION = 500

// Bouton rond à maintenir : il se remplit de vert, puis valide quand il est plein.
// Relâché avant, il se vide et rien ne se passe. `onPressChange(true|false)`
// signale le début et la fin de l'appui. `children` : bulle placée au-dessus du
// bouton (tutoriel), qui le suit quelle que soit sa position.
export default function HoldButton({ label, onComplete, onPressChange, children }) {
  const button = useRef(null)
  const frame = useRef(0)
  const start = useRef(null)
  const done = useRef(false)

  const set = (progress, releasing = false) => {
    button.current.style.setProperty('--p', progress)
    button.current.classList.toggle('is-releasing', releasing)
  }

  const tick = (now) => {
    const progress = Math.min(1, (now - start.current) / DURATION)
    set(progress)
    if (progress < 1) {
      frame.current = requestAnimationFrame(tick)
      return
    }
    done.current = true
    haptic()
    onComplete()
  }

  const press = () => {
    if (start.current !== null || done.current) return
    start.current = performance.now()
    onPressChange?.(true)
    frame.current = requestAnimationFrame(tick)
  }

  const release = () => {
    if (start.current === null || done.current) return
    cancelAnimationFrame(frame.current)
    start.current = null
    set(0, true)
    onPressChange?.(false)
  }

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  return (
    <div className="hold">
      {children}
      <button
        ref={button}
        type="button"
        className="hold-button"
        aria-label={`${label} : maintenez le bouton appuyé`}
        onPointerDown={(event) => {
          event.preventDefault()
          event.currentTarget.setPointerCapture(event.pointerId)
          press()
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onKeyDown={(event) => {
          if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
            event.preventDefault()
            press()
          }
        }}
        onKeyUp={release}
        onContextMenu={(event) => event.preventDefault()}
      >
        <span className="hold-fill" />
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {checkIcon}
        </svg>
      </button>
    </div>
  )
}

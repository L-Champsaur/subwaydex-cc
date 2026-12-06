import { useEffect, useRef } from 'react'
import { unlockSound } from '../features/sound.js'
import { haptic } from '../lib/haptics.js'

const DURATION = 500

// Grand bouton corail à maintenir : il se remplit de gauche à droite, puis valide
// quand il est plein. Relâché avant, il se vide et rien ne se passe. `onPressChange(true|false)`
// signale le début et la fin de l'appui. `hint` : consigne affichée au-dessus du bouton.
export default function HoldButton({ label, hint, onComplete, onPressChange }) {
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
    // Vibration au relâchement du doigt : l'iPhone ne la déclenche que pendant un
    // geste, et le bouton a déjà disparu à ce moment-là, d'où l'écoute sur la page.
    const buzz = () => {
      window.removeEventListener('pointerup', buzz)
      window.removeEventListener('keyup', buzz)
      haptic()
    }
    window.addEventListener('pointerup', buzz)
    window.addEventListener('keyup', buzz)
    onComplete()
  }

  const press = () => {
    if (start.current !== null || done.current) return
    start.current = performance.now()
    unlockSound() // le son n'est permis qu'après un geste : on le prépare à l'appui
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
      <p className="hold-hint">{hint}</p>
      <button
        ref={button}
        type="button"
        className="hold-button"
        aria-label={`${label} Maintenez le bouton appuyé`}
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
        <span className="hold-label">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 3h6v5l2 4H7l2-4zM5 12h14v4H5zM4 20h16" />
          </svg>
          {label}
        </span>
      </button>
    </div>
  )
}

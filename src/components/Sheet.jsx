import { useEffect, useRef } from 'react'
import { closeIcon } from './icons.jsx'

// Panneau qui monte du bas de l'écran. Le parent l'ouvre avec
// ref.current.showModal(). <dialog> gère le focus, Échap et l'arrière-plan.
// `variant` : « titled » (grand titre et croix) ou « menu » (petit libellé discret).
export default function Sheet({ ref, label, variant = 'titled', children }) {
  const content = useRef(null)

  // Un retour arrière masque l'écran : le panneau ne doit pas rester ouvert.
  useEffect(() => {
    const onHashChange = () => ref.current?.close()
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [ref])

  // Classe sur <body> tant qu'un panneau est ouvert (bloque le défilement derrière).
  useEffect(() => {
    const dialog = ref.current
    const sync = () => document.body.classList.toggle('has-sheet', !!document.querySelector('.sheet[open]'))
    const observer = new MutationObserver(sync)
    observer.observe(dialog, { attributes: true, attributeFilter: ['open'] })
    // Panneau retiré de la page (fermé juste avant, ou encore ouvert) : la
    // fermeture n'est peut-être pas encore parvenue à l'observateur, qui est
    // coupé ici. On recalcule pour ne jamais laisser le défilement bloqué.
    return () => {
      observer.disconnect()
      sync()
    }
  }, [ref])

  // Glisser le panneau vers le bas le ferme (depuis la poignée, ou depuis le
  // contenu quand il est déjà en haut).
  useEffect(() => {
    const dialog = ref.current
    let start = null
    let shift = 0
    const onStart = (event) => {
      const atTop = content.current.scrollTop <= 0
      start = atTop ? event.touches[0].clientY : null
      shift = 0
    }
    const onMove = (event) => {
      if (start === null) return
      shift = Math.max(0, event.touches[0].clientY - start)
      if (shift > 0) {
        event.preventDefault()
        dialog.classList.add('is-dragging')
        dialog.style.transform = `translateY(${shift}px)`
      }
    }
    const onEnd = () => {
      if (start === null) return
      start = null
      dialog.classList.remove('is-dragging')
      dialog.classList.add('is-settling')
      if (shift > 90) {
        dialog.style.transform = 'translateY(100%)'
        setTimeout(() => {
          dialog.close()
          dialog.classList.remove('is-settling')
          dialog.style.transform = ''
        }, 220)
      } else {
        dialog.style.transform = ''
        setTimeout(() => dialog.classList.remove('is-settling'), 220)
      }
    }
    dialog.addEventListener('touchstart', onStart, { passive: true })
    dialog.addEventListener('touchmove', onMove, { passive: false })
    dialog.addEventListener('touchend', onEnd)
    dialog.addEventListener('touchcancel', onEnd)
    return () => {
      dialog.removeEventListener('touchstart', onStart)
      dialog.removeEventListener('touchmove', onMove)
      dialog.removeEventListener('touchend', onEnd)
      dialog.removeEventListener('touchcancel', onEnd)
    }
  }, [ref])

  // Le défilement ne vit que dans le contenu du panneau : un geste sur le fond
  // assombri ne fait rien défiler derrière.
  useEffect(() => {
    const dialog = ref.current
    const block = (event) => {
      if (!content.current.contains(event.target) && event.cancelable) event.preventDefault()
    }
    dialog.addEventListener('touchmove', block, { passive: false })
    dialog.addEventListener('wheel', block, { passive: false })
    return () => {
      dialog.removeEventListener('touchmove', block)
      dialog.removeEventListener('wheel', block)
    }
  }, [ref])

  return (
    <dialog
      ref={ref}
      className={variant === 'menu' ? 'sheet is-menu' : 'sheet'}
      tabIndex={-1}
      aria-label={label}
      onClick={(event) => {
        if (event.target === ref.current) ref.current.close()
      }}
    >
      <div className="sheet-content" ref={content}>
        <div className="sheet-grabber" aria-hidden="true" />
        {variant === 'menu' ? (
          <p className="sheet-label">{label}</p>
        ) : (
          <div className="sheet-header">
            <h2>{label}</h2>
            <button type="button" aria-label="Fermer" onClick={() => ref.current.close()}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {closeIcon}
              </svg>
            </button>
          </div>
        )}
        {children}
      </div>
    </dialog>
  )
}

// Ouvre le panneau en plaçant le focus dessus plutôt que sur la croix.
export function openSheet(ref) {
  ref.current.showModal()
  ref.current.focus()
}

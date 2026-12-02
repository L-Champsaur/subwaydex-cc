import { useEffect, useRef } from 'react'
import { closeIcon } from './icons.jsx'

// Panneau qui monte du bas de l'écran. Le parent l'ouvre avec
// ref.current.showModal(). <dialog> gère le focus, Échap et l'arrière-plan.
export default function Sheet({ ref, label, children }) {
  const content = useRef(null)

  // Un retour arrière masque l'écran : le panneau ne doit pas rester ouvert.
  useEffect(() => {
    const onHashChange = () => ref.current?.close()
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [ref])

  // Le défilement ne vit que dans le contenu du panneau : un geste sur le fond
  // assombri ne fait rien défiler derrière.
  useEffect(() => {
    const dialog = ref.current
    const block = (event) => {
      if (!content.current.contains(event.target)) event.preventDefault()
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
      className="sheet"
      tabIndex={-1}
      aria-label={label}
      onClick={(event) => {
        if (event.target === ref.current) ref.current.close()
      }}
    >
      <div className="sheet-content" ref={content}>
        <div className="sheet-header">
          <p>{label}</p>
          <button type="button" aria-label="Fermer" onClick={() => ref.current.close()}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {closeIcon}
            </svg>
          </button>
        </div>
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

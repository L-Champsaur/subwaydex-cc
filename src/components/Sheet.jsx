import { useEffect } from 'react'
import { closeIcon } from './icons.jsx'

// Panneau qui monte du bas de l'écran. Le parent l'ouvre avec
// ref.current.showModal(). <dialog> gère le focus, Échap et l'arrière-plan.
export default function Sheet({ ref, label, children }) {
  // Un retour arrière masque l'écran : le panneau ne doit pas rester ouvert.
  useEffect(() => {
    const onHashChange = () => ref.current?.close()
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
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
      <div className="sheet-content">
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

import { useEffect, useRef } from 'react'
import { closeIcon } from './icons.jsx'

function Icon({ children, className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  )
}

// Bouton qui ouvre un panneau en bas de l'écran. <dialog> gère le focus, la touche
// Échap et le blocage de l'arrière-plan.
// items : { id, label, icon, selected?, danger?, onSelect }
export default function Menu({ label, icon, items }) {
  const sheet = useRef(null)
  const open = () => {
    sheet.current.showModal()
    // Le focus va au panneau, pas à la croix.
    sheet.current.focus()
  }
  const close = () => sheet.current.close()

  // Un retour arrière masque l'écran : le panneau ne doit pas rester ouvert.
  useEffect(() => {
    const dialog = sheet.current
    const onHashChange = () => dialog.close()
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return (
    <div className="menu">
      <button
        type="button"
        className="menu-trigger"
        aria-label={label}
        aria-haspopup="dialog"
        onClick={open}
      >
        <Icon>{icon}</Icon>
      </button>

      <dialog
        ref={sheet}
        className="sheet"
        tabIndex={-1}
        aria-label={label}
        onClick={(event) => {
          if (event.target === sheet.current) close()
        }}
      >
        <div className="sheet-content">
          <div className="sheet-header">
            <p>{label}</p>
            <button type="button" aria-label="Fermer" onClick={close}>
              <Icon>{closeIcon}</Icon>
            </button>
          </div>
          {items.map(({ id, label: text, icon: itemIcon, selected, danger, onSelect }) => (
            <button
              key={id}
              type="button"
              className={danger ? 'sheet-item is-danger' : 'sheet-item'}
              aria-pressed={selected}
              onClick={() => {
                close()
                onSelect()
              }}
            >
              <Icon>{itemIcon}</Icon>
              <span>{text}</span>
              {selected && (
                <Icon className="sheet-check">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </Icon>
              )}
            </button>
          ))}
        </div>
      </dialog>
    </div>
  )
}

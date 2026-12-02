import { useRef } from 'react'
import Sheet, { openSheet } from './Sheet.jsx'

function Icon({ children, className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  )
}

// Bouton qui ouvre une liste d'actions dans un panneau du bas.
// items : { id, label, icon, selected?, danger?, onSelect }
export default function Menu({ label, icon, items }) {
  const sheet = useRef(null)
  return (
    <div className="menu">
      <button
        type="button"
        className="menu-trigger"
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => openSheet(sheet)}
      >
        <Icon>{icon}</Icon>
      </button>
      <Sheet ref={sheet} label={label}>
        {items.map(({ id, label: text, icon: itemIcon, selected, danger, onSelect }) => (
          <button
            key={id}
            type="button"
            className={danger ? 'sheet-item is-danger' : 'sheet-item'}
            aria-pressed={selected}
            onClick={() => {
              sheet.current.close()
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
      </Sheet>
    </div>
  )
}

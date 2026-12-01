import { useEffect, useRef, useState } from 'react'

// items : { id, label, icon, selected?, danger?, onSelect }
export default function Menu({ label, icon, items }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const trigger = useRef(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event) => {
      if (!root.current.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      trigger.current.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className="menu" ref={root}>
      <button
        ref={trigger}
        type="button"
        className="menu-trigger"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {icon}
        </svg>
      </button>
      {open && (
        <div className="menu-panel" role="group" aria-label={label}>
          {items.map(({ id, label: text, icon: itemIcon, selected, danger, onSelect }) => (
            <button
              key={id}
              type="button"
              className={danger ? 'is-danger' : undefined}
              aria-pressed={selected}
              onClick={() => {
                setOpen(false)
                trigger.current.focus()
                onSelect()
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {itemIcon}
              </svg>
              <span>{text}</span>
              {selected && (
                <svg className="menu-check" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { lines } from '../data/lines.js'
import { lineTextColor } from '../features/display.js'

export default function LineFilter({ line, onChange }) {
  const row = useRef(null)
  const [isOffscreen, setIsOffscreen] = useState(false)

  // Surveille la pilule choisie : hors de la rangée visible, « Tout effacer » apparaît.
  useEffect(() => {
    setIsOffscreen(false)
    if (line === null) return
    const observer = new IntersectionObserver(
      (entries) => setIsOffscreen(entries.at(-1).intersectionRatio < 0.5),
      { root: row.current, threshold: 0.5 },
    )
    observer.observe(row.current.querySelector('[aria-pressed="true"]'))
    return () => observer.disconnect()
  }, [line])

  return (
    <div className="line-filter">
      {/* Repère du bouton « Tout effacer » : il couvre exactement la rangée,
          quel que soit le conteneur du filtre (liste collante, carte…). */}
      <div className="line-filter-track">
        <div
          ref={row}
          className={line === null ? 'line-filter-row' : 'line-filter-row has-selection'}
          role="group"
          aria-label="Filtrer par ligne"
        >
          {lines.map(({ id, color }) => (
            <button
              key={id}
              type="button"
              aria-label={`Ligne ${id}`}
              aria-pressed={id === line}
              onClick={() => onChange(id === line ? null : id)}
            >
              <span className="pill" style={{ '--line': color, '--on-line': lineTextColor(id) }}>
                {id}
              </span>
            </button>
          ))}
        </div>
        {line !== null && isOffscreen && (
          <button type="button" className="line-filter-clear" onClick={() => onChange(null)}>
            <span className="pill">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
              Tout effacer
            </span>
          </button>
        )}
      </div>
    </div>
  )
}

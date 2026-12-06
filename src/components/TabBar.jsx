import { haptic } from '../lib/haptics.js'

// Icônes de la barre d'onglets (design system) : rame, tampon, plan, trophée.
const icons = {
  explorer: (
    <>
      <rect x="5" y="3" width="14" height="14" rx="4" />
      <path d="M5 11h14M8 17l-2 4M16 17l2 4M9 14h.01M15 14h.01" />
    </>
  ),
  collection: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="5" strokeDasharray="2 2" />
    </>
  ),
  carte: <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" />,
  progression: <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8" />,
}

const tabs = [
  { id: 'explorer', label: 'Stations', icon: icons.explorer },
  { id: 'collection', label: 'Collection', icon: icons.collection },
  { id: 'carte', label: 'Carte', icon: icons.carte },
  { id: 'progression', label: 'Progrès', icon: icons.progression },
]

export const tabIds = tabs.map((tab) => tab.id)

export default function TabBar({ current, hasNews, onReselect }) {
  return (
    <nav className="tab-bar">
      {tabs.map(({ id, label, icon }) => {
        const badge = id === 'collection' && hasNews
        return (
          <a
            key={id}
            href={`#/${id}`}
            aria-current={id === current ? 'page' : undefined}
            onClick={() => {
              if (id === current) onReselect()
              else haptic()
            }}
            aria-label={badge ? `${label}, nouvelle station` : label}
          >
            <span className="tab-pill">
              <span className="tab-icon">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {icon}
                </svg>
                {badge && <span className="tab-badge" />}
              </span>
              <span className="tab-label">{label}</span>
            </span>
          </a>
        )
      })}
    </nav>
  )
}

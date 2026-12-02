import { haptic } from '../lib/haptics.js'
import { mapIcon, metroIcon, stampIcon, targetIcon } from './icons.jsx'

const tabs = [
  { id: 'explorer', label: 'Stations', icon: metroIcon },
  { id: 'collection', label: 'Collection', icon: stampIcon },
  { id: 'carte', label: 'Carte', icon: mapIcon },
  { id: 'progression', label: 'Progrès', icon: targetIcon },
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
            <span className="tab-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {icon}
              </svg>
              {badge && <span className="tab-badge" />}
            </span>
            <span className="tab-label">{label}</span>
          </a>
        )
      })}
    </nav>
  )
}

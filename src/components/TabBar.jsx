import { haptic } from '../lib/haptics.js'
import { cupIcon, metroIcon, stampIcon } from './icons.jsx'

const tabs = [
  { id: 'explorer', label: 'Stations', icon: metroIcon },
  { id: 'collection', label: 'Visitées', icon: stampIcon },
  { id: 'progression', label: 'Progrès', icon: cupIcon },
]

export const tabIds = tabs.map((tab) => tab.id)

export default function TabBar({ current, hasNews }) {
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
              if (id !== current) haptic()
            }}
            aria-label={badge ? `${label}, nouvelle station` : label}
          >
            <span className="tab-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {icon}
              </svg>
              {badge && <span className="tab-badge" />}
            </span>
            {label}
          </a>
        )
      })}
    </nav>
  )
}

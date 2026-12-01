import { metroIcon, trophyIcon } from './icons.jsx'

const tabs = [
  {
    id: 'explorer',
    label: 'Toutes les stations',
    icon: metroIcon,
  },
  {
    id: 'collection',
    label: 'Mes visites',
    icon: <path d="M6 4h12v16l-6-4.5L6 20V4Z" />,
  },
  {
    id: 'succes',
    label: 'Mes succès',
    icon: trophyIcon,
  },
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

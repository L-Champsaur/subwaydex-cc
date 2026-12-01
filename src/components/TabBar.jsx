const tabs = [
  {
    id: 'explorer',
    label: 'Explorer',
    icon: <path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm4.8 11.3L20 20" />,
  },
  {
    id: 'collection',
    label: 'Collection',
    icon: <path d="M6 4h12v16l-6-4.5L6 20V4Z" />,
  },
]

export const tabIds = tabs.map((tab) => tab.id)

export default function TabBar({ current, visitedCount }) {
  return (
    <nav className="tab-bar">
      {tabs.map(({ id, label, icon }) => {
        const badge = id === 'collection' && visitedCount > 0
        return (
          <a
            key={id}
            href={`#/${id}`}
            aria-current={id === current ? 'page' : undefined}
            aria-label={badge ? `${label}, ${visitedCount}` : label}
          >
            <span className="tab-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {icon}
              </svg>
              {badge && <span className="tab-badge">{visitedCount}</span>}
            </span>
            {label}
          </a>
        )
      })}
    </nav>
  )
}

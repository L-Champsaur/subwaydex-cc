const tabs = [
  {
    id: 'explorer',
    label: 'Explorer',
    icon: (
      <path d="M8 3.5h8a3 3 0 0 1 3 3V15a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6.5a3 3 0 0 1 3-3ZM5 12h14M8.5 15h.01M15.5 15h.01M8.5 18 6.5 21M15.5 18l2 3" />
    ),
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

import LineBadge from './LineBadge.jsx'

export default function StationList({ stations, tab }) {
  return (
    <ul className="station-list">
      {stations.map((station) => (
        <li key={station.id}>
          <a className="card" href={`#/${tab}/${station.id}`}>
            <span className="station-name">{station.name}</span>
            <span className="line-badges">
              {station.lines.map((id) => (
                <LineBadge key={id} id={id} />
              ))}
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}

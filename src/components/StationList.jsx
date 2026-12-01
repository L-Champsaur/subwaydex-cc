export default function StationList({ stations, tab }) {
  return (
    <ul className="station-list">
      {stations.map((station) => (
        <li key={station.id}>
          <a href={`#/${tab}/${station.id}`}>{station.name}</a>
        </li>
      ))}
    </ul>
  )
}

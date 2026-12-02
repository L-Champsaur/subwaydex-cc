import StationBrowser from '../components/StationBrowser.jsx'
import { stations } from '../data/stations.js'

export default function Explorer({ visited, onToggle, active }) {
  return (
    <StationBrowser
      title="Stations"
      subtitle={`${stations.length} stations`}
      tab="explorer"
      stations={stations}
      visited={visited}
      showMark
      active={active}
      onToggle={onToggle}
    />
  )
}

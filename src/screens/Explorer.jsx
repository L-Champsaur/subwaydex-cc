import StationBrowser from '../components/StationBrowser.jsx'
import { stations } from '../data/stations.js'

export default function Explorer({ visited, onToggle }) {
  return (
    <StationBrowser
      title="Stations"
      tab="explorer"
      stations={stations}
      visited={visited}
      showMark
      onToggle={onToggle}
    />
  )
}

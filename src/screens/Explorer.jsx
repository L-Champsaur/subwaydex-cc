import StationBrowser from '../components/StationBrowser.jsx'
import { stations } from '../data/stations.js'

export default function Explorer({ visited }) {
  return (
    <StationBrowser
      title="Stations"
      tab="explorer"
      stations={stations}
      visited={visited}
    />
  )
}

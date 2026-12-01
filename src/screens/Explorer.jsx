import StationBrowser from '../components/StationBrowser.jsx'
import { stations } from '../data/stations.js'

export default function Explorer({ visited }) {
  return (
    <StationBrowser
      title="Toutes les stations"
      tab="explorer"
      stations={stations}
      visited={visited}
    />
  )
}

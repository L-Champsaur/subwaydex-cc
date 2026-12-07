import DailyTicket from '../components/DailyTicket.jsx'
import LevelRing from '../components/LevelRing.jsx'
import StationBrowser from '../components/StationBrowser.jsx'
import { stations } from '../data/stations.js'

export default function Explorer({ visited, visitedAt, onToggle, active, shown }) {
  return (
    <StationBrowser
      title="Stations"
      subtitle={`${visited.length} tamponnée${visited.length > 1 ? 's' : ''} sur ${stations.length}`}
      badge={<LevelRing count={visited.length} />}
      intro={<DailyTicket visitedAt={visitedAt} tab="explorer" shown={shown} />}
      tab="explorer"
      stations={stations}
      visited={visited}
      visitedAt={visitedAt}
      active={active}
      onToggle={onToggle}
    />
  )
}

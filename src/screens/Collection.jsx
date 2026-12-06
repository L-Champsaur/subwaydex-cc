import StationBrowser from '../components/StationBrowser.jsx'
import { stations } from '../data/stations.js'

// `leaving` : station dont la visite vient d'être annulée. Elle reste affichée
// le temps de son animation de sortie, puis `onLeft` la retire.
export default function Collection({ visited, visitedAt, leaving, onLeft, onToggle, active }) {
  const count = visited.length
  return (
    <StationBrowser
      title="Collection"
      subtitle={
        count > 0 ? `${count} station${count > 1 ? 's tamponnées' : ' tamponnée'}` : 'Aucune station tamponnée'
      }
      album
      active={active}
      tab="collection"
      stations={stations.filter(({ id }) => visited.includes(id) || id === leaving)}
      visited={visited}
      visitedAt={visitedAt}
      showDates
      onToggle={onToggle}
      leavingId={leaving}
      onLeft={onLeft}
      empty={{
        title: 'Aucune visite pour l’instant',
        hint: 'Tamponnez une station pour la voir apparaître dans votre classeur.',
        action: { label: 'Explorer les stations', href: '#/explorer' },
      }}
    />
  )
}

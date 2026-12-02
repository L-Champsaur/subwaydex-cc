import StationBrowser from '../components/StationBrowser.jsx'
import { stations } from '../data/stations.js'

// `leaving` : station dont la visite vient d'être annulée. Elle reste affichée
// le temps de son animation de sortie, puis `onLeft` la retire.
export default function Collection({ visited, leaving, onLeft, onToggle }) {
  return (
    <StationBrowser
      title="Collection"
      tab="collection"
      stations={stations.filter(({ id }) => visited.includes(id) || id === leaving)}
      visited={visited}
      onToggle={onToggle}
      leavingId={leaving}
      onLeft={onLeft}
      empty={{
        title: 'Aucune visite pour l’instant',
        hint: 'Visitez une station pour la voir apparaître dans votre collection.',
      }}
    />
  )
}

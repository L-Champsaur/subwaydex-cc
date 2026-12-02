import StationBrowser from '../components/StationBrowser.jsx'
import { stations } from '../data/stations.js'

export default function Collection({ visited }) {
  return (
    <StationBrowser
      title="Visitées"
      tab="collection"
      stations={stations.filter(({ id }) => visited.includes(id))}
      empty={{
        title: 'Aucune station visitée pour le moment',
        hint: 'Ouvrez une station et touchez « Station visitée » pour l’ajouter ici.',
      }}
    />
  )
}

import StationBrowser from '../components/StationBrowser.jsx'
import { stations } from '../data/stations.js'

export default function Collection({ visited }) {
  return (
    <StationBrowser
      title="Mes visites"
      tab="collection"
      stations={stations.filter(({ id }) => visited.includes(id))}
      empty="Aucune station visitée pour l’instant. Ouvrez une station et touchez « Station visitée » pour l’ajouter ici."
    />
  )
}

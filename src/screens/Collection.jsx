import StationList from '../components/StationList.jsx'
import { stations } from '../data/stations.js'

export default function Collection({ visited }) {
  const total = stations.length
  return (
    <>
      <h1>Ma collection</h1>
      <p className="progress-label">
        {visited.length} / {total}
      </p>
      <div className="progress" aria-hidden="true">
        <div style={{ width: `${(visited.length / total) * 100}%` }} />
      </div>
      {visited.length > 0 ? (
        <StationList
          stations={stations.filter(({ id }) => visited.includes(id))}
          tab="collection"
        />
      ) : (
        <p className="empty">
          Aucune station visitée pour l’instant. Ouvrez une station et touchez « J’y suis
          passé ! » pour l’ajouter ici.
        </p>
      )}
    </>
  )
}

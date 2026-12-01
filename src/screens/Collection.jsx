import StationList from '../components/StationList.jsx'
import { stations } from '../data/stations.js'

export default function Collection({ visited }) {
  const percent = Math.round((visited.length / stations.length) * 100)
  return (
    <>
      <h1>Collection</h1>
      <div className="card progress-card">
        <p className="progress-label">{percent}&nbsp;% du réseau exploré</p>
        <div className="progress" aria-hidden="true">
          <div style={{ width: `${percent}%` }} />
        </div>
      </div>
      {visited.length > 0 ? (
        <StationList
          stations={stations.filter(({ id }) => visited.includes(id))}
          tab="collection"
        />
      ) : (
        <p className="empty">
          Aucune station visitée pour l’instant. Ouvrez une station et touchez « Station
          visitée » pour l’ajouter ici.
        </p>
      )}
    </>
  )
}

import StationBrowser from '../components/StationBrowser.jsx'
import { metroIcon } from '../components/icons.jsx'
import { stations } from '../data/stations.js'

export default function Collection({ visited }) {
  const percent = Math.round((visited.length / stations.length) * 100)
  return (
    <StationBrowser
      title="Mes visites"
      tab="collection"
      stations={stations.filter(({ id }) => visited.includes(id))}
      empty="Aucune station visitée pour l’instant. Ouvrez une station et touchez « Station visitée » pour l’ajouter ici."
    >
      <div className="card progress-card">
        <div className="progress-summary">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {metroIcon}
          </svg>
          <p>
            <span className="progress-percent">{percent}&nbsp;%</span> du réseau exploré
          </p>
        </div>
        <div className="progress" aria-hidden="true">
          <div style={{ width: `${percent}%` }} />
        </div>
      </div>
    </StationBrowser>
  )
}

import { metroIcon } from '../components/icons.jsx'
import { stations } from '../data/stations.js'

export default function Succes({ visited }) {
  const percent = Math.round((visited.length / stations.length) * 100)
  return (
    <>
      <h1>Mes succès</h1>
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
    </>
  )
}

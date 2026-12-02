import LineBadge from '../components/LineBadge.jsx'
import { metroIcon } from '../components/icons.jsx'
import { formatPercent, lineProgress, networkProgress } from '../lib/progress.js'

export default function Progression({ visited }) {
  const network = networkProgress(visited)
  return (
    <>
      <h1>Progression</h1>
      <h2>Réseau global</h2>
      <div className="card progress-card">
        <div className="progress-summary">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {metroIcon}
          </svg>
          <p>
            <span className="progress-percent">{formatPercent(network.percent)}</span> du
            réseau exploré
          </p>
        </div>
        <div className="progress" aria-hidden="true">
          <div style={{ width: `${network.percent}%` }} />
        </div>
      </div>

      <h2 className="section-title">Ligne par ligne</h2>
      <ul className="card line-progress">
        {lineProgress(visited).map(({ id, color, done, total, percent }) => (
          <li key={id}>
            <LineBadge id={id} />
            <div className="progress" aria-hidden="true">
              <div style={{ width: `${percent}%`, background: color }} />
            </div>
            <p>
              {formatPercent(percent)}
              <span>
                {done} sur {total}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}

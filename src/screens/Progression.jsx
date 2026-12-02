import LineBadge from '../components/LineBadge.jsx'
import Medal from '../components/Medal.jsx'
import { formatPercent, lineProgress, networkProgress } from '../lib/progress.js'
import { titleFor } from '../lib/titles.js'

function Ring({ percent }) {
  const radius = 42
  const length = 2 * Math.PI * radius
  return (
    <div className="ring">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="ring-track" cx="50" cy="50" r={radius} />
        <circle
          className="ring-fill"
          cx="50"
          cy="50"
          r={radius}
          strokeDasharray={length}
          strokeDashoffset={length * (1 - percent / 100)}
        />
      </svg>
      <span>{formatPercent(percent)}</span>
    </div>
  )
}

export default function Progression({ visited }) {
  const network = networkProgress(visited)
  const { current, next } = titleFor(network.done)
  return (
    <>
      <h1>Progression</h1>
      <h2>Réseau global</h2>
      <div className="progress-cards">
        <div className="card progress-card">
          <Ring percent={network.percent} />
          <p>du réseau exploré</p>
        </div>
        <div className="card title-card">
          <Medal level={current.level} />
          <p className="title-name">{current.name}</p>
          <p className="title-next">
            {next
              ? `Prochain titre à ${next.from} station${next.from > 1 ? 's' : ''}`
              : 'Titre suprême atteint'}
          </p>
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

import { useEffect, useRef, useState } from 'react'
import LineBadge from '../components/LineBadge.jsx'
import Medal from '../components/Medal.jsx'
import About from '../components/About.jsx'
import Account from '../components/Account.jsx'
import Sheet, { openSheet } from '../components/Sheet.jsx'
import { titleInfoIcon } from '../components/icons.jsx'
import {
  formatPercent,
  formatRoundPercent,
  lineProgress,
  networkProgress,
} from '../lib/progress.js'
import { titleFor, titles } from '../lib/titles.js'
import { takeLinkError } from '../lib/supabase.js'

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

function TitleList({ count, currentLevel }) {
  return (
    <ol className="title-list">
      {titles.map(({ level, name, from }) => {
        const state =
          level === currentLevel ? 'is-current' : level < currentLevel ? 'is-done' : 'is-locked'
        return (
          <li key={level} className={state}>
            <Medal level={level} />
            <div>
              <p>{name}</p>
              <p className="title-list-rule">
                {from} station{from > 1 ? 's' : ''} visitée{from > 1 ? 's' : ''}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default function Progression({ visited }) {
  const help = useRef(null)
  const about = useRef(null)
  const account = useRef(null)
  // Retour d'un lien email expiré ou déjà utilisé : on le dit et on ouvre
  // « Mon compte » pour en demander un nouveau.
  const [linkError, setLinkError] = useState(null)
  useEffect(() => {
    const error = takeLinkError()
    if (!error) return
    setLinkError(
      error === 'otp_expired'
        ? 'Ce lien a expiré, demandez-en un nouveau.'
        : 'Ce lien ne fonctionne plus, demandez-en un nouveau.',
    )
    openSheet(account)
  }, [])
  const network = networkProgress(visited)
  const { current, next } = titleFor(network.done)
  const step = next ? (network.done - current.from) / (next.from - current.from) : 1
  return (
    <>
      <h1>Progrès</h1>
      <div className="progress-cards">
        <div>
          <h2>Progrès global</h2>
          <div className="card progress-card">
            <Ring percent={network.percent} />
            <p>du réseau exploré</p>
          </div>
        </div>
        <div>
          <h2>Titre</h2>
          <div className="card title-card">
            <button
              type="button"
              className="title-help"
              aria-label="Voir tous les titres"
              aria-haspopup="dialog"
              onClick={() => openSheet(help)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {titleInfoIcon}
              </svg>
            </button>
            <Medal level={current.level} />
            <p className="title-name">{current.name}</p>
            <div
              className="title-step"
              role="img"
              aria-label={
                next
                  ? `${network.done - current.from} sur ${next.from - current.from} stations vers le titre suivant`
                  : 'Dernier titre atteint'
              }
            >
              <div style={{ width: `${step * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      <h2 className="section-title">Ligne par ligne</h2>
      <ul className="card line-progress">
        {lineProgress(visited).map(({ id, color, done, total, percent }) => (
          <li key={id} style={{ '--line': color }}>
            <LineBadge id={id} />
            <span className="line-count">
              {done}/{total}
            </span>
            <div className="progress" aria-hidden="true">
              <div style={{ width: `${percent}%` }} />
            </div>
            <p className="line-percent">{formatRoundPercent(percent)}</p>
          </li>
        ))}
      </ul>

      <button type="button" className="about-link account-open" onClick={() => openSheet(account)}>
        Mon compte
      </button>
      <Account ref={account} linkError={linkError} />

      <button type="button" className="about-link" onClick={() => openSheet(about)}>
        À propos et sources des données
      </button>
      <About ref={about} />

      <Sheet ref={help} label="Titres d’explorateur">
        <TitleList count={network.done} currentLevel={current.level} />
      </Sheet>
    </>
  )
}

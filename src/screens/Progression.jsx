import { useEffect, useRef, useState } from 'react'
import LineBadge from '../components/LineBadge.jsx'
import Medal from '../components/Medal.jsx'
import About from '../components/About.jsx'
import Account from '../components/Account.jsx'
import Sheet, { openSheet } from '../components/Sheet.jsx'
import { formatPercent, lineProgress, networkProgress } from '../lib/progress.js'
import { medalFor, titleFor, titles } from '../lib/titles.js'
import { supabase, takeLinkError } from '../lib/supabase.js'

const metalNames = { bronze: 'bronze', silver: 'argent', gold: 'or', diamond: 'diamant' }

// Jauge verticale d'une ligne : pastille, jauge remplie de la couleur de la
// ligne, stations tamponnées ; une ligne complète affiche une coche dorée.
// `fresh` : ligne tout juste complétée, la jauge se remplit et x/y laisse place à la coche.
function Gauge({ id, color, done, total, percent, fresh }) {
  const complete = done === total
  return (
    <li
      className={fresh && complete ? 'gauge is-fresh' : 'gauge'}
      role="img"
      aria-label={`Ligne ${id} : ${done} sur ${total}${complete ? ', complète' : ''}`}
      style={{ '--line': color }}
    >
      <LineBadge id={id} size={28} />
      <span className="gauge-track">
        <span style={{ height: `${percent}%` }} />
      </span>
      {complete ? (
        <span className="gauge-end">
          {fresh && (
            <span className="gauge-count" aria-hidden="true">
              {total - 1}/{total}
            </span>
          )}
          <svg className="gauge-done" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m5 12 5 5 9-10" />
          </svg>
        </span>
      ) : (
        <span className="gauge-count">
          {done}/{total}
        </span>
      )}
    </li>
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

export default function Progression({ visited, freshLines = [] }) {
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
  // Sous-titre de « Mon compte » : collection sauvegardée (email) ou non.
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setSaved(Boolean(session?.user?.email && !session.user.is_anonymous)),
    )
    return () => data.subscription.unsubscribe()
  }, [])
  const network = networkProgress(visited)
  const { current, next } = titleFor(network.done)
  const step = next ? (network.done - current.from) / (next.from - current.from) : 1
  const perLine = lineProgress(visited)
  const completeLines = perLine.filter(({ done, total }) => done === total).length
  const { metal } = medalFor(current.level)
  return (
    <>
      <h1>Progrès</h1>

      {/* Niveau : un appui montre tous les titres. */}
      <button
        type="button"
        className="level-card"
        aria-haspopup="dialog"
        onClick={() => openSheet(help)}
      >
        <Medal level={current.level} />
        <span className="level-card-text">
          <span className="level-card-kicker">
            Niveau {current.level}
            {metalNames[metal] && ` · ${metalNames[metal]}`}
          </span>
          <span className="level-card-name">{current.name}</span>
          <span className="level-card-bar">
            <span style={{ width: `${step * 100}%` }} />
          </span>
          <span className="level-card-next">
            {next ? (
              <>
                <span className="level-card-count">
                  {network.done} / {next.from}
                </span>{' '}
                · prochain : {next.name}
              </>
            ) : (
              'Dernier titre atteint'
            )}
          </span>
        </span>
      </button>

      <div className="stat-cards">
        <p className="stat-card">
          <span>{formatPercent(network.percent)}</span>
          du réseau
        </p>
        <p className="stat-card">
          <span>{network.done}</span>
          tampon{network.done > 1 ? 's' : ''}
        </p>
        <p className="stat-card">
          <span>
            {completeLines} / {perLine.length}
          </span>
          ligne{completeLines > 1 ? 's' : ''} complète{completeLines > 1 ? 's' : ''}
        </p>
      </div>

      <section className="gauges">
        <h2>Par ligne</h2>
        <ul>
          {perLine.map((line) => (
            <Gauge key={line.id} {...line} fresh={freshLines.includes(line.id)} />
          ))}
        </ul>
      </section>

      <button type="button" className="action-link" onClick={() => openSheet(account)}>
        <span className="action-link-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20a8 8 0 0 1 16 0" />
          </svg>
        </span>
        <span className="action-link-text">
          <span>Mon compte</span>
          <span>{saved ? 'Collection sauvegardée' : 'Sauvegarder ma collection'}</span>
        </span>
        <svg className="action-link-chevron" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m9 5 7 7-7 7" />
        </svg>
      </button>
      <Account ref={account} linkError={linkError} />

      <button type="button" className="discreet-link" onClick={() => openSheet(about)}>
        À propos, sources et données
      </button>
      <About ref={about} />

      <Sheet ref={help} label="Titres d’explorateur">
        <TitleList count={network.done} currentLevel={current.level} />
      </Sheet>
    </>
  )
}

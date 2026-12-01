import { lineById } from '../data/lines.js'

// Par défaut : couleur officielle et numéro blanc.
// `soft` : couleur de ligne très atténuée, pour les cards de station.
export default function LineBadge({ id, soft = false }) {
  const { color } = lineById[id]
  return (
    <span
      className={soft ? 'line-badge is-soft' : 'line-badge'}
      role="img"
      aria-label={`Ligne ${id}`}
      style={{ '--line': color }}
    >
      {id.endsWith('bis') ? (
        <>
          {id.slice(0, -3)}
          <small>bis</small>
        </>
      ) : (
        id
      )}
    </span>
  )
}

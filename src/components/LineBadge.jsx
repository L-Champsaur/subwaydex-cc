import { lineById } from '../data/lines.js'

// `soft` : couleur de ligne très atténuée, pour les cards de station.
export default function LineBadge({ id, soft = false }) {
  const { color, text } = lineById[id]
  return (
    <span
      className={soft ? 'line-badge is-soft' : 'line-badge'}
      role="img"
      aria-label={`Ligne ${id}`}
      style={soft ? { '--line': color } : { background: color, color: text }}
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

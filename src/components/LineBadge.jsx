import { lineById } from '../data/lines.js'

// Sans couleur de ligne (`neutral`), la pastille reprend la couleur du texte.
export default function LineBadge({ id, neutral = false }) {
  const { color, text } = lineById[id]
  return (
    <span
      className={neutral ? 'line-badge is-neutral' : 'line-badge'}
      role="img"
      aria-label={`Ligne ${id}`}
      style={neutral ? undefined : { background: color, color: text }}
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

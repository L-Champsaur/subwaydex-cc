import { lineById } from '../data/lines.js'

export default function LineBadge({ id }) {
  const { color, text } = lineById[id]
  return (
    <span className="line-badge" style={{ background: color, color: text }}>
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

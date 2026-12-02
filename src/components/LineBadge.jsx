import { lineById } from '../data/lines.js'

// Pastille de ligne : couleur de la ligne très atténuée, numéro couleur du texte.
// Même style partout dans l'app.
export default function LineBadge({ id }) {
  return (
    <span
      className="line-badge"
      role="img"
      aria-label={`Ligne ${id}`}
      style={{ '--line': lineById[id].color }}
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

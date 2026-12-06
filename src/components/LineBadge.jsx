import { lineById } from '../data/lines.js'
import { lineTextColor } from '../features/display.js'

// Pastille de ligne : couleur officielle pleine, numéro blanc ou foncé selon la
// couleur. `size` : diamètre en pixels (16 classeur, 20 listes, 24 ticket,
// 26 en-tête de ligne, 28 Progrès, 32 fiche).
export default function LineBadge({ id, size = 20 }) {
  return (
    <span
      className={`line-badge is-${size}`}
      role="img"
      aria-label={`Ligne ${id}`}
      style={{ '--line': lineById[id].color, '--on-line': lineTextColor(id) }}
    >
      {id}
    </span>
  )
}

import { scallop } from '../lib/scallop.js'

const outline = scallop({ center: 50, radius: 47, depth: 2, waves: 24 })

export default function Stamp({ animated }) {
  return (
    <span className={animated ? 'stamp is-animated' : 'stamp'}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <polygon points={outline} />
        <circle cx="50" cy="50" r="40" />
      </svg>
      <span>Visitée</span>
    </span>
  )
}

import { scallop } from '../lib/scallop.js'

const outline = scallop({ center: 50, radius: 47, depth: 2, waves: 24 })

// `ghost` : contours gris seulement, pour une station jamais visitée.
export default function Stamp({ animated, ghost = false }) {
  const className = ['stamp', animated && 'is-animated', ghost && 'is-ghost'].filter(Boolean).join(' ')
  return (
    <span className={className}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <polygon points={outline} />
        <circle cx="50" cy="50" r="40" />
      </svg>
      <span>
        {ghost ? (
          <>
            Jamais
            <br />
            visitée
          </>
        ) : (
          'Visitée'
        )}
      </span>
    </span>
  )
}

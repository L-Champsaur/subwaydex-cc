// Contour festonné : rayon qui ondule le long du cercle.
const points = Array.from({ length: 180 }, (_, i) => {
  const angle = (i / 180) * 2 * Math.PI
  const radius = 47 + 2 * Math.cos(angle * 24)
  return `${(50 + radius * Math.cos(angle)).toFixed(2)},${(50 + radius * Math.sin(angle)).toFixed(2)}`
}).join(' ')

export default function Stamp({ animated = false, small = false }) {
  const className = ['stamp', animated && 'is-animated', small && 'is-small']
  return (
    <span className={className.filter(Boolean).join(' ')}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <polygon points={points} />
        <circle cx="50" cy="50" r="40" />
      </svg>
      <span>Visitée</span>
    </span>
  )
}

// Points d'un contour festonné : un rayon qui ondule le long d'un cercle.
export function scallop({ center, radius, depth, waves }) {
  const steps = waves * 8
  return Array.from({ length: steps }, (_, i) => {
    const angle = (i / steps) * 2 * Math.PI
    const r = radius + depth * Math.cos(angle * waves)
    const x = center + r * Math.cos(angle)
    const y = center + r * Math.sin(angle)
    return `${x.toFixed(2)},${y.toFixed(2)}`
  }).join(' ')
}

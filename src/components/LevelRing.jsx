import { titleFor } from '../lib/titles.js'

// Badge de niveau d'Explorer : anneau doré rempli vers le niveau suivant.
// Un appui ouvre l'onglet Progrès.
export default function LevelRing({ count }) {
  const { current, next } = titleFor(count)
  const step = next ? (count - current.from) / (next.from - current.from) : 1
  return (
    <a
      className="level-ring"
      href="#/progression"
      aria-label={`Niveau ${current.level}, voir mes progrès`}
      style={{ '--step': `${step * 100}%` }}
    >
      <span>{current.level}</span>
    </a>
  )
}

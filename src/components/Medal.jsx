import { useId } from 'react'
import { medalFor } from '../lib/titles.js'
import { BrandTrain } from './icons.jsx'

// Dégradé clair → sombre → clair pour l'effet métallique, puis teinte du motif.
const metals = {
  grey: { stops: ['#5C5C5C', '#535353', '#4A4A4A', '#585858'], ink: '#2E2E2E' },
  bronze: { stops: ['#F6CFA8', '#CD8E50', '#8B5429', '#E7B282'], ink: '#5E3517' },
  silver: { stops: ['#FFFFFF', '#F7FAFD', '#C3CBD4', '#FFFFFF'], ink: '#4A515B' },
  gold: { stops: ['#FFF3B8', '#F2C94C', '#B8860B', '#FCE79A'], ink: '#6B4C00' },
  diamond: { stops: ['#F4FCFF', '#BDEBFF', '#74C3E8', '#E3F7FF'], ink: '#1D5D7A' },
}

// Branche de laurier côté gauche : une tige en arc autour de la médaille, des
// feuilles pointues alternées de part et d'autre. Le côté droit en est le miroir.
function Branch({ big, color }) {
  const radius = big ? 45 : 42
  const [start, end] = big ? [100, 244] : [100, 178]
  const count = big ? 9 : 5
  const length = big ? 11 : 9.5
  const point = (deg) => {
    const rad = (deg * Math.PI) / 180
    return [60 + radius * Math.cos(rad), 58 + radius * Math.sin(rad)]
  }
  const [x0, y0] = point(start)
  const [x1, y1] = point(end)
  const leaves = []
  for (let i = 0; i < count; i++) {
    const deg = start + 6 + ((end - start - 6) * i) / (count - 1)
    const [x, y] = point(deg)
    const tilt = deg + 90 + (i % 2 ? -38 : 38)
    leaves.push(
      <path
        key={i}
        d={`M0 0Q${length / 2} -${length / 3.2} ${length} 0Q${length / 2} ${length / 3.2} 0 0Z`}
        transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt.toFixed(1)})`}
        fill={color}
      />,
    )
  }
  return (
    <g>
      <path
        d={`M${x0.toFixed(2)} ${y0.toFixed(2)}A${radius} ${radius} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
      />
      {leaves}
    </g>
  )
}

function Laurels({ size, color }) {
  const big = size === 2
  return (
    <g>
      <Branch big={big} color={color} />
      <g transform="translate(120 0) scale(-1 1)">
        <Branch big={big} color={color} />
      </g>
    </g>
  )
}

export default function Medal({ level }) {
  const id = useId()
  const { metal, laurels } = medalFor(level)
  const { stops, ink } = metals[metal]
  return (
    <svg className="medal" viewBox="0 0 120 120" role="img" aria-label={`Médaille de niveau ${level}`}>
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1">
          {stops.map((color, i) => (
            <stop key={i} offset={[0, 0.45, 0.75, 1][i]} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id={`${id}r`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={stops[2]} />
          <stop offset="1" stopColor={stops[0]} />
        </linearGradient>
      </defs>
      {laurels > 0 && <Laurels size={laurels} color={stops[2]} />}
      <circle cx="60" cy="58" r="34" fill={`url(#${id}m)`} />
      {metal !== 'grey' && (
        <circle cx="60" cy="58" r="27.5" fill="none" stroke={`url(#${id}r)`} strokeWidth="2.5" />
      )}
      {metal === 'silver' && (
        <ellipse
          cx="50"
          cy="42"
          rx="17"
          ry="7"
          transform="rotate(-35 50 42)"
          fill="#FFFFFF"
          opacity="0.75"
        />
      )}
      <g transform="translate(39 37) scale(1.75)">
        <BrandTrain color={ink} window={stops[1]} />
      </g>
      {metal === 'diamond' && (
        <path
          d="M73 33l1.3 3.7L78 38l-3.7 1.3L73 43l-1.3-3.7L68 38l3.7-1.3ZM45 72l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9Z"
          fill="#FFFFFF"
        />
      )}
    </svg>
  )
}

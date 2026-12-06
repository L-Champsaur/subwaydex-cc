import { useId } from 'react'
import { longDate, stampDate, toDate } from '../features/display.js'

// Grain d'encre : le contour du tampon tremble légèrement, comme sur du papier.
function Grain({ id }) {
  return (
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" />
      <feDisplacementMap in="SourceGraphic" scale="1.6" />
    </filter>
  )
}

// Tampon « Visitée » de la fiche : anneau corail, date de la visite au centre.
// `date` : date ISO de la visite, ou null si elle est inconnue.
export default function Stamp({ date: value, animated = false }) {
  const id = useId()
  const date = value && toDate(value) ? value : null
  const label = date ? `Visitée le ${longDate(date)}` : 'Visitée'
  return (
    <svg
      className={animated ? 'stamp is-animated' : 'stamp'}
      viewBox="0 0 140 140"
      role="img"
      aria-label={label}
    >
      <defs>
        <Grain id={`${id}f`} />
        <path id={`${id}a`} d="M20 70a50 50 0 1 1 100 0a50 50 0 1 1-100 0" />
      </defs>
      <g filter={`url(#${id}f)`}>
        <circle cx="70" cy="70" r="65" strokeWidth="3" />
        <circle cx="70" cy="70" r="41" strokeWidth="1.5" />
        <text className="stamp-ring-text" fontSize="12">
          <textPath href={`#${id}a`} textLength="304" lengthAdjust="spacing">
            SUBWAYDEX · VISITÉE · SUBWAYDEX · VISITÉE ·{' '}
          </textPath>
        </text>
        {date && (
          <text className="stamp-date" x="70" y="74" textAnchor="middle" fontSize="14">
            {stampDate(date)}
          </text>
        )}
        <text
          className="stamp-ring-text"
          x="70"
          y={date ? 90 : 74}
          textAnchor="middle"
          fontSize="9"
          letterSpacing="1.4"
        >
          VISITÉE
        </text>
      </g>
    </svg>
  )
}

// Petit tampon des listes et de la carte : anneau corail coché.
export function MiniStamp({ label = 'Visitée' }) {
  return (
    <svg className="mini-stamp" viewBox="0 0 140 140" role="img" aria-label={label}>
      <circle cx="70" cy="70" r="62" strokeWidth="7" />
      <circle cx="70" cy="70" r="44" strokeWidth="3" />
      <path d="M57 71l9 9 18-19" strokeWidth="7" />
    </svg>
  )
}

const STAR =
  '70,4 75.96,13.31 83.72,5.44 87.61,15.79 96.84,9.71 98.5,20.64 108.79,16.6 108.14,27.64 119.05,25.84 116.11,36.5 127.16,37 122.07,46.82 132.77,49.6 125.75,58.15 135.64,63.1 127,70 135.64,76.9 125.75,81.85 132.77,90.4 122.07,93.18 127.16,103 116.11,103.5 119.05,114.16 108.14,112.36 108.79,123.4 98.5,119.36 96.84,130.29 87.61,124.21 83.72,134.56 75.96,126.69 70,136 64.04,126.69 56.28,134.56 52.39,124.21 43.16,130.29 41.5,119.36 31.21,123.4 31.86,112.36 20.95,114.16 23.89,103.5 12.84,103 17.93,93.18 7.23,90.4 14.25,81.85 4.36,76.9 13,70 4.36,63.1 14.25,58.15 7.23,49.6 17.93,46.82 12.84,37 23.89,36.5 20.95,25.84 31.86,27.64 31.21,16.6 41.5,20.64 43.16,9.71 52.39,15.79 56.28,5.44 64.04,13.31'

// Dégradé métallique du doré, plus clair en thème sombre (variables --gold-stop-*).
function GoldGradient({ id }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      {[0, 0.4, 0.7, 1].map((offset, i) => (
        <stop key={i} offset={offset} style={{ stopColor: `var(--gold-stop-${i})` }} />
      ))}
    </linearGradient>
  )
}

// Tampon doré de la fiche : la station tamponnée le jour où elle était station du jour.
export function GoldStamp({ date, animated = false }) {
  const id = useId()
  const label = `Tampon doré, station du jour visitée le ${longDate(date)}`
  return (
    <svg
      className={animated ? 'stamp is-gold is-animated' : 'stamp is-gold'}
      viewBox="0 0 140 140"
      role="img"
      aria-label={label}
    >
      <defs>
        <GoldGradient id={`${id}g`} />
        <Grain id={`${id}f`} />
        <path id={`${id}a`} d="M25 70a45 45 0 1 1 90 0a45 45 0 1 1-90 0" />
      </defs>
      <g filter={`url(#${id}f)`} fill={`url(#${id}g)`} stroke={`url(#${id}g)`}>
        <polygon points={STAR} fill="none" strokeWidth="3" />
        <circle cx="70" cy="70" r="36" fill="none" strokeWidth="1.5" />
        <text className="stamp-ring-text" fontSize="11" stroke="none">
          <textPath href={`#${id}a`} textLength="274" lengthAdjust="spacing">
            STATION DU JOUR · TAMPON DORÉ ·{' '}
          </textPath>
        </text>
        <text className="stamp-date" x="70" y="73" textAnchor="middle" fontSize="13" stroke="none">
          {stampDate(date)}
        </text>
        <text x="70" y="89" textAnchor="middle" fontSize="12" stroke="none">
          ★
        </text>
      </g>
    </svg>
  )
}

// Petit tampon doré (ticket « Station du jour ») : étoile dorée cochée.
export function MiniGoldStamp() {
  const id = useId()
  return (
    <svg className="mini-gold-stamp" viewBox="0 0 140 140" role="img" aria-label="Tampon doré">
      <defs>
        <GoldGradient id={`${id}g`} />
        <Grain id={`${id}f`} />
      </defs>
      <g filter={`url(#${id}f)`} stroke={`url(#${id}g)`}>
        <polygon points={STAR} strokeWidth="5" />
        <circle cx="70" cy="70" r="40" strokeWidth="3" />
        <path d="M57 71l9 9 18-19" strokeWidth="6.5" />
      </g>
    </svg>
  )
}

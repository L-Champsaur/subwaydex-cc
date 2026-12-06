import { useEffect, useRef } from 'react'
import { lineById } from '../data/lines.js'
import { lineSize } from '../features/celebrate.js'
import { confetti } from '../features/confetti.js'
import { lineEnds } from '../features/display.js'
import { medalFor, titles } from '../lib/titles.js'
import LineBadge from './LineBadge.jsx'
import Medal from './Medal.jsx'

const metalNames = { bronze: 'de bronze', silver: 'd’argent', gold: 'd’or', diamond: 'de diamant' }

// Gerbe de confettis : chaque pièce jaillit puis tombe en tournant.
function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {confetti.map(([dx, dy, width, height, color, delay, fx, rotate, fall], i) => (
        <span
          key={i}
          style={{
            '--dx': `${dx}px`,
            '--dy': `${dy}px`,
            left: -Math.floor(width / 2),
            top: -Math.floor(height / 2),
            animationDelay: `${delay}s`,
          }}
        >
          <span
            style={{
              width,
              height,
              borderRadius: width === height ? '50%' : 2,
              background: color,
              '--fx': `${fx}px`,
              '--r': `${rotate}deg`,
              animationDuration: `${fall}s`,
              animationDelay: `${delay + 0.3}s`,
            }}
          />
        </span>
      ))}
    </div>
  )
}

function medalText(level) {
  const { metal } = medalFor(level)
  const previous = medalFor(level - 1).metal
  return level === 1 || metal !== previous
    ? `Médaille ${metalNames[metal]} débloquée.`
    : 'Nouveau laurier sur votre médaille.'
}

function LevelUp({ level, count }) {
  const stamped = count ?? titles[level].from
  return (
    <>
      <div className="celebration-hero is-level">
        <div className="celebration-rays" aria-hidden="true" />
        <div className="celebration-medal">
          <Medal level={level} />
        </div>
      </div>
      <p className="celebration-eyebrow">Niveau supérieur !</p>
      <h1 id="celebration-title">{titles[level].name}</h1>
      <p className="celebration-text">
        {stamped} station{stamped > 1 ? 's' : ''} tamponnée{stamped > 1 ? 's' : ''}.{' '}
        {medalText(level)}
      </p>
    </>
  )
}

function LineComplete({ id }) {
  const [from, to] = lineEnds(id)
  return (
    <>
      <div className="celebration-hero is-line" style={{ '--line': lineById[id].color }}>
        <div className="celebration-ring">
          <div>
            <LineBadge id={id} size={96} />
          </div>
        </div>
        <span className="celebration-complete">Complète</span>
      </div>
      <p className="celebration-eyebrow is-line">Ligne terminée</p>
      <h1 id="celebration-title">Ligne {id} complète !</h1>
      <p className="celebration-text">
        Les {lineSize(id)} stations de {from} à {to} sont dans votre collection.
      </p>
    </>
  )
}

// Écran plein de célébration, par-dessus l'app : niveau supérieur ou ligne complète.
export default function Celebration({ item, onContinue }) {
  const button = useRef(null)
  useEffect(() => {
    button.current?.focus({ preventScroll: true })
  }, [item])
  return (
    <div
      className={`celebration is-${item.kind}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
    >
      <div className="celebration-body">
        {item.kind === 'level' ? <LevelUp {...item} /> : <LineComplete {...item} />}
        <button ref={button} type="button" className="button-primary" onClick={onContinue}>
          Continuer
        </button>
      </div>
      <Confetti />
    </div>
  )
}

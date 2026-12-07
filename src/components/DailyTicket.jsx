import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { anecdotes } from '../data/anecdotes.js'
import { stationById } from '../data/stations.js'
import { dailyStationId, isGolden, useDailyFold, useParisDay } from '../features/daily.js'
import { shortDate } from '../features/display.js'
import { formatNumber } from '../lib/numbers.js'
import { checkIcon } from './icons.jsx'
import LineBadge from './LineBadge.jsx'
import { MiniGoldStamp } from './Stamp.jsx'

const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'

// Passage à l'état « fait » sous nos yeux : la hauteur glisse de l'ancien ticket au
// ticket compact. Le tampon s'obtient souvent depuis la fiche, pendant que le ticket
// est caché dessous : l'animation attend alors qu'il redevienne visible (`shown`).
function useDoneTransition(done, shown) {
  const ticket = useRef(null)
  const height = useRef(0)
  const was = useRef(done)
  const from = useRef(null)
  const [celebrating, setCelebrating] = useState(false)

  // À chaque rendu : hauteur actuelle, et celle d'avant si l'état vient de changer.
  useLayoutEffect(() => {
    const previous = height.current
    height.current = ticket.current.offsetHeight
    if (was.current === done) return
    was.current = done
    from.current = done ? previous : null
  })

  useLayoutEffect(() => {
    if (!shown || from.current === null) return
    const start = from.current
    from.current = null
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setCelebrating(true)
    if (start && start !== height.current) {
      ticket.current.animate([{ height: `${start}px` }, { height: `${height.current}px` }], {
        duration: 520,
        easing: EASING,
      })
    }
  }, [shown, done])

  useEffect(() => {
    if (!celebrating) return
    const timer = setTimeout(() => setCelebrating(false), 1200)
    return () => clearTimeout(timer)
  }, [celebrating])

  return [ticket, celebrating]
}

// Ticket « Station du jour » en haut d'Explorer : une station et son anecdote.
// La tamponner aujourd'hui (heure de Paris) donne le tampon doré ; le ticket passe
// alors dans un état « fait » compact, jusqu'au lendemain. Rien de plus n'est
// enregistré : l'état se déduit de la date de visite, conservée localement.
export default function DailyTicket({ visitedAt, tab, shown = true }) {
  const day = useParisDay()
  const [folded, setFolded] = useDailyFold(day)
  const station = stationById[dailyStationId(day)]
  const visited = visitedAt[station.id]
  const done = isGolden(station.id, visited)
  const [ticket, celebrating] = useDoneTransition(done, shown)
  const footer = visited ? 'Déjà dans votre collection' : 'Tamponnez-la aujourd’hui : tampon doré'
  const href = `#/${tab}/${station.id}`
  if (done) {
    return (
      <div ref={ticket} className={celebrating ? 'daily-ticket is-done is-celebrating' : 'daily-ticket is-done'}>
        <a className="daily-ticket-link" href={href}>
          <span className="daily-ticket-check" aria-hidden="true">
            <svg viewBox="0 0 24 24">{checkIcon}</svg>
          </span>
          <span className="daily-ticket-done-text">
            <span className="daily-ticket-done-title">Station du jour visitée</span>
            <span className="daily-ticket-done-name">
              {station.name}
              {station.lines.map((id) => (
                <LineBadge key={id} id={id} size={16} />
              ))}
            </span>
          </span>
        </a>
      </div>
    )
  }
  // Le corps ouvre toujours la station ; seul le chevron replie ou déplie.
  const toggle = (
    <button
      type="button"
      className="daily-ticket-fold"
      aria-label={folded ? 'Déplier la station du jour' : 'Replier la station du jour'}
      aria-expanded={!folded}
      onClick={() => setFolded(!folded)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={folded ? 'm5 9 7 7 7-7' : 'm5 15 7-7 7 7'} />
      </svg>
    </button>
  )
  if (folded) {
    return (
      <div ref={ticket} className="daily-ticket is-folded">
        <a className="daily-ticket-link" href={href}>
          <span className="daily-ticket-label">Station du jour</span>
          {station.lines.map((id) => (
            <LineBadge key={id} id={id} size={16} />
          ))}
          <span className="daily-ticket-folded-name">{station.name}</span>
        </a>
        {toggle}
      </div>
    )
  }
  return (
    <div ref={ticket} className="daily-ticket">
      <a className="daily-ticket-link" href={href}>
        <div className="daily-ticket-body">
          <p className="daily-ticket-top">
            <span>Station du jour</span>
            <span>{shortDate(`${day}T12:00:00Z`)}</span>
          </p>
          <p className="daily-ticket-title">
            <span className="daily-ticket-name">{station.name}</span>
            {station.lines.map((id) => (
              <LineBadge key={id} id={id} size={24} />
            ))}
            <span className="daily-ticket-number">{formatNumber(station.id)}</span>
          </p>
          <p className="daily-ticket-text">{anecdotes[station.id]}</p>
        </div>
        <div className="daily-ticket-perforation" aria-hidden="true" />
        <p className="daily-ticket-footer">
          <span>{footer}</span>
          <MiniGoldStamp />
        </p>
      </a>
      {toggle}
    </div>
  )
}

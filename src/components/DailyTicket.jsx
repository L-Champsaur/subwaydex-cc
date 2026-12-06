import { anecdotes } from '../data/anecdotes.js'
import { stationById } from '../data/stations.js'
import { dailyStationId, isGolden, useParisDay } from '../features/daily.js'
import { shortDate } from '../features/display.js'
import { formatNumber } from '../lib/numbers.js'
import LineBadge from './LineBadge.jsx'
import { MiniGoldStamp } from './Stamp.jsx'

// Ticket « Station du jour » en haut d'Explorer : une station et son anecdote.
// La tamponner aujourd'hui (heure de Paris) donne le tampon doré.
export default function DailyTicket({ visitedAt, tab }) {
  const day = useParisDay()
  const station = stationById[dailyStationId(day)]
  const visited = visitedAt[station.id]
  const footer = !visited
    ? 'Tamponnez-la aujourd’hui : tampon doré'
    : isGolden(station.id, visited)
      ? 'Tampon doré obtenu aujourd’hui'
      : 'Déjà dans votre collection'
  return (
    <a className="daily-ticket" href={`#/${tab}/${station.id}`}>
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
  )
}

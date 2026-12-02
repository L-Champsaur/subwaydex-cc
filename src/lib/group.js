import { lines } from '../data/lines.js'
import { lineSegments } from './lineOrder.js'
import { collectionNumber } from './numbers.js'
import { normalize } from './search.js'

export const sorts = [
  { id: 'alpha', label: 'Par ordre alphabétique' },
  { id: 'line', label: 'Par ligne de métro' },
  { id: 'number', label: 'Par numéro de station' },
]

// Attend des stations déjà triées par ordre alphabétique, comme dans stations.js.
// Par ligne, une station figure dans chacune de ses lignes, dans l'ordre de passage
// des rames d'un terminus à l'autre ; une branche ou une boucle forme un groupe à
// part, avec sa légende (`caption`). Si une ligne est filtrée, seuls les groupes
// de cette ligne sont affichés.
export function groupStations(stations, { sort, line }) {
  // Par numéro : ordre d'ouverture, par tranches de 50 (#1 – #50, #51 – #100…).
  if (sort === 'number') {
    const groups = new Map()
    const ordered = [...stations].sort((a, b) => collectionNumber(a.id) - collectionNumber(b.id))
    for (const station of ordered) {
      const start = Math.floor((collectionNumber(station.id) - 1) / 50) * 50 + 1
      groups.set(start, [...(groups.get(start) ?? []), station])
    }
    return [...groups].map(([start, members]) => ({
      id: String(start),
      title: `#${start} – #${Math.min(start + 49, 321)}`,
      stations: members,
    }))
  }

  if (sort === 'alpha') {
    const groups = new Map()
    for (const station of stations) {
      const letter = normalize(station.name[0]).toUpperCase()
      groups.set(letter, [...(groups.get(letter) ?? []), station])
    }
    return [...groups].map(([letter, members]) => ({
      id: letter,
      title: letter,
      stations: members,
    }))
  }

  const byId = new Map(stations.map((station) => [station.id, station]))
  return lines
    .filter(({ id }) => line === null || id === line)
    .flatMap(({ id }) =>
      lineSegments[id].map(({ caption, ids }, index) => ({
        id: `${id}-${index}`,
        title: `Ligne ${id}`,
        caption,
        stations: ids.map((stationId) => byId.get(stationId)).filter(Boolean),
      })),
    )
    .filter((group) => group.stations.length > 0)
}

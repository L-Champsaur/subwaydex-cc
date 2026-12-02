import { lines } from '../data/lines.js'
import { collectionNumber } from './numbers.js'
import { normalize } from './search.js'

export const sorts = [
  { id: 'alpha', label: 'Par ordre alphabétique' },
  { id: 'line', label: 'Par ligne de métro' },
  { id: 'number', label: 'Par numéro de station' },
]

// Attend des stations déjà triées par ordre alphabétique, comme dans stations.js.
// Par ligne, une station figure dans chacune de ses lignes ; si une ligne est
// filtrée, seul le groupe de cette ligne est affiché.
export function groupStations(stations, { sort, line }) {
  // Par numéro : ordre d'ouverture, regroupé par décennie d'ouverture.
  if (sort === 'number') {
    const groups = new Map()
    const ordered = [...stations].sort((a, b) => collectionNumber(a.id) - collectionNumber(b.id))
    for (const station of ordered) {
      const decade = `${station.opened.slice(0, 3)}0`
      groups.set(decade, [...(groups.get(decade) ?? []), station])
    }
    return [...groups].map(([decade, members]) => ({
      id: decade,
      title: `Ouvertes dans les années ${decade}`,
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

  return lines
    .filter(({ id }) => line === null || id === line)
    .map(({ id }) => ({
      id,
      title: `Ligne ${id}`,
      stations: stations.filter((station) => station.lines.includes(id)),
    }))
    .filter((group) => group.stations.length > 0)
}

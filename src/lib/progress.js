import { lines } from '../data/lines.js'
import { stations } from '../data/stations.js'

function measure(members, visited) {
  const done = members.filter(({ id }) => visited.includes(id)).length
  return { done, total: members.length, percent: (done / members.length) * 100 }
}

export const networkProgress = (visited) => measure(stations, visited)

export const lineProgress = (visited) =>
  lines.map(({ id, color }) => ({
    id,
    color,
    ...measure(
      stations.filter((station) => station.lines.includes(id)),
      visited,
    ),
  }))

// Une décimale : une seule station visitée ne représente que 0,3 % du réseau.
export const formatPercent = (value) =>
  `${value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`

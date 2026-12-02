import { lines } from '../data/lines.js'
import { stations } from '../data/stations.js'

// Numéro de collection : ordre d'ouverture historique. À date égale, ordre des
// lignes (première ligne desservie), puis ordre alphabétique.
const lineRank = Object.fromEntries(lines.map(({ id }, index) => [id, index]))
const firstLine = (station) => Math.min(...station.lines.map((id) => lineRank[id]))

export const stationsByNumber = [...stations].sort(
  (a, b) =>
    a.opened.localeCompare(b.opened) ||
    firstLine(a) - firstLine(b) ||
    a.name.localeCompare(b.name, 'fr'),
)

const numberById = Object.fromEntries(stationsByNumber.map(({ id }, index) => [id, index + 1]))

export const collectionNumber = (id) => numberById[id]

export const formatNumber = (id) => `N° ${String(numberById[id]).padStart(3, '0')}`

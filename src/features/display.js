// Petites fonctions d'affichage du design system « Carnet de tampons ».
// Les dates sont lues à l'heure de Paris, où se trouve le métro.
import { lineSegments } from '../lib/lineOrder.js'
import { stationById } from '../data/stations.js'

// Couleur du numéro sur la pastille d'une ligne (blanc sur les couleurs foncées).
const ON_DARK = new Set(['2', '3', '4', '11', '12', '14'])
export const lineTextColor = (id) => (ON_DARK.has(id) ? '#FFFFFF' : '#1A140F')

const TIME_ZONE = 'Europe/Paris'

const parts = (date, options) =>
  Object.fromEntries(
    new Intl.DateTimeFormat('fr-FR', { timeZone: TIME_ZONE, ...options })
      .formatToParts(date)
      .map(({ type, value }) => [type, value]),
  )

// Jour à Paris, '2026-12-06' : sert à comparer deux dates « au jour près ».
export function parisDay(date = new Date()) {
  const { year, month, day } = parts(date, { year: 'numeric', month: '2-digit', day: '2-digit' })
  return `${year}-${month}-${day}`
}

// Date imprimée dans le tampon : '06-12-26'.
export function stampDate(iso) {
  const { year, month, day } = parts(new Date(iso), { year: '2-digit', month: '2-digit', day: '2-digit' })
  return `${day}-${month}-${year}`
}

// Date courte des listes : '6 déc.', '1er nov.'.
export function shortDate(date) {
  const text = new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: TIME_ZONE })
  return text.replace(/^1 /, '1er ')
}

// Date complète, pour les lecteurs d'écran : '6 décembre 2026'.
export function longDate(date) {
  const text = new Date(date).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TIME_ZONE,
  })
  return text.replace(/^1 /, '1er ')
}

// Terminus de la ligne : 'La Défense → Château de Vincennes'.
export function lineTermini(id) {
  const [{ ids }] = lineSegments[id]
  return `${stationById[ids[0]].name} → ${stationById[ids.at(-1)].name}`
}

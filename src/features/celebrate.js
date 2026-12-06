// Moments forts après un tampon : ligne complète, niveau supérieur.
// Calculés en comparant les stations tamponnées avant et après le tampon.
import { lines } from '../data/lines.js'
import { stations } from '../data/stations.js'
import { titleFor } from '../lib/titles.js'

const membersOf = (id) => stations.filter((station) => station.lines.includes(id))

// Lignes complétées par ce tampon, puis niveau gagné. L'ordre est celui d'affichage :
// la ligne d'abord, le niveau (le plus important) en dernier.
export function celebrationsFor(before, after) {
  const items = []
  for (const { id } of lines) {
    const members = membersOf(id)
    const complete = (list) => members.every((station) => list.includes(station.id))
    if (complete(after) && !complete(before)) items.push({ kind: 'line', id })
  }
  const from = titleFor(before.length).current.level
  const to = titleFor(after.length).current.level
  if (to > from) items.push({ kind: 'level', level: to, count: after.length })
  return items
}

// Démo : ?demo=niveau (ou niveau-4) et ?demo=ligne-3bis rejouent un écran de
// célébration à l'ouverture, sans rien enregistrer.
export function demoCelebration() {
  const demo = new URLSearchParams(window.location.search).get('demo') ?? ''
  const level = /^niveau(?:-(\d+))?$/.exec(demo)
  if (level) {
    const value = Math.min(10, Math.max(1, Number(level[1] ?? 1)))
    return { kind: 'level', level: value, count: null }
  }
  const line = /^ligne-(\w+)$/.exec(demo)
  if (line && lines.some(({ id }) => id === line[1])) return { kind: 'line', id: line[1] }
  return null
}

export const lineSize = (id) => membersOf(id).length

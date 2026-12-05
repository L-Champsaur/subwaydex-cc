import { lines } from '../data/lines.js'
// Stations voisines sur chaque ligne : la source de mapData.lineEdges, sans
// les tracés (13 kB au lieu des 300 kB de la carte, chargée à la demande).
import adjacency from '../../scripts/line-adjacency.json'
import { stationById } from '../data/stations.js'

// Parcours de chaque ligne, d'un terminus à l'autre, comme sur les plans de ligne.
// Un parcours passe par ses étapes dans l'ordre (plus court chemin entre deux étapes,
// sur les tronçons de la ligne). Les fourches et les boucles ajoutent un second
// parcours, dont seules les stations pas encore rencontrées sont retenues.
const routes = {
  1: [{ stops: ['la-defense', 'chateau-de-vincennes'] }],
  2: [{ stops: ['porte-dauphine', 'nation'] }],
  3: [{ stops: ['pont-de-levallois-becon', 'gallieni'] }],
  '3bis': [{ stops: ['gambetta', 'porte-des-lilas'] }],
  4: [{ stops: ['porte-de-clignancourt', 'bagneux-lucie-aubrac'] }],
  5: [{ stops: ['bobigny-pablo-picasso', 'place-d-italie'] }],
  6: [{ stops: ['nation', 'charles-de-gaulle-etoile'] }],
  7: [
    { stops: ['la-courneuve-8-mai-1945', 'villejuif-louis-aragon'] },
    { stops: ['maison-blanche', 'mairie-d-ivry'], caption: 'Branche Mairie d’Ivry' },
  ],
  // Boucle à sens unique : Botzaris, Place des Fêtes, Pré-Saint-Gervais, Danube.
  '7bis': [
    { stops: ['louis-blanc', 'place-des-fetes', 'pre-saint-gervais'] },
    { stops: ['pre-saint-gervais', 'danube', 'botzaris'], caption: 'Direction Louis Blanc uniquement' },
  ],
  8: [{ stops: ['balard', 'pointe-du-lac'] }],
  9: [{ stops: ['pont-de-sevres', 'mairie-de-montreuil'] }],
  // Boucle d'Auteuil : vers Austerlitz par Mirabeau, vers Boulogne par Église d'Auteuil.
  10: [
    { stops: ['boulogne-pont-de-saint-cloud', 'michel-ange-molitor', 'gare-d-austerlitz'] },
    {
      stops: ['javel-andre-citroen', 'eglise-d-auteuil', 'boulogne-jean-jaures'],
      caption: 'Direction Boulogne uniquement',
    },
  ],
  11: [{ stops: ['chatelet', 'rosny-bois-perrier'] }],
  12: [{ stops: ['mairie-d-aubervilliers', 'mairie-d-issy'] }],
  13: [
    { stops: ['chatillon-montrouge', 'saint-denis-universite'] },
    { stops: ['la-fourche', 'les-courtilles'], caption: 'Branche Les Courtilles' },
  ],
  14: [{ stops: ['saint-denis-pleyel', 'aeroport-d-orly'] }],
}

function shortestPath(neighbors, from, to) {
  const previous = new Map([[from, null]])
  const queue = [from]
  while (queue.length > 0) {
    const current = queue.shift()
    if (current === to) break
    for (const next of neighbors.get(current) ?? []) {
      if (previous.has(next)) continue
      previous.set(next, current)
      queue.push(next)
    }
  }
  if (!previous.has(to)) throw new Error(`Pas de chemin de ${from} à ${to}`)
  const path = []
  for (let id = to; id !== null; id = previous.get(id)) path.unshift(id)
  return path
}

function segmentsFor(lineId) {
  const neighbors = new Map()
  for (const [a, b] of adjacency[lineId]) {
    neighbors.set(a, [...(neighbors.get(a) ?? []), b])
    neighbors.set(b, [...(neighbors.get(b) ?? []), a])
  }
  const seen = new Set()
  return routes[lineId].map(({ stops, caption }) => {
    const ids = []
    for (let i = 1; i < stops.length; i++) {
      for (const id of shortestPath(neighbors, stops[i - 1], stops[i])) {
        if (seen.has(id)) continue
        seen.add(id)
        ids.push(id)
      }
    }
    const from = stationById[stops[0]].name
    const to = stationById[stops.at(-1)].name
    return { caption: caption ?? `${from} → ${to}`, ids }
  })
}

// Pour chaque ligne : ses tronçons, dans l'ordre de passage des rames.
// { '7': [{ caption, ids: [...] }, …], … }
export const lineSegments = Object.fromEntries(lines.map(({ id }) => [id, segmentsFor(id)]))

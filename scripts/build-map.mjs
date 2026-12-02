// Prépare les fonds de la carte schématique : télécharge les données ouvertes,
// les projette en mètres, les simplifie et écrit src/data/map.js.
// Usage : node scripts/build-map.mjs [dossier de cache]
// scripts/line-adjacency.json : stations voisines sur chaque ligne, relevées dans les
// infobox Wikipédia (« station précédente / suivante »), boucle d'Auteuil complétée.
// Sources (licence ODbL) : Île-de-France Mobilités (tracés des lignes),
// Ville de Paris (arrondissements), contributeurs OpenStreetMap (Seine, périphérique,
// grands axes, parcs).
import fs from 'node:fs'
import path from 'node:path'
import { project } from '../src/lib/projection.js'
import { stations } from '../src/data/stations.js'

const cache = process.argv[2] ?? path.join(import.meta.dirname, '.map-cache')
fs.mkdirSync(cache, { recursive: true })

async function cached(name, url, options) {
  const file = path.join(cache, name)
  if (!fs.existsSync(file)) {
    const response = await fetch(url, options)
    if (!response.ok) throw new Error(`${url} : ${response.status}`)
    fs.writeFileSync(file, await response.text())
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

const overpass = (query) => ({
  method: 'POST',
  headers: { 'User-Agent': 'station-map-builder/1.0', 'Content-Type': 'application/x-www-form-urlencoded' },
  body: `data=${encodeURIComponent(query)}`,
})

const traces = await cached(
  'traces.json',
  'https://data.iledefrance-mobilites.fr/api/explore/v2.1/catalog/datasets/traces-du-reseau-ferre-idf/exports/geojson?where=' +
    encodeURIComponent("mode='METRO'"),
)
const districts = await cached(
  'arrondissements.json',
  'https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/arrondissements/exports/geojson',
)
const seine = await cached(
  'seine.json',
  'https://overpass-api.de/api/interpreter',
  overpass('[out:json][timeout:90];way["waterway"="river"]["name"="La Seine"](48.70,2.12,48.99,2.60);out geom;'),
)
const ring = await cached(
  'peripherique.json',
  'https://overpass-api.de/api/interpreter',
  overpass(
    '[out:json][timeout:90];way["highway"="trunk"]["name"="Boulevard Périphérique Intérieur"](48.80,2.20,48.92,2.45);out geom;',
  ),
)

// Détails : grands axes (routes principales) et grands espaces verts de Paris.
const streets = await cached(
  'rues.json',
  'https://overpass-api.de/api/interpreter',
  overpass('[out:json][timeout:120];way["highway"~"^(trunk|primary)$"](48.815,2.25,48.905,2.42);out geom;'),
)
// Rues secondaires, affichées seulement en zoomant.
const minorStreets = await cached(
  'petites-rues.json',
  'https://overpass-api.de/api/interpreter',
  overpass('[out:json][timeout:180];way["highway"~"^(secondary|tertiary)$"](48.815,2.25,48.905,2.42);out geom;'),
)
// Rues résidentielles nommées : seulement les tronçons d'au moins 200 m (les plus
// visibles), affichées au zoom maximal.
const residential = await cached(
  'rues-residentielles.json',
  'https://overpass-api.de/api/interpreter',
  overpass(
    '[out:json][timeout:180];way["highway"~"^(residential|unclassified|living_street)$"]["name"](48.815,2.25,48.905,2.42);out geom;',
  ),
)
const PARKS = [
  'Bois de Boulogne',
  'Bois de Vincennes',
  'Parc des Buttes-Chaumont',
  'Jardin du Luxembourg',
  'Jardin des Tuileries',
  'Parc Montsouris',
  'Parc de la Villette',
  'Champ-de-Mars',
  'Jardin des Plantes',
  'Parc Monceau',
  'Parc André-Citroën',
  'Parc de Bercy',
  'Cimetière du Père-Lachaise',
  'Cimetière du Montparnasse',
  'Cimetière de Montmartre',
]
const parks = await cached(
  'parcs.json',
  'https://overpass-api.de/api/interpreter',
  overpass(
    `[out:json][timeout:120];(wr["name"~"^(${PARKS.join('|')})$"]["leisure"](48.80,2.20,48.92,2.47);wr["name"~"^(${PARKS.join('|')})$"]["landuse"](48.80,2.20,48.92,2.47););out geom;`,
  ),
)

// Douglas-Peucker sur des points projetés.
function simplify(points, tolerance) {
  if (points.length < 3) return points
  const [ax, ay] = points[0]
  const [bx, by] = points.at(-1)
  const length = Math.hypot(bx - ax, by - ay) || 1
  let farthest = 0
  let index = 0
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i]
    const distance = Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / length
    if (distance > farthest) {
      farthest = distance
      index = i
    }
  }
  if (farthest <= tolerance) return [points[0], points.at(-1)]
  return [
    ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(index), tolerance),
  ]
}

const toPoints = (coordinates) => coordinates.map(([lng, lat]) => project(lat, lng))
// Contour fermé : simplifié en deux moitiés (sinon les extrémités confondues
// rendent la distance au segment indéfinie).
const simplifyRing = (points, tolerance) => {
  const half = Math.floor(points.length / 2)
  return [
    ...simplify(points.slice(0, half + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(half), tolerance),
  ]
}

const toPath = (parts, tolerance, close = false) =>
  parts
    .map((points) => (close ? simplifyRing(points, tolerance) : simplify(points, tolerance)))
    .filter((points) => points.length > 1)
    .map((points) => `M${points.map(([x, y]) => `${x} ${y}`).join('L')}${close ? 'Z' : ''}`)
    .join('')

// Tracés : une liste de segments par ligne (hors ligne 18, pas encore ouverte).
const lineParts = {}
for (const { properties, geometry } of traces.features) {
  const id = properties.indice_lig
  if (id === '18') continue
  const lines = geometry.type === 'LineString' ? [geometry.coordinates] : geometry.coordinates
  for (const line of lines) (lineParts[id] ??= []).push(toPoints(line))
}
// Raccords : une grande correspondance est placée à la moyenne de ses quais, parfois
// à plus de 100 m du tracé d'une de ses lignes. Plutôt que de déplacer la station
// (commune à plusieurs lignes), on fait passer la ligne par elle : un court segment
// relie le point du tracé le plus proche au point de la station.
const CONNECT = 15 // mètres
const connectors = {}
for (const station of stations) {
  const xy = project(station.lat, station.lng)
  for (const id of station.lines) {
    let best = null
    let distance = Infinity
    for (const part of lineParts[id] ?? [])
      for (const point of part) {
        const d = Math.hypot(point[0] - xy[0], point[1] - xy[1])
        if (d < distance) [best, distance] = [point, d]
      }
    if (best && distance > CONNECT) (connectors[id] ??= []).push([best, xy])
  }
}
const lines = Object.fromEntries(
  Object.entries(lineParts).map(([id, parts]) => [id, toPath([...parts, ...(connectors[id] ?? [])], 6)]),
)

const districtShapes = districts.features
  .map(({ properties, geometry }) => {
    const rings = geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat()
    const [lat, lng] = [properties.geom_x_y.lat, properties.geom_x_y.lon]
    return { n: properties.c_ar, d: toPath(rings.map(toPoints), 10, true), label: project(lat, lng) }
  })
  .sort((a, b) => a.n - b.n)

const fromOsm = (data, tolerance) =>
  toPath(
    data.elements.map((way) => way.geometry.map(({ lat, lon }) => project(lat, lon))),
    tolerance,
  )

// Cadre : toutes les stations, avec une marge.
const xy = stations.map(({ lat, lng }) => project(lat, lng))
const margin = 1500
const bounds = {
  minX: Math.min(...xy.map(([x]) => x)) - margin,
  maxX: Math.max(...xy.map(([x]) => x)) + margin,
  minY: Math.min(...xy.map(([, y]) => y)) - margin,
  maxY: Math.max(...xy.map(([, y]) => y)) + margin,
}
const paris = districtShapes.flatMap(({ d }) => [...d.matchAll(/(-?\d+) (-?\d+)/g)].map((m) => [+m[1], +m[2]]))
const parisBounds = {
  minX: Math.min(...paris.map(([x]) => x)),
  maxX: Math.max(...paris.map(([x]) => x)),
  minY: Math.min(...paris.map(([, y]) => y)),
  maxY: Math.max(...paris.map(([, y]) => y)),
}

// Parcs : contours extérieurs (chemins fermés ou membres « outer » des relations).
const parkRings = parks.elements.flatMap((element) =>
  element.type === 'way'
    ? [element.geometry]
    : (element.members ?? []).filter((m) => m.role === 'outer' && m.geometry).map((m) => m.geometry),
)

// Portions de tracé entre deux stations voisines : elles se colorent sur la carte
// quand la partie de ligne est découverte. On prend, sur le segment de tracé qui
// passe près des deux stations, la partie comprise entre elles ; à défaut, un trait
// droit.
const adjacency = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'line-adjacency.json'), 'utf8'))
const stationXY = Object.fromEntries(stations.map((s) => [s.id, project(s.lat, s.lng)]))
const nearest = (part, [x, y]) => {
  let best = { index: -1, distance: Infinity }
  part.forEach(([px, py], index) => {
    const distance = Math.hypot(px - x, py - y)
    if (distance < best.distance) best = { index, distance }
  })
  return best
}
let straight = 0
const lineEdges = Object.fromEntries(
  Object.entries(adjacency).map(([id, pairs]) => [
    id,
    pairs.map(([a, b]) => {
      let slice = null
      let score = 250 // mètres : au-delà, le segment de tracé ne relie pas ces deux stations
      for (const part of lineParts[id] ?? []) {
        const na = nearest(part, stationXY[a])
        const nb = nearest(part, stationXY[b])
        const worst = Math.max(na.distance, nb.distance)
        if (worst < score && na.index !== nb.index) {
          score = worst
          const [from, to] = na.index < nb.index ? [na.index, nb.index] : [nb.index, na.index]
          slice = part.slice(from, to + 1)
        }
      }
      if (!slice) {
        straight++
        slice = [stationXY[a], stationXY[b]]
      }
      // La portion part du point de la station et y arrive (voir les raccords plus bas).
      const [first, last] = [slice[0], slice.at(-1)]
      const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
      const [start, end] =
        near(first, stationXY[a]) + near(last, stationXY[b]) <= near(first, stationXY[b]) + near(last, stationXY[a])
          ? [stationXY[a], stationXY[b]]
          : [stationXY[b], stationXY[a]]
      return [a, b, toPath([[start, ...slice, end]], 6)]
    }),
  ]),
)

const data = {
  bounds,
  lineEdges,
  parks: toPath(parkRings.map((ring) => ring.map(({ lat, lon }) => project(lat, lon))), 15, true),
  streets: fromOsm(streets, 12),
  minorStreets: fromOsm(minorStreets, 15),
  smallStreets: toPath(
    residential.elements
      .map((way) => way.geometry.map(({ lat, lon }) => project(lat, lon)))
      .filter((points) => {
        let length = 0
        for (let i = 1; i < points.length; i++)
          length += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])
        return length >= 200
      }),
    20,
  ),
  parisBounds,
  seine: fromOsm(seine, 12),
  peripherique: fromOsm(ring, 10),
  arrondissements: districtShapes,
  lines,
}

fs.writeFileSync(
  path.join(import.meta.dirname, '../src/data/map.js'),
  `// Fichier généré par scripts/build-map.mjs : ne pas modifier à la main.
// Coordonnées en mètres depuis le centre de Paris (voir src/lib/projection.js).
// Données sous licence ODbL : © Île-de-France Mobilités (tracés des lignes),
// © Ville de Paris (arrondissements), © contributeurs OpenStreetMap (Seine,
// boulevard périphérique, grands axes, parcs). Ce fichier, base de données dérivée, est lui aussi
// diffusé sous licence ODbL (https://opendatacommons.org/licenses/odbl/).
export const mapData = ${JSON.stringify(data)}
`,
)

// Contrôle : chaque station doit être proche du tracé de chacune de ses lignes.
const far = []
for (const station of stations) {
  const [sx, sy] = project(station.lat, station.lng)
  for (const id of station.lines) {
    let best = Infinity
    for (const part of lineParts[id] ?? [])
      for (const [x, y] of part) best = Math.min(best, Math.hypot(x - sx, y - sy))
    if (best > 150) far.push(`${station.name} (${id}) : ${Math.round(best)} m`)
  }
}
console.log(
  `map.js : ${Math.round(fs.statSync(path.join(import.meta.dirname, '../src/data/map.js')).size / 1024)} Ko,`,
  `${Object.keys(lines).length} lignes, ${districtShapes.length} arrondissements`,
)
console.log(`Liens entre stations : ${Object.values(lineEdges).flat().length}, dont ${straight} en trait droit`)
console.log(far.length ? `Stations loin de leur tracé :\n${far.join('\n')}` : 'Toutes les stations sont sur leur tracé.')

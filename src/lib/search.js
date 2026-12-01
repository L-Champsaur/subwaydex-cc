// Ignore casse et accents ; l'apostrophe typographique vaut l'apostrophe droite.
export function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/’/g, "'")
    .toLowerCase()
}

export function filterStations(stations, { query, line }) {
  const needle = normalize(query)
  return stations.filter(
    (station) =>
      normalize(station.name).includes(needle) &&
      (line === null || station.lines.includes(line)),
  )
}

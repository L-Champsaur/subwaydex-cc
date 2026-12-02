// Projection simple, suffisante à l'échelle de Paris : des mètres comptés depuis
// le centre de Paris (x vers l'est, y vers le sud, comme dans un SVG).
const LAT0 = 48.8566
const LNG0 = 2.3522
const M_PER_DEG_LAT = 110574
const M_PER_DEG_LNG = 111320 * Math.cos((LAT0 * Math.PI) / 180)

export function project(lat, lng) {
  return [Math.round((lng - LNG0) * M_PER_DEG_LNG), Math.round((LAT0 - lat) * M_PER_DEG_LAT)]
}

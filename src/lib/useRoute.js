import { useEffect, useState } from 'react'
import { stationById } from '../data/stations.js'

// Adresses : #/explorer pour un onglet, #/explorer/chatelet pour une fiche
// ouverte depuis cet onglet.
function parse(tabs) {
  const [tab, id] = window.location.hash.replace(/^#\//, '').split('/')
  if (!tabs.includes(tab)) return { tab: tabs[0], station: null }
  return { tab, station: Object.hasOwn(stationById, id) ? stationById[id] : null }
}

export function useRoute(tabs) {
  const [route, setRoute] = useState(() => parse(tabs))

  useEffect(() => {
    const update = () => setRoute(parse(tabs))
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [tabs])

  return route
}

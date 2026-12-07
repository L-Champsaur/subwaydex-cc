import { useEffect, useRef, useState } from 'react'
import { stationById } from '../data/stations.js'
import { routeTransition, transition } from './motion.js'

// Adresses : #/explorer pour un onglet, #/explorer/chatelet pour une fiche
// ouverte depuis cet onglet.
function parse(tabs) {
  const [tab, id] = window.location.hash.replace(/^#\//, '').split('/')
  if (!tabs.includes(tab)) return { tab: tabs[0], station: null }
  return { tab, station: Object.hasOwn(stationById, id) ? stationById[id] : null }
}

// Chaque changement d'adresse passe par une transition de vue (voir motion.js),
// sauf si le navigateur vient d'animer lui-même le retour (geste de balayage).
export function useRoute(tabs) {
  const [route, setRoute] = useState(() => parse(tabs))
  const shown = useRef(route)

  useEffect(() => {
    let native = false
    const onPop = (event) => {
      native = event.hasUAVisualTransition === true
    }
    const update = () => {
      const next = parse(tabs)
      const kind = native ? null : routeTransition(shown.current, next, tabs)
      native = false
      shown.current = next
      if (kind) transition(kind, () => setRoute(next))
      else setRoute(next)
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('hashchange', update)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('hashchange', update)
    }
  }, [tabs])

  return route
}

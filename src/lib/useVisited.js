import { useEffect, useState } from 'react'
import { stationById } from '../data/stations.js'

const KEY = 'subwaydex:visited'

function load() {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY))
    if (!Array.isArray(ids)) return []
    return [...new Set(ids)].filter((id) => Object.hasOwn(stationById, id))
  } catch {
    return []
  }
}

export function useVisited() {
  const [visited, setVisited] = useState(load)

  // Reste à jour si l'app est ouverte dans un autre onglet du navigateur.
  useEffect(() => {
    const sync = (event) => {
      if (event.key === KEY || event.key === null) setVisited(load())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const toggle = (id) => {
    const next = visited.includes(id)
      ? visited.filter((other) => other !== id)
      : [...visited, id]
    setVisited(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // Stockage indisponible : la collection vit le temps de la session.
    }
  }

  return [visited, toggle]
}

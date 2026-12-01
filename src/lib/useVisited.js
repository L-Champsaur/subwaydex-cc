import { useEffect, useState } from 'react'
import { stationById } from '../data/stations.js'

const VISITED_KEY = 'subwaydex:visited'
// Stations ajoutées depuis le dernier passage dans l'onglet Collection.
const UNSEEN_KEY = 'subwaydex:unseen'

function load(key) {
  try {
    const ids = JSON.parse(localStorage.getItem(key))
    if (!Array.isArray(ids)) return []
    return [...new Set(ids)].filter((id) => Object.hasOwn(stationById, id))
  } catch {
    return []
  }
}

function save(key, ids) {
  try {
    localStorage.setItem(key, JSON.stringify(ids))
  } catch {
    // Stockage indisponible : la collection vit le temps de la session.
  }
}

export function useVisited() {
  const [visited, setVisited] = useState(() => load(VISITED_KEY))
  const [unseen, setUnseen] = useState(() => load(UNSEEN_KEY))

  // Reste à jour si l'app est ouverte dans un autre onglet du navigateur.
  useEffect(() => {
    const sync = ({ key }) => {
      if (key === VISITED_KEY || key === null) setVisited(load(VISITED_KEY))
      if (key === UNSEEN_KEY || key === null) setUnseen(load(UNSEEN_KEY))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const update = (nextVisited, nextUnseen) => {
    setVisited(nextVisited)
    setUnseen(nextUnseen)
    save(VISITED_KEY, nextVisited)
    save(UNSEEN_KEY, nextUnseen)
  }

  // Annuler une visite retire aussi son signalement, s'il n'a pas été vu.
  const toggle = (id) => {
    const without = (ids) => ids.filter((other) => other !== id)
    if (visited.includes(id)) update(without(visited), without(unseen))
    else update([...visited, id], [...without(unseen), id])
  }

  const markSeen = () => {
    setUnseen([])
    save(UNSEEN_KEY, [])
  }

  return { visited, unseen, toggle, markSeen }
}

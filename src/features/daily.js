// Station du jour : une station qui a une anecdote, la même pour tout le monde
// le même jour. Elle change à minuit, heure de Paris.
import { useEffect, useState } from 'react'
import { anecdotes } from '../data/anecdotes.js'
import { stationById } from '../data/stations.js'
import { parisDay, toDate } from './display.js'

const candidates = Object.keys(anecdotes)
  .filter((id) => Object.hasOwn(stationById, id))
  .sort()

// Mélange stable : le même jour donne toujours la même station, et deux jours
// qui se suivent ne donnent pas deux stations voisines dans l'alphabet.
function hash(text) {
  let h = 2166136261
  for (const char of text) h = Math.imul(h ^ char.charCodeAt(0), 16777619)
  return h >>> 0
}

export const dailyStationId = (day) => candidates[hash(day) % candidates.length]

// Tampon doré : la station a été tamponnée le jour où elle était station du jour.
// Calculé depuis la date de visite : rien d'autre n'est enregistré.
export function isGolden(id, visitedAt) {
  const date = visitedAt && toDate(visitedAt)
  return Boolean(date) && dailyStationId(parisDay(date)) === id
}

// Jour en cours à Paris, mis à jour quand on revient sur l'app et chaque minute.
// Ticket replié : on retient le jour où il l'a été. Le lendemain, il revient déplié.
const FOLD_KEY = 'subwaydex:daily-folded'

export function useDailyFold(day) {
  const [foldedDay, setFoldedDay] = useState(() => {
    try {
      return localStorage.getItem(FOLD_KEY)
    } catch {
      return null
    }
  })
  const setFolded = (folded) => {
    const value = folded ? day : null
    setFoldedDay(value)
    try {
      if (value) localStorage.setItem(FOLD_KEY, value)
      else localStorage.removeItem(FOLD_KEY)
    } catch {
      // Stockage indisponible (navigation privée) : le choix vaut pour la session.
    }
  }
  return [foldedDay === day, setFolded]
}

export function useParisDay() {
  const [day, setDay] = useState(() => parisDay())
  useEffect(() => {
    const check = () => setDay(parisDay())
    const timer = setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return day
}

import { useSyncExternalStore } from 'react'

// Messages de l'app, affichés par <Notice> (un seul endroit pour toute l'app) :
// - banner : état qui dure (hors ligne, serveur injoignable), null si tout va bien ;
// - toast : message bref qui disparaît seul (confirmation ou erreur).
// N'importe quel module peut en publier, composant React ou non.
let state = { banner: null, toast: null }
const listeners = new Set()

function set(next) {
  state = { ...state, ...next }
  listeners.forEach((listener) => listener())
}

export function setBanner(banner) {
  if (state.banner !== banner) set({ banner })
}

// Retire le bandeau seulement s'il est de ce type (ex. 'offline' au retour du réseau).
export function clearBanner(banner) {
  if (state.banner === banner) set({ banner: null })
}

// tone : 'success' (coche) ou 'error' (reste affiché plus longtemps).
export function showToast(text, tone = 'success') {
  set({ toast: { id: Date.now(), text, tone } })
}

export function hideToast() {
  set({ toast: null })
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useNotice() {
  return useSyncExternalStore(subscribe, () => state)
}

// Transitions de vue (API View Transitions) : changement d'onglet (glissement
// latéral dans le sens des onglets), ouverture et
// fermeture d'une fiche, annulation d'une visite. Les durées et la courbe sont
// dans styles.css (--duration-tab, --duration-sheet, --ease-out) ; le type de
// transition est posé sur <html data-transition="…"> pour que le CSS choisisse.
import { flushSync } from 'react-dom'

export const supportsViewTransitions =
  typeof document !== 'undefined' && 'startViewTransition' in document

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

let current = null

// `update` doit modifier l'état React : il est appliqué de façon synchrone dans
// la transition. Sans API, en mouvement réduit ou app cachée : `update` seul.
export function transition(kind, update) {
  if (!supportsViewTransitions || calm() || document.visibilityState !== 'visible') {
    update()
    return
  }
  // Une nouvelle navigation pendant une transition la termine aussitôt.
  current?.skipTransition()
  const root = document.documentElement
  root.dataset.transition = kind
  const t = document.startViewTransition(() => flushSync(update))
  current = t
  t.ready.catch(() => {})
  t.finished
    .catch(() => {})
    .finally(() => {
      if (current !== t) return
      current = null
      delete root.dataset.transition
    })
}

// Type de transition entre deux adresses { tab, station } : glissement vers
// l'onglet suivant ou précédent selon leur ordre dans `tabs`.
export function routeTransition(from, to, tabs) {
  if (from.tab !== to.tab) {
    return tabs.indexOf(to.tab) > tabs.indexOf(from.tab) ? 'tab-forward' : 'tab-back'
  }
  if (!from.station && to.station) return 'open'
  if (from.station && !to.station) return 'close'
  if (from.station?.id !== to.station?.id) return 'fade'
  return null
}

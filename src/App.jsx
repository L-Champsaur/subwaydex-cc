import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import TabBar, { tabIds } from './components/TabBar.jsx'
import { checkIcon } from './components/icons.jsx'
import { useRoute } from './lib/useRoute.js'
import { useVisited } from './lib/useVisited.js'
import Carte from './screens/Carte.jsx'
import Collection from './screens/Collection.jsx'
import Explorer from './screens/Explorer.jsx'
import Progression from './screens/Progression.jsx'
import Station from './screens/Station.jsx'

// Les écrans d'onglet restent montés et sont seulement masqués : recherche,
// filtre et défilement sont conservés au retour d'une fiche.
// Petite pastille flottante qui confirme une action, puis disparaît seule.
function Toast({ toast, onDone }) {
  if (!toast) return null
  return (
    <p key={toast.id} className="toast" role="status" onAnimationEnd={onDone}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {checkIcon}
      </svg>
      {toast.text}
    </p>
  )
}

function Screen({ active, motion, className = '', children }) {
  const state = active ? (motion ?? '') : 'is-hidden'
  return <section className={`screen ${className} ${state}`}>{children}</section>
}

export default function App() {
  const { tab, station } = useRoute(tabIds)
  const { visited, unseen, toggle, markSeen } = useVisited()

  // Station retirée des visites : elle s'efface en animation dans l'onglet Collection.
  const [leaving, setLeaving] = useState(null)
  // Stations visitées depuis une liste : leur histoire se dévoile en animation
  // à la prochaine ouverture de leur fiche.
  const [toReveal, setToReveal] = useState([])

  const [toast, setToast] = useState(null)
  // Retoucher l'onglet Carte : la carte se recentre (compteur lu par la carte).
  const [recenter, setRecenter] = useState(0)

  // Depuis la carte : la fiche arrive par la droite, comme une page qu'on pousse
  // (API View Transitions ; à défaut, une simple animation CSS).
  const openFromMap = (id) => {
    // La transition attend que la fiche soit affichée (voir l'effet plus bas).
    const go = () =>
      new Promise((resolve) => {
        transitionDone.current = resolve
        setTimeout(resolve, 400) // sécurité : ne jamais bloquer l'affichage
        window.location.hash = `#/carte/${id}`
      })
    if (document.startViewTransition) document.startViewTransition(go)
    else {
      fromMap.current = true
      go()
    }
  }
  const fromMap = useRef(false)
  const transitionDone = useRef(null)
  useLayoutEffect(() => {
    if (!station || !transitionDone.current) return
    transitionDone.current()
    transitionDone.current = null
  }, [station])
  const markVisited = (id) => toggle(id)

  const toggleFromStations = (id) => {
    if (visited.includes(id)) {
      toggle(id)
      return
    }
    setToReveal((ids) => [...ids, id])
    setToast({ id: Date.now(), text: 'Station visitée' })
    markVisited(id)
  }
  const unvisitWithExit = (id) => {
    setLeaving(id)
    toggle(id)
  }

  // Au changement d'onglet, le nouvel écran arrive du côté où se trouve son onglet.
  // Ouvrir ou fermer une fiche dans le même onglet ne déclenche pas cette animation.
  // Après une annulation depuis la fiche, Collection revient en douceur.
  const view = `${tab}/${station?.id ?? ''}`
  const [last, setLast] = useState({ tab, view, motion: null })
  const returning = useRef(false)
  if (last.view !== view) {
    const step = tabIds.indexOf(tab) - tabIds.indexOf(last.tab)
    let motion = step === 0 ? null : step > 0 ? 'enter-forward' : 'enter-back'
    if (returning.current && !station) motion = 'enter-return'
    if (fromMap.current && station) motion = 'enter-push'
    // Ouverture d'une fiche depuis Collection : même glissement depuis la droite.
    if (station && !last.view.split('/')[1] && tab === 'collection') motion = 'enter-push'
    fromMap.current = false
    returning.current = false
    setLast({ tab, view, motion })
  }
  const { motion } = last

  // Les ajouts sont vus dès que la liste de la collection est affichée.
  const isViewingCollection = !station && tab === 'collection'
  const hasNews = unseen.length > 0 && !isViewingCollection
  useEffect(() => {
    if (isViewingCollection && unseen.length > 0) markSeen()
  })

  return (
    <div className="app">
      <main className="screens">
        <Screen motion={motion} active={!station && tab === 'explorer'} className="browser-screen">
          <Explorer visited={visited} onToggle={toggleFromStations} active={tab === 'explorer'} />
        </Screen>
        <Screen motion={motion} active={isViewingCollection} className="browser-screen">
          <Collection
            visited={visited}
            leaving={leaving}
            onLeft={() => setLeaving(null)}
            onToggle={unvisitWithExit}
            active={tab === 'collection'}
          />
        </Screen>
        <Screen motion={motion} active={!station && tab === 'carte'} className="map-screen">
          <Carte
            visited={visited}
            onOpen={openFromMap}
            active={!station && tab === 'carte'}
            recenter={recenter}
          />
        </Screen>
        <Screen motion={motion} active={!station && tab === 'progression'}>
          <Progression visited={visited} />
        </Screen>
        {station && (
          <Screen key={station.id} active motion={motion} className="station-screen">
            <Station
              station={station}
              tab={tab}
              isVisited={visited.includes(station.id)}
              reveal={toReveal.includes(station.id)}
              onRevealed={() => setToReveal((ids) => ids.filter((id) => id !== station.id))}
              tutorial={visited.length === 0}
              onVisit={() => markVisited(station.id)}
              onUndo={() => {
                returning.current = true
                unvisitWithExit(station.id)
              }}
            />
          </Screen>
        )}
      </main>
      <Toast toast={toast} onDone={() => setToast(null)} />
      <TabBar
        current={tab}
        hasNews={hasNews}
        onReselect={() => {
          // Retoucher l'onglet actif depuis sa liste : retour en haut (ou recentrage).
          if (station) return
          if (tab === 'carte') {
            setRecenter((n) => n + 1)
            return
          }
          document
            .querySelector('.screen:not(.is-hidden)')
            ?.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />
    </div>
  )
}

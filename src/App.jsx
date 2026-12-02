import { useEffect, useRef, useState } from 'react'
import TabBar, { tabIds } from './components/TabBar.jsx'
import { useRoute } from './lib/useRoute.js'
import { useVisited } from './lib/useVisited.js'
import Collection from './screens/Collection.jsx'
import Explorer from './screens/Explorer.jsx'
import Progression from './screens/Progression.jsx'
import Station from './screens/Station.jsx'

// Les écrans d'onglet restent montés et sont seulement masqués : recherche,
// filtre et défilement sont conservés au retour d'une fiche.
const TUTORIAL_KEY = 'subwaydex:tutorial-done'

function readTutorialDone() {
  try {
    return localStorage.getItem(TUTORIAL_KEY) === '1'
  } catch {
    return false
  }
}

// Petite pastille flottante qui confirme une action, puis disparaît seule.
function Toast({ toast, onDone }) {
  if (!toast) return null
  return (
    <p key={toast.id} className="toast" role="status" onAnimationEnd={onDone}>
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

  // Station retirée des visites : elle s'efface en animation dans l'onglet Visitées.
  const [leaving, setLeaving] = useState(null)
  // Stations visitées depuis une liste : leur histoire se dévoile en animation
  // à la prochaine ouverture de leur fiche.
  const [toReveal, setToReveal] = useState([])

  const [toast, setToast] = useState(null)
  // Tutoriel de la première visite : montré tant qu'aucune station n'a été visitée.
  const [tutorialDone, setTutorialDone] = useState(readTutorialDone)

  const markVisited = (id) => {
    if (!tutorialDone) {
      setTutorialDone(true)
      try {
        localStorage.setItem(TUTORIAL_KEY, '1')
      } catch {
        // Stockage indisponible : le tutoriel pourra réapparaître.
      }
    }
    toggle(id)
  }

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
  // Après une annulation depuis la fiche, Visitées revient en glissant depuis la gauche.
  const view = `${tab}/${station?.id ?? ''}`
  const [last, setLast] = useState({ tab, view, motion: null })
  const returning = useRef(false)
  if (last.view !== view) {
    const step = tabIds.indexOf(tab) - tabIds.indexOf(last.tab)
    let motion = step === 0 ? null : step > 0 ? 'enter-forward' : 'enter-back'
    if (returning.current && !station) motion = 'enter-back'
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
          <Explorer visited={visited} onToggle={toggleFromStations} />
        </Screen>
        <Screen motion={motion} active={isViewingCollection} className="browser-screen">
          <Collection
            visited={visited}
            leaving={leaving}
            onLeft={() => setLeaving(null)}
            onToggle={unvisitWithExit}
          />
        </Screen>
        <Screen motion={motion} active={!station && tab === 'progression'}>
          <Progression visited={visited} />
        </Screen>
        {station && (
          <Screen key={station.id} active className="station-screen">
            <Station
              station={station}
              tab={tab}
              isVisited={visited.includes(station.id)}
              reveal={toReveal.includes(station.id)}
              onRevealed={() => setToReveal((ids) => ids.filter((id) => id !== station.id))}
              tutorial={!tutorialDone && visited.length === 0}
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
      <TabBar current={tab} hasNews={hasNews} />
    </div>
  )
}

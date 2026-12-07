import { lazy, Suspense, useEffect, useState } from 'react'
import Celebration from './components/Celebration.jsx'
import TabBar, { tabIds } from './components/TabBar.jsx'
import Notice from './components/Notice.jsx'
import { celebrationsFor, demoCelebration } from './features/celebrate.js'
import { supportsViewTransitions } from './lib/motion.js'
import { showToast } from './lib/notice.js'
import { useRoute } from './lib/useRoute.js'
import { useVisited } from './lib/useVisited.js'
import Collection from './screens/Collection.jsx'
import Explorer from './screens/Explorer.jsx'
import Progression from './screens/Progression.jsx'
import Station from './screens/Station.jsx'

// La carte et ses fonds (~300 kB) ne sont chargés qu'à la première visite de
// l'onglet Carte. Le service worker les garde pour le hors ligne.
const Carte = lazy(() => import('./screens/Carte.jsx'))

// Les écrans d'onglet restent montés et sont seulement masqués : recherche,
// filtre et défilement sont conservés au retour d'une fiche.
function Screen({ active, motion, className = '', children }) {
  const state = active ? (motion ?? '') : 'is-hidden'
  return <section className={`screen ${className} ${state}`}>{children}</section>
}

export default function App() {
  // Test de l'écran de plantage, en développement seulement : ouvrir /?plantage
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('plantage')) {
    throw new Error('Plantage volontaire (test)')
  }
  const { tab, station } = useRoute(tabIds)
  // Une fois chargée, la carte reste montée comme les autres onglets.
  const [mapLoaded, setMapLoaded] = useState(tab === 'carte')
  if (tab === 'carte' && !mapLoaded) setMapLoaded(true)
  const { visited, visitedAt, unseen, toggle, markSeen } = useVisited()

  // Station retirée des visites : elle s'efface en animation dans l'onglet Collection.
  const [leaving, setLeaving] = useState(null)
  // Stations visitées depuis une liste : leur histoire se dévoile en animation
  // à la prochaine ouverture de leur fiche.
  const [toReveal, setToReveal] = useState([])

  // Retoucher l'onglet Carte : la carte se recentre (compteur lu par la carte).
  const [recenter, setRecenter] = useState(0)

  // Depuis la carte : la fiche s'ouvre comme partout ailleurs (useRoute anime).
  const openFromMap = (id) => {
    window.location.hash = `#/carte/${id}`
  }
  // Moments forts (ligne complète, niveau supérieur), affichés l'un après l'autre
  // une fois le coup de tampon joué. ?demo=… en rejoue un à l'ouverture.
  const [celebrations, setCelebrations] = useState(() => [demoCelebration()].filter(Boolean))
  // Lignes tout juste complétées : leur coche dorée apparaît en animation dans Progrès.
  const [freshLines, setFreshLines] = useState([])
  const celebrate = (id, delay) => {
    const items = celebrationsFor(visited, [...visited, id])
    if (!items.length) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(() => setCelebrations((queue) => [...queue, ...items]), calm ? 400 : delay)
    const lines = items.filter(({ kind }) => kind === 'line').map((item) => item.id)
    if (lines.length) setFreshLines((ids) => [...ids, ...lines])
  }
  // Depuis la fiche : après le tampon, le « +1 » et le compteur (environ 1,4 s).
  const markVisited = (id) => {
    celebrate(id, 1400)
    toggle(id)
  }

  const toggleFromStations = (id) => {
    if (visited.includes(id)) {
      toggle(id)
      return
    }
    setToReveal((ids) => [...ids, id])
    showToast('Station tamponnée')
    celebrate(id, 600)
    toggle(id)
  }
  // `afterSheet` : annulée depuis une fiche ; la sortie attend que la fiche se
  // soit refermée. Sinon (glissement dans la liste), elle part presque aussitôt.
  const unvisitWithExit = (id, afterSheet = false) => {
    setLeaving({ id, afterSheet })
    toggle(id)
  }
  // Plus rien à animer si la station est retamponnée, ou si l'on quitte la
  // Collection avant d'y revenir : l'état final s'applique directement.
  if (leaving && (visited.includes(leaving.id) || tab !== 'collection')) setLeaving(null)

  // Les transitions entre écrans passent par l'API View Transitions (useRoute).
  // À défaut, une animation CSS équivalente sur l'écran qui arrive : glissement
  // latéral pour un changement d'onglet, montée depuis le bas pour une fiche.
  const view = `${tab}/${station?.id ?? ''}`
  const [last, setLast] = useState({ tab, view, motion: null })
  if (last.view !== view) {
    let motion = null
    if (!supportsViewTransitions) {
      if (tab !== last.tab) {
        motion = tabIds.indexOf(tab) > tabIds.indexOf(last.tab) ? 'enter-forward' : 'enter-back'
      }
      else if (station && !last.view.split('/')[1]) motion = 'enter-sheet'
      else if (!station && last.view.split('/')[1]) motion = 'enter-close'
    }
    setLast({ tab, view, motion })
  }
  const { motion } = last
  // Les coches de Progrès ne s'animent qu'une fois : oubliées en quittant l'onglet.
  if (last.tab === 'progression' && tab !== 'progression' && freshLines.length) setFreshLines([])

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
          <Explorer
            visited={visited}
            visitedAt={visitedAt}
            onToggle={toggleFromStations}
            active={tab === 'explorer'}
            shown={!station && tab === 'explorer'}
          />
        </Screen>
        <Screen
          motion={motion}
          active={isViewingCollection}
          className={leaving?.afterSheet ? 'browser-screen leaves-after-sheet' : 'browser-screen'}
        >
          <Collection
            visited={visited}
            visitedAt={visitedAt}
            leaving={isViewingCollection ? (leaving?.id ?? null) : null}
            onLeft={() => setLeaving(null)}
            onToggle={unvisitWithExit}
            active={tab === 'collection'}
          />
        </Screen>
        <Screen motion={motion} active={!station && tab === 'carte'} className="map-screen">
          {mapLoaded && (
            <Suspense
              fallback={
                <div className="map-loading" role="status">
                  <p>Chargement de la carte…</p>
                  <span aria-hidden="true" />
                </div>
              }
            >
              <Carte
                visited={visited}
                visitedAt={visitedAt}
                onOpen={openFromMap}
                active={!station && tab === 'carte'}
                recenter={recenter}
              />
            </Suspense>
          )}
        </Screen>
        <Screen motion={motion} active={!station && tab === 'progression'} className="progression-screen">
          <Progression
            visited={visited}
            freshLines={tab === 'progression' && !station ? freshLines : []}
          />
        </Screen>
        {station && (
          <Screen key={station.id} active motion={motion} className="station-screen">
            <Station
              station={station}
              tab={tab}
              isVisited={visited.includes(station.id)}
              visitedAt={visitedAt[station.id]}
              visited={visited}
              reveal={toReveal.includes(station.id)}
              onRevealed={() => setToReveal((ids) => ids.filter((id) => id !== station.id))}
              onVisit={() => markVisited(station.id)}
              onUndo={() =>
                tab === 'collection' ? unvisitWithExit(station.id, true) : toggle(station.id)
              }
            />
          </Screen>
        )}
      </main>
      <Notice />
      {celebrations.length > 0 && (
        <Celebration
          key={JSON.stringify(celebrations[0])}
          item={celebrations[0]}
          onContinue={() => setCelebrations((queue) => queue.slice(1))}
        />
      )}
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

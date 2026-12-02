import { useEffect, useState } from 'react'
import TabBar, { tabIds } from './components/TabBar.jsx'
import { useRoute } from './lib/useRoute.js'
import { useVisited } from './lib/useVisited.js'
import Collection from './screens/Collection.jsx'
import Explorer from './screens/Explorer.jsx'
import Progression from './screens/Progression.jsx'
import Station from './screens/Station.jsx'

// Les écrans d'onglet restent montés et sont seulement masqués : recherche,
// filtre et défilement sont conservés au retour d'une fiche.
function Screen({ active, motion, className = '', children }) {
  const state = active ? (motion ?? '') : 'is-hidden'
  return <section className={`screen ${className} ${state}`}>{children}</section>
}

export default function App() {
  const { tab, station } = useRoute(tabIds)
  const { visited, unseen, toggle, markSeen } = useVisited()

  // Au changement d'onglet, le nouvel écran arrive du côté où se trouve son onglet.
  // Ouvrir ou fermer une fiche dans le même onglet ne déclenche pas cette animation.
  const view = `${tab}/${station?.id ?? ''}`
  const [last, setLast] = useState({ tab, view, motion: null })
  if (last.view !== view) {
    const step = tabIds.indexOf(tab) - tabIds.indexOf(last.tab)
    const motion = step === 0 ? null : step > 0 ? 'enter-forward' : 'enter-back'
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
          <Explorer visited={visited} />
        </Screen>
        <Screen motion={motion} active={isViewingCollection} className="browser-screen">
          <Collection visited={visited} />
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
              onToggle={() => toggle(station.id)}
            />
          </Screen>
        )}
      </main>
      <TabBar current={tab} hasNews={hasNews} />
    </div>
  )
}

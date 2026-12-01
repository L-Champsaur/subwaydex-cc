import { useEffect } from 'react'
import TabBar, { tabIds } from './components/TabBar.jsx'
import { useRoute } from './lib/useRoute.js'
import { useVisited } from './lib/useVisited.js'
import Collection from './screens/Collection.jsx'
import Explorer from './screens/Explorer.jsx'
import Progression from './screens/Progression.jsx'
import Station from './screens/Station.jsx'

// Les écrans d'onglet restent montés et sont seulement masqués : recherche,
// filtre et défilement sont conservés au retour d'une fiche.
function Screen({ active, className = '', children }) {
  const hidden = active ? '' : 'is-hidden'
  return <section className={`screen ${className} ${hidden}`}>{children}</section>
}

export default function App() {
  const { tab, station } = useRoute(tabIds)
  const { visited, unseen, toggle, markSeen } = useVisited()

  // Les ajouts sont vus dès que la liste de la collection est affichée.
  const isViewingCollection = !station && tab === 'collection'
  const hasNews = unseen.length > 0 && !isViewingCollection
  useEffect(() => {
    if (isViewingCollection && unseen.length > 0) markSeen()
  })

  return (
    <div className="app">
      <main className="screens">
        <Screen active={!station && tab === 'explorer'} className="browser-screen">
          <Explorer visited={visited} />
        </Screen>
        <Screen active={isViewingCollection} className="browser-screen">
          <Collection visited={visited} />
        </Screen>
        <Screen active={!station && tab === 'progression'}>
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

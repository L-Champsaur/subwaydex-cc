import TabBar, { tabIds } from './components/TabBar.jsx'
import { useRoute } from './lib/useRoute.js'
import { useVisited } from './lib/useVisited.js'
import Collection from './screens/Collection.jsx'
import Explorer from './screens/Explorer.jsx'
import Station from './screens/Station.jsx'

// Les écrans d'onglet restent montés et sont seulement masqués : recherche,
// filtre et défilement sont conservés au retour d'une fiche.
function Screen({ active, children }) {
  return <section className={active ? 'screen' : 'screen is-hidden'}>{children}</section>
}

export default function App() {
  const { tab, station } = useRoute(tabIds)
  const [visited, toggle] = useVisited()

  return (
    <div className="app">
      <main className="screens">
        <Screen active={!station && tab === 'explorer'}>
          <Explorer />
        </Screen>
        <Screen active={!station && tab === 'collection'}>
          <Collection visited={visited} />
        </Screen>
        {station && (
          <Screen key={station.id} active>
            <Station
              station={station}
              tab={tab}
              isVisited={visited.includes(station.id)}
              onToggle={() => toggle(station.id)}
            />
          </Screen>
        )}
      </main>
      <TabBar current={tab} visitedCount={visited.length} />
    </div>
  )
}

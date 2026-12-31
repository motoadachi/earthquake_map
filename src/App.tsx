import { useCallback, useEffect, useState } from 'react'
import { Controls, type View } from './components/Controls'
import { DetailList } from './components/DetailList'
import { MapView } from './components/MapView'
import type { Position } from './lib/places'
import { defaultState, formatHash, parseHash, type Query } from './lib/query'
import { useEarthquakes } from './useEarthquakes'

export function App() {
  const [state, setState] = useState(() => parseHash(window.location.hash, defaultState()))
  const [view, setView] = useState<View>('Map')
  const { quakes, status, retry } = useEarthquakes(state.query)

  // Keep the address bar shareable, and follow links pasted into it.
  useEffect(() => {
    window.history.replaceState(null, '', formatHash(state))
  }, [state])
  useEffect(() => {
    const onHashChange = () => setState((s) => parseHash(window.location.hash, s))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const setQuery = useCallback((query: Query) => setState((s) => ({ ...s, query })), [])
  const setPos = useCallback((pos: Position) => setState((s) => ({ ...s, pos })), [])

  return (
    <>
      <header>
        <h1>Earthquake Map</h1>
      </header>

      <main>
        <Controls
          query={state.query}
          pos={state.pos}
          view={view}
          onQuery={setQuery}
          onPos={setPos}
          onView={setView}
        />

        <p className="status" role="status">
          {status === 'loading' && 'Loading earthquakes…'}
          {status === 'ready' &&
            (quakes.length === 0
              ? 'No earthquakes found. Try more days or a lower magnitude.'
              : `${quakes.length} earthquake${quakes.length === 1 ? '' : 's'} worldwide`)}
          {status === 'error' && (
            <>
              Could not load earthquakes from USGS.{' '}
              <button type="button" onClick={retry}>
                Try again
              </button>
            </>
          )}
        </p>

        <div className="views">
          <MapView quakes={quakes} pos={state.pos} onMove={setPos} visible={view === 'Map'} />
          {view === 'Detail' && <DetailList quakes={quakes} />}
        </div>
      </main>

      <footer>
        &copy; 2016 Motohisa Adachi &middot; Earthquake data: <a href="https://earthquake.usgs.gov/">USGS</a>
      </footer>
    </>
  )
}

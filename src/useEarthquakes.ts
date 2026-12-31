import { useCallback, useEffect, useState } from 'react'
import type { Earthquake, EarthquakeCollection } from './lib/earthquakes'
import { usgsUrl, type Query } from './lib/query'

export type LoadStatus = 'loading' | 'ready' | 'error'

const NONE: Earthquake[] = []

export function useEarthquakes(query: Query) {
  const url = usgsUrl(query)
  const [attempt, setAttempt] = useState(0)
  const [quakes, setQuakes] = useState(NONE)
  const [status, setStatus] = useState<LoadStatus>('loading')

  useEffect(() => {
    // Aborting on change means a slow, outdated answer can't replace a newer one.
    const controller = new AbortController()
    setStatus('loading')

    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok) throw new Error(`USGS answered ${response.status}`)
        const data = (await response.json()) as EarthquakeCollection
        if (controller.signal.aborted) return
        setQuakes(data.features)
        setStatus('ready')
      } catch (error) {
        if (controller.signal.aborted) return
        console.error('Could not load earthquakes', error)
        setQuakes(NONE)
        setStatus('error')
      }
    }
    void load()

    return () => controller.abort()
  }, [url, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { quakes, status, retry }
}

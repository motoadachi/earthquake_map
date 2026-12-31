import {
  GeoJSONSource,
  Map as MapLibreMap,
  NavigationControl,
  Popup,
  setWorkerUrl,
  type MapLayerMouseEvent,
} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { useEffect, useRef, useState } from 'react'
import { depthOf, magOf, MAX_BAR, MIN_BAR, toMarkers, utcTime, type Earthquake } from '../lib/earthquakes'
import type { Position } from '../lib/places'

setWorkerUrl(workerUrl)

const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty'
const SOURCE = 'earthquakes'
const CIRCLES = 'earthquake-circles'

interface Props {
  quakes: Earthquake[]
  pos: Position
  visible: boolean
  onMove: (pos: Position) => void
}

export function MapView({ quakes, pos, visible, onMove }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const popupRef = useRef<Popup | null>(null)
  // The map's listeners are added once, so they read the current values from here.
  const latest = useRef({ quakes, pos, onMove })
  latest.current = { quakes, pos, onMove }

  const [loaded, setLoaded] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(() => {
    let map: MapLibreMap
    try {
      map = new MapLibreMap({
        container: container.current!,
        style: STYLE_URL,
        center: latest.current.pos,
        zoom: 4,
        minZoom: 2,
        // North stays up, as in a flat map.
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
      })
    } catch (error) {
      console.error('Could not start the map', error)
      setProblem('The map could not start. It needs a browser with WebGL 2 turned on.')
      return
    }
    mapRef.current = map
    map.touchZoomRotate.disableRotation()
    map.keyboard.disableRotation()
    map.addControl(new NavigationControl({ showCompass: false }))

    const popup = new Popup({ closeButton: false, closeOnClick: false, className: 'quake-popup', maxWidth: '280px' })
    popupRef.current = popup

    let started = false
    map.on('error', ({ error }) => {
      console.error('Map error', error)
      // Once the map is up, a missing tile is not worth a message.
      if (!started) setProblem('The background map could not load. Check your connection and reload the page.')
    })
    map.on('load', () => {
      started = true
      addMarkerLayers(map)
      setProblem(null)
      setLoaded(true)
    })
    map.on('moveend', () => latest.current.onMove(centerOf(map)))

    // Hover with a mouse, tap on a touch screen.
    const showPopup = (e: MapLayerMouseEvent) => {
      const index = e.features?.[0]?.properties.index as number | undefined
      const quake = index === undefined ? undefined : latest.current.quakes[index]
      if (!quake) return
      map.getCanvas().style.cursor = 'pointer'
      popup.setLngLat(e.lngLat).setDOMContent(popupContent(quake)).addTo(map)
    }
    map.on('mousemove', CIRCLES, showPopup)
    map.on('click', CIRCLES, showPopup)
    map.on('mouseleave', CIRCLES, () => {
      map.getCanvas().style.cursor = ''
      popup.remove()
    })
    map.on('click', (e) => {
      if (map.getLayer(CIRCLES) && map.queryRenderedFeatures(e.point, { layers: [CIRCLES] }).length === 0) {
        popup.remove()
      }
    })

    return () => {
      setLoaded(false)
      popup.remove()
      map.remove()
      mapRef.current = null
      popupRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!loaded) return
    popupRef.current?.remove()
    mapRef.current?.getSource<GeoJSONSource>(SOURCE)?.setData(toMarkers(quakes))
  }, [loaded, quakes])

  // Move when the position comes from the menu or a link, not from the map itself.
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const center = centerOf(map)
    if (center.lat !== pos.lat || center.lng !== pos.lng) map.flyTo({ center: pos })
  }, [pos])

  return (
    <div className={visible ? 'map' : 'map map-hidden'}>
      <div ref={container} className="map-canvas" />
      {problem && (
        <p className="map-problem" role="alert">
          {problem}
        </p>
      )}
    </div>
  )
}

function centerOf(map: MapLibreMap): Position {
  const { lat, lng } = map.getCenter().wrap()
  return { lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) }
}

function popupContent(quake: Earthquake): HTMLElement {
  const box = document.createElement('div')
  const lines = [
    `Place: ${quake.properties.place ?? 'Unknown'}`,
    `Time: ${utcTime(quake)}`,
    `Magnitude: ${magOf(quake)}`,
    `Depth: ${depthOf(quake)} km`,
  ]
  for (const line of lines) {
    const row = document.createElement('div')
    row.textContent = line
    box.append(row)
  }
  return box
}

function addMarkerLayers(map: MapLibreMap) {
  for (let length = MIN_BAR; length <= MAX_BAR; length++) {
    map.addImage(`depth-${length}`, depthBarImage(length), { pixelRatio: 2 })
  }

  map.addSource(SOURCE, { type: 'geojson', data: toMarkers([]) })

  map.addLayer({
    id: CIRCLES,
    type: 'circle',
    source: SOURCE,
    // Small circles go on top, so big ones don't cover them.
    layout: { 'circle-sort-key': ['-', ['get', 'mag']] },
    paint: {
      'circle-radius': ['get', 'radius'],
      'circle-color': ['get', 'color'],
      'circle-opacity': 0.5,
      'circle-stroke-width': 1,
      'circle-stroke-color': '#000',
      'circle-stroke-opacity': 0.75,
    },
  })
  map.addLayer({
    id: 'earthquake-depth',
    type: 'symbol',
    source: SOURCE,
    layout: {
      'icon-image': ['get', 'bar'],
      'icon-anchor': 'top',
      'icon-allow-overlap': true,
      'icon-ignore-placement': true,
    },
  })
  map.addLayer({
    id: 'earthquake-epicenters',
    type: 'circle',
    source: SOURCE,
    paint: {
      'circle-radius': 2,
      'circle-color': '#f00',
      'circle-stroke-width': 1,
      'circle-stroke-color': '#000',
      'circle-stroke-opacity': 0.75,
    },
  })
  map.addLayer({
    id: 'earthquake-labels',
    type: 'symbol',
    source: SOURCE,
    layout: {
      'text-field': ['get', 'label'],
      'text-font': ['Noto Sans Regular'],
      'text-size': 11,
      // Beside the circle, on whichever side has room. Labels that would
      // overlap stay hidden until you zoom in; bigger earthquakes come first.
      'text-variable-anchor': ['left', 'right'],
      'text-radial-offset': ['/', ['+', ['get', 'radius'], 4], 11],
      'text-justify': 'auto',
      'symbol-sort-key': ['-', ['get', 'mag']],
    },
    paint: {
      'text-color': '#000',
      'text-halo-color': 'rgba(255, 255, 255, 0.85)',
      'text-halo-width': 1.5,
    },
  })
}

/** A blue bar with a thin black outline, 4 px wide, drawn at double resolution. */
function depthBarImage(length: number) {
  const width = 8
  const height = length * 2
  const data = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const edge = x < 2 || x >= width - 2 || y >= height - 2
      data.set(edge ? [0, 0, 0, 190] : [60, 60, 255, 220], (y * width + x) * 4)
    }
  }
  return { width, height, data }
}

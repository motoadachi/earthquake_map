import type { FeatureCollection, Point } from 'geojson'

/** The parts of a USGS event that this app uses. */
export interface EarthquakeProperties {
  mag: number | null
  place: string | null
  time: number
  title: string
  url: string
}

export type EarthquakeCollection = FeatureCollection<Point, EarthquakeProperties>
export type Earthquake = EarthquakeCollection['features'][number]

const COLORS = [
  '#00ff22', '#ffeb00', '#ffcd00', '#ffaf00',
  '#ff9500', '#ff7300', '#ff5100', '#ff0000',
]

export const MIN_BAR = 2
export const MAX_BAR = 52

/** Where v lies between min and max, from 0 to 1. */
const scale = (v: number, min: number, max: number) =>
  (Math.min(Math.max(v, min), max) - min) / (max - min)

export const depthOf = (quake: Earthquake) => quake.geometry.coordinates[2] ?? 0
export const magOf = (quake: Earthquake) => quake.properties.mag ?? 0

export function magColor(mag: number): string {
  return COLORS[Math.min(Math.max(Math.floor(mag), 0), COLORS.length - 1)]!
}

/** Circle radius in pixels: 4 at magnitude 2, 34 at magnitude 8. */
export function magRadius(mag: number): number {
  return 30 * scale(mag, 2, 8) + 4
}

/** Depth bar length in whole pixels: 2 at the surface, 52 at 150 km or deeper. */
export function depthBar(depth: number): number {
  return Math.round((MAX_BAR - MIN_BAR) * scale(depth, 0, 150)) + MIN_BAR
}

export const utcTime = (quake: Earthquake) => new Date(quake.properties.time).toUTCString()

/** Properties the map layers read to draw one marker. */
export interface MarkerProperties {
  index: number
  mag: number
  color: string
  radius: number
  bar: string
  label: string
}

export function toMarkers(quakes: Earthquake[]): FeatureCollection<Point, MarkerProperties> {
  return {
    type: 'FeatureCollection',
    features: quakes.map((quake, index) => {
      const mag = magOf(quake)
      const depth = depthOf(quake)
      return {
        type: 'Feature',
        geometry: quake.geometry,
        properties: {
          index,
          mag,
          color: magColor(mag),
          radius: magRadius(mag),
          bar: `depth-${depthBar(depth)}`,
          label: `M${mag.toFixed(1)}, D${depth.toFixed(1)}km`,
        },
      }
    }),
  }
}

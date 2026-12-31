import { CITIES, type Position } from './places'

export interface Query {
  /** First day to show, as YYYY-MM-DD in the viewer's own time zone. */
  date: string
  /** Number of days, 1 to 14. */
  range: number
  minMag: number
}

export interface LinkState {
  query: Query
  pos: Position
}

export const RANGE_OPTIONS = [1, 3, 5, 7, 14]
export const MAG_OPTIONS = [2, 3, 4, 5, 6, 7]

const pad = (n: number, width = 2) => String(n).padStart(width, '0')
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)

export function toDay(d: Date): string {
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Local midnight at the start of a YYYY-M-D day, or null if there is no such day. */
export function parseDay(text: string): Date | null {
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text)
  if (!match) return null
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  if (year < 1900) return null
  const d = new Date(year, month - 1, day)
  return d.getMonth() === month - 1 && d.getDate() === day ? d : null
}

export function defaultState(now = new Date()): LinkState {
  return {
    query: { date: toDay(now), range: 1, minMag: 4 },
    pos: CITIES.Tokyo!,
  }
}

/**
 * Read a link such as #/d2016-7-20:r1:m4:@35.68,139.69. The format is the one
 * version 1 used. Missing or invalid parts keep their value from `base`.
 */
export function parseHash(hash: string, base: LinkState): LinkState {
  const query = { ...base.query }
  let pos = base.pos

  let text = hash.replace(/^#?\/?/, '')
  try {
    text = decodeURIComponent(text)
  } catch {
    // Not valid percent-encoding: read it as it is.
  }

  for (const part of text.split(':')) {
    const value = part.slice(1)
    switch (part.charAt(0).toLowerCase()) {
      case 'd': {
        const day = parseDay(value)
        if (day) query.date = toDay(day)
        break
      }
      case 'r': {
        const range = parseInt(value, 10)
        if (range >= 1 && range <= 14) query.range = range
        break
      }
      case 'm': {
        const mag = parseInt(value, 10)
        if (mag >= 2 && mag <= 7) query.minMag = mag
        break
      }
      case '@': {
        const [lat, lng] = value.split(',').map(parseFloat)
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          pos = { lat: clamp(lat!, -90, 90), lng: clamp(lng!, -180, 180) }
        }
        break
      }
    }
  }
  return { query, pos }
}

export function formatHash({ query, pos }: LinkState): string {
  return `#/d${query.date}:r${query.range}:m${query.minMag}:@${pos.lat},${pos.lng}`
}

/** Start and end of the query: local midnight to local midnight. */
export function timeSpan(query: Query): { start: Date; end: Date } {
  const start = parseDay(query.date)
  if (!start) throw new Error(`Invalid date: ${query.date}`)
  // Counting in calendar days keeps this right when the clocks change.
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + query.range)
  return { start, end }
}

export function usgsUrl(query: Query): string {
  const { start, end } = timeSpan(query)
  const params = new URLSearchParams({
    format: 'geojson',
    // USGS reads times as UTC, which is what toISOString gives.
    starttime: start.toISOString(),
    endtime: end.toISOString(),
    minmagnitude: String(query.minMag),
  })
  return `https://earthquake.usgs.gov/fdsnws/event/1/query?${params}`
}

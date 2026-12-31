import { afterEach, describe, expect, it, vi } from 'vitest'
import { CITIES, placeAt } from './places'
import { defaultState, formatHash, parseDay, parseHash, usgsUrl } from './query'

const base = defaultState(new Date(2026, 11, 31, 15))

describe('links', () => {
  it('defaults to today, 1 day, M4, Tokyo', () => {
    expect(base).toEqual({ query: { date: '2026-12-31', range: 1, minMag: 4 }, pos: CITIES.Tokyo })
  })

  it('reads a version 1 link', () => {
    expect(parseHash('#/d2016-7-20:r3:m5:@34.0522,-118.2447', base)).toEqual({
      query: { date: '2016-07-20', range: 3, minMag: 5 },
      pos: { lat: 34.0522, lng: -118.2447 },
    })
  })

  it('reads a percent-encoded link', () => {
    expect(parseHash('#/d2016-7-20%3Ar3%3Am5%3A%4010%2C20', base).pos).toEqual({ lat: 10, lng: 20 })
  })

  it('reads back what it writes', () => {
    const state = { query: { date: '2020-02-29', range: 14, minMag: 7 }, pos: { lat: -9.19, lng: -75.0152 } }
    expect(parseHash(formatHash(state), base)).toEqual(state)
  })

  it('ignores missing and invalid parts', () => {
    for (const hash of ['', '#', '#/', '#/d2026-2-30:r15:m1:@x,y', '#/d:r:m:@', '#/%E0%A4%A']) {
      expect(parseHash(hash, base)).toEqual(base)
    }
  })

  it('keeps positions on the globe', () => {
    expect(parseHash('#/@120,-500', base).pos).toEqual({ lat: 90, lng: -180 })
  })
})

describe('parseDay', () => {
  it('rejects days that do not exist', () => {
    expect(parseDay('2026-02-29')).toBeNull()
    expect(parseDay('2026-13-01')).toBeNull()
    expect(parseDay('0002-01-01')).toBeNull()
    expect(parseDay('2028-02-29')).not.toBeNull()
  })
})

describe('usgsUrl', () => {
  afterEach(() => { vi.unstubAllEnvs() })

  const span = (tz: string, date: string, range: number) => {
    vi.stubEnv('TZ', tz)
    const params = new URL(usgsUrl({ date, range, minMag: 4 })).searchParams
    return [params.get('starttime'), params.get('endtime')]
  }

  it('asks for the local day, in UTC', () => {
    expect(span('Asia/Tokyo', '2026-12-31', 1)).toEqual(['2026-12-30T15:00:00.000Z', '2026-12-31T15:00:00.000Z'])
    expect(span('America/Los_Angeles', '2026-12-31', 1)).toEqual(['2026-12-31T08:00:00.000Z', '2027-01-01T08:00:00.000Z'])
  })

  it('counts calendar days when the clocks change', () => {
    expect(span('America/Los_Angeles', '2026-03-08', 1)).toEqual(['2026-03-08T08:00:00.000Z', '2026-03-09T07:00:00.000Z'])
  })
})

describe('placeAt', () => {
  it('names listed places and nothing else', () => {
    expect(placeAt(CITIES.Rome!)).toBe('Rome')
    expect(placeAt({ lat: 0, lng: 0 })).toBe('Other')
  })
})

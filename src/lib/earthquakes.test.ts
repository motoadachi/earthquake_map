import { describe, expect, it } from 'vitest'
import { depthBar, magColor, magRadius, toMarkers, type Earthquake } from './earthquakes'

const quake = (mag: number | null, coordinates: number[]): Earthquake => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates },
  properties: { mag, place: 'Somewhere', time: 0, title: 'A quake', url: 'https://example.com' },
})

describe('marker formulas (same as version 1)', () => {
  it('scales the radius from magnitude 2 to 8', () => {
    expect([1, 2, 5, 8, 9].map(magRadius)).toEqual([4, 4, 19, 34, 34])
  })

  it('scales the depth bar from 0 to 150 km', () => {
    expect([-3, 0, 75, 150, 600].map(depthBar)).toEqual([2, 2, 27, 52, 52])
  })

  it('picks a color per whole magnitude', () => {
    expect(magColor(4.9)).toBe('#ff9500')
    expect(magColor(7)).toBe('#ff0000')
    expect(magColor(9.1)).toBe('#ff0000')
    expect(magColor(-0.5)).toBe('#00ff22')
  })
})

describe('toMarkers', () => {
  it('builds what the map layers need', () => {
    expect(toMarkers([quake(5, [164.8, -10.6, 77.242])]).features[0]!.properties).toEqual({
      index: 0, mag: 5, color: '#ff7300', radius: 19, bar: 'depth-28', label: 'M5.0, D77.2km',
    })
  })

  it('copes with a missing magnitude or depth', () => {
    expect(toMarkers([quake(null, [0, 0])]).features[0]!.properties.label).toBe('M0.0, D0.0km')
  })
})

import { useEffect, useState } from 'react'
import { CITIES, OTHER, placeAt, type Position } from '../lib/places'
import { MAG_OPTIONS, parseDay, RANGE_OPTIONS, type Query } from '../lib/query'

export type View = 'Map' | 'Detail'

interface Props {
  query: Query
  pos: Position
  view: View
  onQuery: (query: Query) => void
  onPos: (pos: Position) => void
  onView: (view: View) => void
}

export function Controls({ query, pos, view, onQuery, onPos, onView }: Props) {
  // A link may hold a range that is not in the menu, such as r2.
  const ranges = RANGE_OPTIONS.includes(query.range)
    ? RANGE_OPTIONS
    : [...RANGE_OPTIONS, query.range].sort((a, b) => a - b)

  return (
    <div className="controls">
      <label>
        Date
        <DateInput value={query.date} onChange={(date) => onQuery({ ...query, date })} />
      </label>

      <label>
        Range
        <select value={query.range} onChange={(e) => onQuery({ ...query, range: Number(e.target.value) })}>
          {ranges.map((days) => (
            <option key={days} value={days}>
              {days} {days === 1 ? 'day' : 'days'}
            </option>
          ))}
        </select>
      </label>

      <label>
        Magnitude
        <select value={query.minMag} onChange={(e) => onQuery({ ...query, minMag: Number(e.target.value) })}>
          {MAG_OPTIONS.map((mag) => (
            <option key={mag} value={mag}>
              {mag}+
            </option>
          ))}
        </select>
      </label>

      <label>
        Location
        <select
          value={placeAt(pos)}
          onChange={(e) => {
            const city = CITIES[e.target.value]
            if (city) onPos(city)
          }}
        >
          {[...Object.keys(CITIES), OTHER].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>

      <label>
        View
        <select value={view} onChange={(e) => onView(e.target.value as View)}>
          <option>Map</option>
          <option>Detail</option>
        </select>
      </label>
    </div>
  )
}

/** Holds half-typed dates itself, and reports only complete, real ones. */
function DateInput({ value, onChange }: { value: string; onChange: (date: string) => void }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])

  return (
    <input
      type="date"
      min="1900-01-01"
      value={draft}
      onChange={(e) => {
        setDraft(e.target.value)
        if (parseDay(e.target.value)) onChange(e.target.value)
      }}
      onBlur={() => setDraft(value)}
    />
  )
}

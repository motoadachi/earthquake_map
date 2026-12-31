import { depthOf, utcTime, type Earthquake } from '../lib/earthquakes'

export function DetailList({ quakes }: { quakes: Earthquake[] }) {
  return (
    <ul className="detail">
      {quakes.map((quake) => {
        const [lng = 0, lat = 0] = quake.geometry.coordinates
        return (
          <li key={quake.id}>
            <div>
              <h2>{quake.properties.title}</h2>
              <p>Date: {utcTime(quake)}</p>
              <p>
                Latitude: {lat.toFixed(1)}&deg;, Longitude: {lng.toFixed(1)}&deg;, Depth:{' '}
                {depthOf(quake).toFixed(1)} km
              </p>
            </div>
            <a
              href={quake.properties.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`More info: ${quake.properties.title}`}
            >
              More info
            </a>
          </li>
        )
      })}
    </ul>
  )
}

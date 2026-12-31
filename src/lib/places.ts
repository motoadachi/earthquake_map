export interface Position {
  lat: number
  lng: number
}

export const CITIES: Record<string, Position> = {
  Tokyo: { lat: 35.6895, lng: 139.6917 },
  'Los Angeles': { lat: 34.0522, lng: -118.2447 },
  Peru: { lat: -9.19, lng: -75.0152 },
  Sumatra: { lat: -0.5897, lng: 101.3431 },
  'Mexico city': { lat: 23.6345, lng: -102.5528 },
  Rome: { lat: 41.9028, lng: 12.4964 },
}

export const OTHER = 'Other'

/** Name of the listed place at this position, or "Other". */
export function placeAt(pos: Position): string {
  for (const [name, p] of Object.entries(CITIES)) {
    if (Math.hypot(pos.lat - p.lat, pos.lng - p.lng) <= 0.001) return name
  }
  return OTHER
}

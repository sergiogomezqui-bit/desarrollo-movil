// Reglas del seguimiento (se pueden ajustar aqui)
export const MOVE_METERS = 8 // desplazamiento minimo para contar un punto nuevo
export const STILL_SECONDS = 60 // tiempo quieto para avisar
export const AUTO_STOP_SECONDS = 120 // tiempo quieto para detener el modo automatico
export const FAST_MS = 8 // m/s (unos 29 km/h) para avisar de movimiento rapido
export const LOW_BATTERY = 0.2 // 20 %
export const AUTO_START_METERS = 25 // desplazamiento para iniciar solo en modo automatico

const R = 6371000

export function haversine(a, b) {
  const rad = (g) => (g * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function totalDistance(points) {
  let sum = 0
  for (let i = 1; i < points.length; i++) sum += haversine(points[i - 1], points[i])
  return sum
}

export function formatDistance(m) {
  return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`
}

export function formatDuration(ms) {
  const s = Math.max(0, Math.round(ms / 1000))
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

export function dayKey(ts) {
  const d = new Date(ts)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export function formatDay(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })
}

export function formatHour(ts) {
  return new Date(ts).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })
}

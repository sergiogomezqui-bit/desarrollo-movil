import { haversine } from '../helpers'

const OPENCAGE_KEY = import.meta.env.VITE_OPENCAGE_KEY

// Direccion de una coordenada: OpenCage si hay clave, si no OpenStreetMap (Nominatim).
export async function reverseAddress(lat, lng) {
  if (OPENCAGE_KEY) {
    const url = `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&language=es&limit=1&key=${OPENCAGE_KEY}`
    const res = await fetch(url)
    if (!res.ok) throw new Error('opencage')
    const data = await res.json()
    return data.results?.[0]?.formatted || ''
  }
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=es`
  const res = await fetch(url)
  if (!res.ok) throw new Error('nominatim')
  const data = await res.json()
  return data.display_name || ''
}

const CATEGORIAS = [
  ['restaurante', 'Restaurante'],
  ['cafe', 'Café'],
  ['farmacia', 'Farmacia'],
  ['banco', 'Banco'],
  ['supermercado', 'Supermercado'],
]

const pausa = (ms) => new Promise((r) => setTimeout(r, ms))

// Lugares cercanos con OpenStreetMap (Nominatim) dentro de un cuadro alrededor de la posicion,
// ordenados por distancia. Se pide una categoria a la vez (Nominatim permite 1 consulta por segundo).
export async function nearbyPlaces(lat, lng, delta = 0.008) {
  const caja = `${lng - delta},${lat + delta},${lng + delta},${lat - delta}`
  const vistos = new Set()
  const lista = []
  for (let i = 0; i < CATEGORIAS.length; i++) {
    const [palabra, tipo] = CATEGORIAS[i]
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&bounded=1&viewbox=${caja}&q=${palabra}&accept-language=es`
    const res = await fetch(url)
    if (!res.ok) throw new Error('nominatim')
    const data = await res.json()
    data.forEach((e) => {
      if (vistos.has(e.place_id)) return
      vistos.add(e.place_id)
      const punto = { lat: Number(e.lat), lng: Number(e.lon) }
      lista.push({
        id: e.place_id,
        nombre: e.name || e.display_name.split(',')[0],
        tipo,
        distancia: haversine({ lat, lng }, punto),
      })
    })
    if (i < CATEGORIAS.length - 1) await pausa(1100)
  }
  return lista.sort((a, b) => a.distancia - b.distancia).slice(0, 15)
}

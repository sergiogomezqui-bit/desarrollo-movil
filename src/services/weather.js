const BASE = 'https://api.open-meteo.com/v1'

async function getJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error('Open-Meteo respondió con error ' + res.status)
  return res.json()
}

// Temperatura, humedad (forecast) y elevacion del terreno (elevation) de un punto.
export async function fetchPointData(lat, lng) {
  const [clima, elev] = await Promise.all([
    getJson(`${BASE}/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m`),
    getJson(`${BASE}/elevation?latitude=${lat}&longitude=${lng}`),
  ])
  const temperatura = clima?.current?.temperature_2m
  const humedad = clima?.current?.relative_humidity_2m
  const elevacion = Array.isArray(elev?.elevation) ? elev.elevation[0] : undefined
  if (![temperatura, humedad, elevacion].every((v) => typeof v === 'number' && Number.isFinite(v))) {
    throw new Error('Open-Meteo no devolvió todos los datos del punto')
  }
  return { temperatura, humedad, elevacion }
}

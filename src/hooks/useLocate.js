import { useCallback, useState } from 'react'
import { Geolocation } from '@capacitor/geolocation'
import { fetchPointData } from '../services/weather'

// "Ubicarme": ubicacion del dispositivo y, para ese punto, clima y elevacion (Open-Meteo).
export default function useLocate() {
  const [here, setHere] = useState(null) // { lat, lng, nonce }
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState('')
  const [point, setPoint] = useState({ status: 'idle', data: null }) // idle | loading | ok | error

  const loadPoint = useCallback(async (lat, lng) => {
    setPoint({ status: 'loading', data: null })
    try {
      const data = await fetchPointData(lat, lng)
      setPoint({ status: 'ok', data })
    } catch {
      setPoint({ status: 'error', data: null })
    }
  }, [])

  const locate = useCallback(async () => {
    setLocationError('')
    setLocating(true)
    try {
      try {
        await Geolocation.requestPermissions()
      } catch {
        /* en el navegador el permiso se pide al leer la posicion */
      }
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 })
      const next = { lat: pos.coords.latitude, lng: pos.coords.longitude, nonce: Date.now() }
      setHere(next)
      setLocating(false)
      await loadPoint(next.lat, next.lng) // cada vez que se toca Ubicarme se consulta de nuevo
    } catch {
      setLocating(false)
      setLocationError('No se pudo obtener tu ubicación. Revisa que el permiso y el GPS estén activos.')
    }
  }, [loadPoint])

  const retryPoint = useCallback(() => {
    if (here) loadPoint(here.lat, here.lng)
  }, [here, loadPoint])

  return { here, locating, locationError, point, locate, retryPoint }
}

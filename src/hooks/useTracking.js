import { useCallback, useEffect, useRef, useState } from 'react'
import { Geolocation } from '@capacitor/geolocation'
import { Haptics } from '@capacitor/haptics'
import { Device } from '@capacitor/device'
import { Network } from '@capacitor/network'
import {
  AUTO_START_METERS,
  AUTO_STOP_SECONDS,
  FAST_MS,
  LOW_BATTERY,
  MOVE_METERS,
  STILL_SECONDS,
  dayKey,
  haversine,
  totalDistance,
} from '../helpers'
import { notify } from '../services/notify'
import { saveTrack } from '../services/storage'

// Seguimiento del recorrido con GPS, deteccion de movimiento, bateria, red y avisos.
export default function useTracking() {
  const [tracking, setTracking] = useState(false)
  const [auto, setAutoState] = useState(false)
  const [points, setPoints] = useState([])
  const [current, setCurrent] = useState(null)
  const [moving, setMoving] = useState(false)
  const [online, setOnline] = useState(true)
  const [battery, setBattery] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [now, setNow] = useState(Date.now())
  const [gpsError, setGpsError] = useState('')
  const [saved, setSaved] = useState(0) // sube cada vez que se guarda un recorrido

  const trackingRef = useRef(false)
  const autoRef = useRef(false)
  const pointsRef = useRef([])
  const startedAt = useRef(0)
  const lastMove = useRef(0)
  const notifiedStill = useRef(false)
  const lastFast = useRef(0)
  const anchor = useRef(null)
  const alertId = useRef(1)

  const pushAlert = useCallback((titulo, texto) => {
    const item = { id: alertId.current++, hora: new Date().toLocaleTimeString('es-CO'), titulo, texto }
    setAlerts((prev) => [item, ...prev].slice(0, 6))
    notify(titulo, texto)
  }, [])

  const start = useCallback(() => {
    if (trackingRef.current) return
    trackingRef.current = true
    startedAt.current = Date.now()
    lastMove.current = Date.now()
    notifiedStill.current = false
    pointsRef.current = []
    setPoints([])
    setTracking(true)
    setNow(Date.now())
    Haptics.vibrate({ duration: 300 }).catch(() => {})
  }, [])

  const stop = useCallback(
    async (motivo) => {
      if (!trackingRef.current) return
      trackingRef.current = false
      setTracking(false)
      setMoving(false)
      const pts = pointsRef.current
      if (pts.length >= 2) {
        const track = {
          id: String(Date.now()),
          dia: dayKey(startedAt.current),
          inicio: startedAt.current,
          fin: Date.now(),
          distancia: totalDistance(pts),
          puntos: pts.map((p) => ({ lat: p.lat, lng: p.lng, t: p.t })),
        }
        await saveTrack(track)
        setSaved((n) => n + 1)
        pushAlert('Recorrido guardado', motivo ? `${motivo}. Quedó en el historial.` : 'Quedó en el historial.')
      } else {
        pushAlert('Recorrido muy corto', 'No se guardó porque casi no hubo desplazamiento.')
      }
    },
    [pushAlert],
  )

  const setAuto = useCallback((value) => {
    autoRef.current = value
    anchor.current = null
    setAutoState(value)
  }, [])

  const onPosition = useCallback(
    (pos) => {
      const p = { lat: pos.coords.latitude, lng: pos.coords.longitude, t: pos.timestamp, speed: pos.coords.speed }
      setCurrent(p)
      setGpsError('')

      if (!trackingRef.current) {
        if (!autoRef.current) return
        if (!anchor.current) anchor.current = p
        else if (haversine(anchor.current, p) >= AUTO_START_METERS) {
          start()
          pointsRef.current = [anchor.current, p]
          setPoints([anchor.current, p])
          anchor.current = null
          pushAlert('Seguimiento automático', 'Se detectó movimiento y empezó el recorrido.')
        }
        return
      }

      const last = pointsRef.current[pointsRef.current.length - 1]
      if (!last) {
        pointsRef.current = [p]
        setPoints([p])
        return
      }
      const d = haversine(last, p)
      if (d < MOVE_METERS) return
      pointsRef.current = [...pointsRef.current, p]
      setPoints(pointsRef.current)
      lastMove.current = Date.now()
      notifiedStill.current = false
      setMoving(true)

      const dt = (p.t - last.t) / 1000
      const speed = typeof p.speed === 'number' && p.speed >= 0 ? p.speed : dt > 0 ? d / dt : 0
      if (speed > FAST_MS && Date.now() - lastFast.current > 60000) {
        lastFast.current = Date.now()
        pushAlert('Movimiento rápido', `Vas a ${(speed * 3.6).toFixed(0)} km/h.`)
      }
    },
    [pushAlert, start],
  )

  // GPS: activo mientras se graba o mientras el modo automatico espera movimiento.
  const active = tracking || auto
  useEffect(() => {
    if (!active) return undefined
    let watchId = null
    let cancelled = false
    ;(async () => {
      try {
        await Geolocation.requestPermissions()
      } catch {
        /* en el navegador el permiso se pide al leer la ubicacion */
      }
      try {
        const id = await Geolocation.watchPosition({ enableHighAccuracy: true }, (pos, err) => {
          if (err || !pos) {
            setGpsError('Se perdió la señal del GPS.')
            return
          }
          onPosition(pos)
        })
        if (cancelled) Geolocation.clearWatch({ id })
        else watchId = id
      } catch {
        setGpsError('No se pudo usar el GPS. Revisa el permiso de ubicación.')
      }
    })()
    return () => {
      cancelled = true
      if (watchId !== null) Geolocation.clearWatch({ id: watchId })
    }
  }, [active, onPosition])

  // Reloj: tiempo, estado quieto/en movimiento y avisos por inactividad.
  useEffect(() => {
    if (!tracking) return undefined
    const timer = setInterval(() => {
      const t = Date.now()
      setNow(t)
      const quieto = (t - lastMove.current) / 1000
      setMoving(quieto < 6)
      if (quieto >= STILL_SECONDS && !notifiedStill.current) {
        notifiedStill.current = true
        pushAlert('Sin moverte', `Llevas más de ${STILL_SECONDS} segundos quieto.`)
      }
      if (autoRef.current && quieto >= AUTO_STOP_SECONDS) stop('Se detuvo solo por falta de movimiento')
    }, 1000)
    return () => clearInterval(timer)
  }, [tracking, pushAlert, stop])

  // Bateria: si baja del limite y no esta cargando, se guarda y se detiene el recorrido.
  useEffect(() => {
    let vivo = true
    async function revisar() {
      try {
        const info = await Device.getBatteryInfo()
        if (!vivo || typeof info.batteryLevel !== 'number') return
        setBattery({ nivel: info.batteryLevel, cargando: !!info.isCharging })
        if (trackingRef.current && info.batteryLevel <= LOW_BATTERY && !info.isCharging) {
          pushAlert('Batería baja', `Queda ${Math.round(info.batteryLevel * 100)} %.`)
          stop('Se detuvo por batería baja')
        }
      } catch {
        /* sin API de bateria en este navegador */
      }
    }
    revisar()
    const timer = setInterval(revisar, 20000)
    return () => {
      vivo = false
      clearInterval(timer)
    }
  }, [pushAlert, stop])

  // Red: avisa cuando se pierde la conexion.
  useEffect(() => {
    let handle
    Network.getStatus().then((s) => setOnline(s.connected)).catch(() => {})
    Network.addListener('networkStatusChange', (s) => {
      setOnline(s.connected)
      if (!s.connected) pushAlert('Sin conexión', 'El mapa y las direcciones necesitan internet. El recorrido sigue guardándose.')
    }).then((h) => {
      handle = h
    })
    return () => {
      if (handle) handle.remove()
    }
  }, [pushAlert])

  return {
    tracking,
    auto,
    setAuto,
    points,
    current,
    moving,
    online,
    battery,
    alerts,
    gpsError,
    saved,
    elapsed: tracking ? now - startedAt.current : 0,
    distance: totalDistance(points),
    start,
    stop,
    pushAlert,
  }
}

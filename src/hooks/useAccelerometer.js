import { useCallback, useEffect, useRef, useState } from 'react'
import { Motion } from '@capacitor/motion'

const SECONDS = 3

const valid = (v) => typeof v === 'number' && Number.isFinite(v)

// Escucha el acelerometro durante 3 segundos, muestra x, y, z en vivo,
// se queda con la ultima muestra valida y detiene la escucha al terminar.
export default function useAccelerometer() {
  const [running, setRunning] = useState(false)
  const [left, setLeft] = useState(0)
  const [live, setLive] = useState(null)
  const [sample, setSample] = useState(null)
  const [error, setError] = useState('')
  const handle = useRef(null)
  const timer = useRef(null)
  const tick = useRef(null)
  const lastValid = useRef(null)

  const stop = useCallback(async () => {
    clearTimeout(timer.current)
    clearInterval(tick.current)
    if (handle.current) {
      await handle.current.remove()
      handle.current = null
    }
    setRunning(false)
    setLeft(0)
  }, [])

  const start = useCallback(async () => {
    setError('')
    setSample(null)
    setLive(null)
    lastValid.current = null
    try {
      handle.current = await Motion.addListener('accel', (ev) => {
        const a = ev.accelerationIncludingGravity
        if (a && valid(a.x) && valid(a.y) && valid(a.z)) {
          lastValid.current = { x: a.x, y: a.y, z: a.z }
          setLive(lastValid.current)
        }
      })
    } catch {
      setError('No se pudo activar el acelerómetro. Revisa el permiso de sensores de movimiento.')
      return
    }
    setRunning(true)
    setLeft(SECONDS)
    tick.current = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000)
    timer.current = setTimeout(async () => {
      await stop()
      if (lastValid.current) setSample(lastValid.current)
      else setError('No llegaron lecturas del acelerómetro. Mueve el teléfono e inténtalo de nuevo.')
    }, SECONDS * 1000)
  }, [stop])

  const reset = useCallback(() => {
    stop()
    setSample(null)
    setLive(null)
    setError('')
  }, [stop])

  useEffect(() => () => {
    clearTimeout(timer.current)
    clearInterval(tick.current)
    if (handle.current) handle.current.remove()
  }, [])

  return { running, left, live, sample, error, start, reset }
}

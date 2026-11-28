import { useCallback, useState } from 'react'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Geolocation } from '@capacitor/geolocation'

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// Dibuja la ubicacion y la hora sobre la foto (marca de agua) y devuelve un JPEG ligero.
async function addWatermark(dataUrl, lines) {
  const img = await loadImage(dataUrl)
  const scale = Math.min(1, 900 / img.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  const size = Math.max(14, Math.round(canvas.width / 32))
  const pad = Math.round(size * 0.6)
  const boxH = lines.length * (size + 4) + pad * 2
  ctx.fillStyle = 'rgba(0,0,0,0.6)'
  ctx.fillRect(0, canvas.height - boxH, canvas.width, boxH)
  ctx.fillStyle = '#fff'
  ctx.font = `${size}px sans-serif`
  ctx.textBaseline = 'top'
  lines.forEach((line, i) => ctx.fillText(line, pad, canvas.height - boxH + pad + i * (size + 4), canvas.width - pad * 2))
  return canvas.toDataURL('image/jpeg', 0.7)
}

// Foto con la camara y la ubicacion actual como marca de agua.
export default function usePhoto({ addPhoto, current }) {
  const [last, setLast] = useState(null)
  const [error, setError] = useState('')

  const take = useCallback(
    async (address) => {
      setError('')
      try {
        let pos = current
        if (!pos) {
          const r = await Geolocation.getCurrentPosition({ enableHighAccuracy: true })
          pos = { lat: r.coords.latitude, lng: r.coords.longitude }
        }
        const photo = await Camera.getPhoto({
          quality: 70,
          width: 900,
          resultType: CameraResultType.DataUrl,
          source: CameraSource.Camera,
        })
        const cuando = new Date()
        const lines = [`Lat ${pos.lat.toFixed(5)}  Lng ${pos.lng.toFixed(5)}`, cuando.toLocaleString('es-CO')]
        if (address) lines.push(address.slice(0, 60))
        const marked = await addWatermark(photo.dataUrl, lines)
        const item = { id: String(cuando.getTime()), t: cuando.getTime(), lat: pos.lat, lng: pos.lng, imagen: marked }
        await addPhoto(item)
        setLast(item)
      } catch (e) {
        if (!String(e?.message || e).toLowerCase().includes('cancel')) {
          setError('No se pudo tomar la foto. Revisa los permisos de cámara y ubicación.')
        }
      }
    },
    [addPhoto, current],
  )

  return { last, error, take }
}

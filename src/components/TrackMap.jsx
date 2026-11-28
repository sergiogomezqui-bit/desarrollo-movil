import { useEffect } from 'react'
import { CircleMarker, MapContainer, Polyline, TileLayer, useMap } from 'react-leaflet'

const CALI = [3.4516, -76.532]

function Ajustar({ puntos, actual, seguir }) {
  const map = useMap()
  useEffect(() => {
    // Dentro de las pestañas de Ionic el mapa nace oculto: se recalcula el tamano
    const t = setTimeout(() => map.invalidateSize(), 250)
    return () => clearTimeout(t)
  }, [map])
  useEffect(() => {
    if (puntos.length >= 2 && !seguir) {
      map.fitBounds(puntos.map((p) => [p.lat, p.lng]), { padding: [24, 24] })
    } else if (actual) {
      map.setView([actual.lat, actual.lng], Math.max(map.getZoom(), 16))
    }
  }, [map, puntos, actual, seguir])
  return null
}

// Mapa de Leaflet con OpenStreetMap: linea del recorrido y punto de la posicion actual.
export default function TrackMap({ puntos = [], actual = null, seguir = false, className = 'mapa' }) {
  const centro = actual ? [actual.lat, actual.lng] : puntos.length ? [puntos[0].lat, puntos[0].lng] : CALI
  return (
    <MapContainer center={centro} zoom={15} className={className} scrollWheelZoom={false}>
      <TileLayer
        attribution="&copy; OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {puntos.length >= 2 && <Polyline positions={puntos.map((p) => [p.lat, p.lng])} pathOptions={{ color: '#d6336c', weight: 5 }} />}
      {actual && <CircleMarker center={[actual.lat, actual.lng]} radius={9} pathOptions={{ color: '#1c7ed6', fillColor: '#1c7ed6', fillOpacity: 0.9 }} />}
      <Ajustar puntos={puntos} actual={actual} seguir={seguir} />
    </MapContainer>
  )
}

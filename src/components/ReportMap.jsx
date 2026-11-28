import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'

export const COLORES = { Obstáculo: '#d9822b', Infraestructura: '#2f7ea0', Otro: '#8a6fae' }
const CALI = [3.4516, -76.532]

function pin(categoria) {
  const color = COLORES[categoria] || '#555'
  return L.divIcon({
    className: 'pin-wrap',
    html: `<span class="pin" style="background:${color}"></span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -24],
  })
}

function Controller({ here, reports }) {
  const map = useMap()
  const fitted = useRef(false)
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 250)
    return () => clearTimeout(t)
  }, [map])
  useEffect(() => {
    if (!fitted.current && reports.length > 0) {
      fitted.current = true
      map.fitBounds(reports.map((r) => [r.latitud, r.longitud]), { padding: [60, 60], maxZoom: 17 })
    }
  }, [map, reports])
  useEffect(() => {
    if (here) map.flyTo([here.lat, here.lng], 17, { duration: 0.8 })
  }, [map, here])
  return null
}

const fecha = (iso) => new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })

// Mapa de Leaflet: un marcador por reporte y un marcador temporal de "Ubicarme"
export default function ReportMap({ reports, here }) {
  return (
    <MapContainer center={CALI} zoom={14} className="mapa-full" zoomControl={false}>
      <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {reports.map((r) => (
        <Marker key={r.id} position={[r.latitud, r.longitud]} icon={pin(r.categoria)}>
          <Popup>
            <div className="popup">
              <strong style={{ color: COLORES[r.categoria] }}>{r.categoria}</strong>
              <p>{r.descripcion}</p>
              <small>{fecha(r.created_at)}</small>
              <div className="popup-datos">
                <span>{r.temperatura_c} °C</span>
                <span>{r.humedad_pct} %</span>
                <span>{Math.round(r.elevation)} m</span>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
      {here && (
        <CircleMarker
          center={[here.lat, here.lng]}
          radius={11}
          pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#1f5f4a', fillOpacity: 1 }}
        />
      )}
      <Controller here={here} reports={reports} />
    </MapContainer>
  )
}

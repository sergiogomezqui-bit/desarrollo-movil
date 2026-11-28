import { useEffect, useRef, useState } from 'react'
import {
  IonButton,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonPage,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/react'
import { batteryHalfOutline, cameraOutline, playOutline, stopOutline, wifiOutline } from 'ionicons/icons'
import TrackMap from '../components/TrackMap'
import { useApp } from '../hooks/TrackingContext'
import usePhoto from '../hooks/usePhoto'
import { formatDistance, formatDuration } from '../helpers'
import { reverseAddress } from '../services/places'
import { Geolocation } from '@capacitor/geolocation'

export default function MapPage() {
  const app = useApp()
  const { tracking, auto, setAuto, points, current, moving, online, battery, alerts, gpsError, elapsed, distance, start, stop } = app
  const [address, setAddress] = useState('')
  const [shown, setShown] = useState(null)
  const lastAddr = useRef(null)
  const photo = usePhoto({ addPhoto: app.addPhoto, current: shown })

  // Posicion inicial para ver el mapa antes de grabar
  useEffect(() => {
    Geolocation.getCurrentPosition({ enableHighAccuracy: true })
      .then((r) => setShown({ lat: r.coords.latitude, lng: r.coords.longitude }))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (current) setShown({ lat: current.lat, lng: current.lng })
  }, [current])

  // Direccion actual: solo con internet y cuando cambia el lugar
  useEffect(() => {
    if (!shown || !online) return
    const prev = lastAddr.current
    if (prev && Math.abs(prev.lat - shown.lat) < 0.0005 && Math.abs(prev.lng - shown.lng) < 0.0005) return
    lastAddr.current = shown
    reverseAddress(shown.lat, shown.lng)
      .then(setAddress)
      .catch(() => {})
  }, [shown, online])

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Mapa y recorrido</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <TrackMap puntos={points} actual={shown} seguir={tracking} />
        <div className="panel">
          <div className="fila">
            <IonChip color={moving ? 'success' : 'medium'}>{tracking ? (moving ? 'En movimiento' : 'Quieto') : 'Sin grabar'}</IonChip>
            <IonChip color={online ? 'success' : 'danger'}>
              <IonIcon icon={wifiOutline} />
              <IonLabel>{online ? 'Con internet' : 'Sin internet'}</IonLabel>
            </IonChip>
            <IonChip color={battery && battery.nivel <= 0.2 ? 'danger' : 'medium'}>
              <IonIcon icon={batteryHalfOutline} />
              <IonLabel>{battery ? `${Math.round(battery.nivel * 100)} %${battery.cargando ? ' cargando' : ''}` : 'Batería n/d'}</IonLabel>
            </IonChip>
          </div>

          <div className="cifras">
            <div>
              <strong>{formatDistance(distance)}</strong>
              <span>Distancia</span>
            </div>
            <div>
              <strong>{formatDuration(elapsed)}</strong>
              <span>Tiempo</span>
            </div>
            <div>
              <strong>{points.length}</strong>
              <span>Puntos</span>
            </div>
          </div>

          {address && <p className="direccion">{address}</p>}
          {gpsError && <p className="direccion">{gpsError}</p>}

          {tracking ? (
            <IonButton expand="block" color="danger" onClick={() => stop()}>
              <IonIcon slot="start" icon={stopOutline} />
              Detener y guardar
            </IonButton>
          ) : (
            <IonButton expand="block" onClick={start}>
              <IonIcon slot="start" icon={playOutline} />
              Iniciar recorrido
            </IonButton>
          )}
          <IonButton expand="block" fill="outline" onClick={() => photo.take(address)}>
            <IonIcon slot="start" icon={cameraOutline} />
            Foto con ubicación
          </IonButton>
          <IonItem lines="none">
            <IonToggle checked={auto} onIonChange={(e) => setAuto(e.detail.checked)}>
              Inicio y parada automáticos
            </IonToggle>
          </IonItem>

          {photo.error && <p className="direccion">{photo.error}</p>}
          {photo.last && <img className="foto" src={photo.last.imagen} alt="Foto con la ubicación como marca de agua" />}

          {alerts.length > 0 && (
            <ul className="alertas">
              {alerts.map((a) => (
                <li key={a.id}>
                  <strong>{a.titulo}</strong> ({a.hora}): {a.texto}
                </li>
              ))}
            </ul>
          )}
        </div>
      </IonContent>
    </IonPage>
  )
}

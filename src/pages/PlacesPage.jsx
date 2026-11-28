import { useState } from 'react'
import { IonButton, IonContent, IonHeader, IonItem, IonLabel, IonList, IonPage, IonSpinner, IonTitle, IonToolbar } from '@ionic/react'
import { Geolocation } from '@capacitor/geolocation'
import { useApp } from '../hooks/TrackingContext'
import { formatDistance } from '../helpers'
import { nearbyPlaces } from '../services/places'

export default function PlacesPage() {
  const { current, online, pushAlert } = useApp()
  const [places, setPlaces] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function search() {
    setError('')
    if (!online) {
      setError('Sin internet no se pueden buscar lugares.')
      pushAlert('Sin conexión', 'Para buscar lugares cercanos necesitas internet.')
      return
    }
    setLoading(true)
    try {
      let pos = current
      if (!pos) {
        const r = await Geolocation.getCurrentPosition({ enableHighAccuracy: true })
        pos = { lat: r.coords.latitude, lng: r.coords.longitude }
      }
      setPlaces(await nearbyPlaces(pos.lat, pos.lng))
    } catch {
      setError('No se pudo buscar. Revisa el permiso de ubicación y tu conexión.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Lugares cercanos</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div className="panel">
          <IonButton expand="block" onClick={search} disabled={loading}>
            {loading ? <IonSpinner name="dots" /> : 'Buscar lugares cerca de mí'}
          </IonButton>
          {error && <p className="direccion">{error}</p>}
          {places && places.length === 0 && <p className="direccion">No se encontraron lugares cerca (unos 900 m a la redonda).</p>}
        </div>
        {places && places.length > 0 && (
          <IonList>
            {places.map((p) => (
              <IonItem key={p.id}>
                <IonLabel>
                  <h3>{p.nombre}</h3>
                  <p>{p.tipo}</p>
                </IonLabel>
                <IonLabel slot="end" className="ion-text-end">
                  {formatDistance(p.distancia)}
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}
      </IonContent>
    </IonPage>
  )
}

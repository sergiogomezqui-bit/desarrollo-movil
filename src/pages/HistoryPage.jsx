import { useMemo, useState } from 'react'
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemDivider,
  IonLabel,
  IonList,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react'
import { trashOutline } from 'ionicons/icons'
import TrackMap from '../components/TrackMap'
import { useApp } from '../hooks/TrackingContext'
import { dayKey, formatDay, formatDistance, formatDuration, formatHour } from '../helpers'

export default function HistoryPage() {
  const { tracks, photos, removeTrack } = useApp()
  const [selectedId, setSelectedId] = useState(null)

  // Recorridos agrupados por dia
  const days = useMemo(() => {
    const map = {}
    tracks.forEach((t) => {
      ;(map[t.dia] ||= []).push(t)
    })
    return Object.keys(map)
      .sort()
      .reverse()
      .map((dia) => ({ dia, lista: map[dia], total: map[dia].reduce((s, t) => s + t.distancia, 0) }))
  }, [tracks])

  const selected = tracks.find((t) => t.id === selectedId) || null
  const dayPhotos = selected ? photos.filter((p) => dayKey(p.t) === selected.dia) : []

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Historial</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {selected && (
          <div>
            <TrackMap puntos={selected.puntos} />
            <div className="panel">
              <strong>
                {formatDay(selected.dia)}, {formatHour(selected.inicio)}
              </strong>
              <p className="direccion">
                {formatDistance(selected.distancia)} en {formatDuration(selected.fin - selected.inicio)} ({selected.puntos.length} puntos)
              </p>
              {dayPhotos.length > 0 && (
                <div className="miniaturas">
                  {dayPhotos.map((p) => (
                    <img key={p.id} src={p.imagen} alt="Foto del día con ubicación" />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {days.length === 0 ? (
          <p className="panel direccion">Todavía no hay recorridos. Graba uno desde la pestaña Mapa.</p>
        ) : (
          <IonList>
            {days.map((d) => (
              <div key={d.dia}>
                <IonItemDivider>
                  <IonLabel>
                    {formatDay(d.dia)} · {d.lista.length} recorrido(s) · {formatDistance(d.total)}
                  </IonLabel>
                </IonItemDivider>
                {d.lista.map((t) => (
                  <IonItem key={t.id} button detail={false} onClick={() => setSelectedId(t.id)} color={t.id === selectedId ? 'light' : undefined}>
                    <IonLabel>
                      <h3>{formatHour(t.inicio)}</h3>
                      <p>
                        {formatDistance(t.distancia)} · {formatDuration(t.fin - t.inicio)}
                      </p>
                    </IonLabel>
                    <IonButton
                      slot="end"
                      fill="clear"
                      color="danger"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (t.id === selectedId) setSelectedId(null)
                        removeTrack(t.id)
                      }}
                    >
                      <IonIcon slot="icon-only" icon={trashOutline} />
                    </IonButton>
                  </IonItem>
                ))}
              </div>
            ))}
          </IonList>
        )}
      </IonContent>
    </IonPage>
  )
}

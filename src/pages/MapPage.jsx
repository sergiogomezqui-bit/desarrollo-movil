import { useEffect, useState } from 'react'
import { IonContent, IonPage } from '@ionic/react'
import { useHistory } from 'react-router-dom'
import ReportMap from '../components/ReportMap'
import ReportSheet from '../components/ReportSheet'
import { useAuth } from '../context/AuthContext'
import useAccelerometer from '../hooks/useAccelerometer'
import useLocate from '../hooks/useLocate'
import useReports from '../hooks/useReports'

const f = (n, d = 1) => (typeof n === 'number' ? n.toFixed(d) : '–')

export default function MapPage() {
  const { user, logout } = useAuth()
  const history = useHistory()
  const { reports, loading, error, reload, add } = useReports(user?.id)
  const loc = useLocate()
  const accel = useAccelerometer()
  const [sheet, setSheet] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const closeSheet = () => {
    setSheet(false)
    accel.reset()
  }

  const save = async (row) => {
    await add(row)
    setToast('Reporte guardado. Ya aparece en el mapa.')
    closeSheet()
  }

  const clima = loc.point.status === 'ok' ? loc.point.data : null

  return (
    <IonPage>
      <IonContent scrollY={false}>
        <div className="mapa-wrap">
          <ReportMap reports={reports} here={loc.here} />

          <header className="topbar">
            <div>
              <strong>Alerta Campus</strong>
              <small>{loading ? 'Cargando reportes…' : `${reports.length} reporte${reports.length === 1 ? '' : 's'}`}</small>
            </div>
            <button
              className="btn btn-ghost"
              onClick={async () => {
                await logout()
                history.replace('/login')
              }}
            >
              Salir
            </button>
          </header>

          {error && (
            <div className="banner">
              {error} <button className="link" onClick={reload}>Reintentar</button>
            </div>
          )}
          {loc.locationError && !sheet && (
            <div className="banner">
              {loc.locationError} <button className="link" onClick={loc.locate}>Reintentar</button>
            </div>
          )}

          {loc.here && !sheet && (
            <div className="clima-card">
              <strong>Aquí</strong>
              {loc.point.status === 'loading' && <span>Consultando clima…</span>}
              {loc.point.status === 'error' && (
                <span>
                  No se pudo consultar el clima. <button className="link" onClick={loc.retryPoint}>Reintentar</button>
                </span>
              )}
              {clima && (
                <span>
                  {f(clima.temperatura)} °C · {f(clima.humedad, 0)} % · {f(clima.elevacion, 0)} m
                </span>
              )}
            </div>
          )}

          {!sheet && (
            <div className="acciones">
              <button className="btn btn-soft" onClick={loc.locate} disabled={loc.locating}>
                {loc.locating ? 'Buscando…' : 'Ubicarme'}
              </button>
              <button className="btn btn-primary" onClick={() => setSheet(true)}>
                + Nuevo reporte
              </button>
            </div>
          )}

          {sheet && (
            <ReportSheet
              here={loc.here}
              locating={loc.locating}
              locationError={loc.locationError}
              point={loc.point}
              accel={accel}
              onLocate={loc.locate}
              onRetryPoint={loc.retryPoint}
              onSave={save}
              onClose={closeSheet}
            />
          )}

          {toast && <div className="toast">{toast}</div>}
        </div>
      </IonContent>
    </IonPage>
  )
}

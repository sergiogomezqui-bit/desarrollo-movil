import { useState } from 'react'
import { COLORES } from './ReportMap'

const CATEGORIAS = ['Obstáculo', 'Infraestructura', 'Otro']
const f = (n, d = 2) => (typeof n === 'number' ? n.toFixed(d) : '–')

// Hoja inferior con los tres pasos del reporte
export default function ReportSheet({ here, locating, locationError, point, accel, onLocate, onRetryPoint, onSave, onClose }) {
  const [categoria, setCategoria] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const clima = point.status === 'ok' ? point.data : null
  const paso1 = !!(here && clima)
  const paso2 = !!accel.sample
  const paso3 = !!categoria && descripcion.trim().length >= 3
  const completo = paso1 && paso2 && paso3

  const guardar = async () => {
    if (!completo) return
    setSaving(true)
    setSaveError('')
    try {
      await onSave({
        categoria,
        descripcion: descripcion.trim(),
        latitud: here.lat,
        longitud: here.lng,
        accel_x: accel.sample.x,
        accel_y: accel.sample.y,
        accel_z: accel.sample.z,
        elevation: clima.elevacion,
        temperatura_c: clima.temperatura,
        humedad_pct: clima.humedad,
      })
    } catch {
      setSaveError('No se pudo guardar el reporte. Revisa tu conexión e inténtalo de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  const shown = accel.running ? accel.live : accel.sample

  return (
    <div className="sheet" role="dialog" aria-label="Nuevo reporte">
      <div className="sheet-head">
        <h2>Nuevo reporte</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>
      </div>

      <section className={'paso' + (paso1 ? ' hecho' : '')}>
        <h3>
          <span className="num">1</span> Ubicación
        </h3>
        {here ? (
          <p className="dato">
            {f(here.lat, 5)}, {f(here.lng, 5)}
          </p>
        ) : (
          <button className="btn btn-soft" onClick={onLocate} disabled={locating}>
            {locating ? 'Buscando…' : 'Ubicarme'}
          </button>
        )}
        {locationError && (
          <p className="msg msg-error">
            {locationError} <button className="link" onClick={onLocate}>Reintentar</button>
          </p>
        )}
        {here && point.status === 'loading' && <p className="dato">Consultando clima y elevación…</p>}
        {here && point.status === 'error' && (
          <p className="msg msg-error">
            No se pudo consultar el clima. <button className="link" onClick={onRetryPoint}>Reintentar</button>
          </p>
        )}
        {clima && (
          <p className="dato">
            {f(clima.temperatura, 1)} °C · {f(clima.humedad, 0)} % humedad · {f(clima.elevacion, 0)} m
          </p>
        )}
      </section>

      <section className={'paso' + (paso2 ? ' hecho' : '')}>
        <h3>
          <span className="num">2</span> Movimiento
        </h3>
        <button className="btn btn-soft" onClick={accel.start} disabled={accel.running}>
          {accel.running ? `Midiendo… ${accel.left} s` : paso2 ? 'Capturar otra vez' : 'Capturar movimiento'}
        </button>
        {shown && (
          <div className="xyz">
            <span>x {f(shown.x)}</span>
            <span>y {f(shown.y)}</span>
            <span>z {f(shown.z)}</span>
          </div>
        )}
        {accel.error && (
          <p className="msg msg-error">
            {accel.error} <button className="link" onClick={accel.start}>Reintentar</button>
          </p>
        )}
      </section>

      <section className={'paso' + (paso3 ? ' hecho' : '')}>
        <h3>
          <span className="num">3</span> Hallazgo
        </h3>
        <div className="chips">
          {CATEGORIAS.map((c) => (
            <button
              key={c}
              className={'chip' + (categoria === c ? ' on' : '')}
              style={categoria === c ? { background: COLORES[c], borderColor: COLORES[c] } : undefined}
              onClick={() => setCategoria(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <textarea
          placeholder="Describe lo que viste (breve)"
          value={descripcion}
          maxLength={300}
          rows={3}
          onChange={(e) => setDescripcion(e.target.value)}
        />
      </section>

      {saveError && (
        <p className="msg msg-error">
          {saveError}
        </p>
      )}
      <button className="btn btn-primary btn-block" disabled={!completo || saving} onClick={guardar}>
        {saving ? 'Guardando…' : saveError ? 'Reintentar guardado' : 'Guardar reporte'}
      </button>
      {!completo && <p className="ayuda">Completa los tres pasos para poder guardar.</p>}
    </div>
  )
}

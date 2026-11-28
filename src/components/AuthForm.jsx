import { useState } from 'react'
import { IonContent, IonPage } from '@ionic/react'
import { Link, useHistory } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Pantalla de login o registro (mismo formulario, cambia el modo)
export default function AuthForm({ mode }) {
  const { login, register } = useAuth()
  const history = useHistory()
  const registro = mode === 'registro'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setBusy(true)
    try {
      if (registro) {
        const needsConfirm = await register(email.trim(), password)
        if (needsConfirm) {
          setInfo('Te enviamos un correo para confirmar la cuenta. Después inicia sesión.')
          history.push('/login')
        } else {
          history.replace('/mapa')
        }
      } else {
        await login(email.trim(), password)
        history.replace('/mapa')
      }
    } catch (err) {
      setError(err.message === 'Invalid login credentials' ? 'Correo o contraseña incorrectos.' : err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <IonPage>
      <IonContent scrollY={false}>
        <div className="auth">
          <div className="auth-hero">
            <div className="auth-logo">●</div>
            <h1>Alerta Campus</h1>
            <p>Reporta sendero bloqueado, zonas inundadas o luminarias dañadas.</p>
          </div>
          <form className="auth-card" onSubmit={submit}>
            <h2>{registro ? 'Crear cuenta' : 'Entrar'}</h2>
            <label>
              Correo
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </label>
            <label>
              Contraseña
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={registro ? 'new-password' : 'current-password'}
                minLength={6}
                required
              />
            </label>
            {error && <p className="msg msg-error">{error}</p>}
            {info && <p className="msg msg-ok">{info}</p>}
            <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
              {busy ? 'Un momento…' : registro ? 'Registrarme' : 'Entrar'}
            </button>
            <p className="auth-switch">
              {registro ? (
                <>
                  ¿Ya tienes cuenta? <Link to="/login">Entrar</Link>
                </>
              ) : (
                <>
                  ¿Eres nuevo? <Link to="/registro">Crear cuenta</Link>
                </>
              )}
            </p>
          </form>
        </div>
      </IonContent>
    </IonPage>
  )
}

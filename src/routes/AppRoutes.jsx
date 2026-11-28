import { IonRouterOutlet } from '@ionic/react'
import { Redirect, Route } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Login from '../pages/Login'
import Register from '../pages/Register'
import MapPage from '../pages/MapPage'

// Sin sesion solo se ven login y registro; con sesion, el mapa
export default function AppRoutes() {
  const { user, loading } = useAuth()

  if (loading) return <div className="cargando">Cargando…</div>

  if (!user) {
    return (
      <IonRouterOutlet>
        <Route exact path="/login" component={Login} />
        <Route exact path="/registro" component={Register} />
        <Redirect to="/login" />
      </IonRouterOutlet>
    )
  }
  return (
    <IonRouterOutlet>
      <Route exact path="/mapa" component={MapPage} />
      <Redirect to="/mapa" />
    </IonRouterOutlet>
  )
}

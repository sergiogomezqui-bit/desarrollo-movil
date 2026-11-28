import { IonApp, setupIonicReact } from '@ionic/react'
import { IonReactRouter } from '@ionic/react-router'
import { TrackingProvider } from './hooks/TrackingContext'
import AppRoutes from './routes/AppRoutes'

setupIonicReact()

export default function App() {
  return (
    <IonApp>
      <TrackingProvider>
        <IonReactRouter>
          <AppRoutes />
        </IonReactRouter>
      </TrackingProvider>
    </IonApp>
  )
}

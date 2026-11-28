import { IonIcon, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/react'
import { Redirect, Route } from 'react-router-dom'
import { locationOutline, mapOutline, timeOutline } from 'ionicons/icons'
import MapPage from '../pages/MapPage'
import HistoryPage from '../pages/HistoryPage'
import PlacesPage from '../pages/PlacesPage'

export default function AppRoutes() {
  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route exact path="/mapa" component={MapPage} />
        <Route exact path="/historial" component={HistoryPage} />
        <Route exact path="/lugares" component={PlacesPage} />
        <Redirect exact from="/" to="/mapa" />
      </IonRouterOutlet>
      <IonTabBar slot="bottom">
        <IonTabButton tab="mapa" href="/mapa">
          <IonIcon icon={mapOutline} />
          <IonLabel>Mapa</IonLabel>
        </IonTabButton>
        <IonTabButton tab="historial" href="/historial">
          <IonIcon icon={timeOutline} />
          <IonLabel>Historial</IonLabel>
        </IonTabButton>
        <IonTabButton tab="lugares" href="/lugares">
          <IonIcon icon={locationOutline} />
          <IonLabel>Lugares</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  )
}

import { useState } from 'react'
import {
  IonApp, IonHeader, IonPage, IonSegment, IonSegmentButton, IonLabel, IonTitle, IonToolbar,
  setupIonicReact,
} from '@ionic/react'
import GiphyPage from './pages/GiphyPage'
import PostsPage from './pages/PostsPage'

setupIonicReact()

export default function App() {
  const [tab, setTab] = useState('giphy')

  return (
    <IonApp>
      <IonPage>
        <IonHeader>
          <IonToolbar color="primary">
            <IonTitle>Challenge 10 - APIs</IonTitle>
          </IonToolbar>
          <IonToolbar>
            <IonSegment value={tab} onIonChange={(e) => setTab(e.detail.value)}>
              <IonSegmentButton value="giphy"><IonLabel>Giphy</IonLabel></IonSegmentButton>
              <IonSegmentButton value="posts"><IonLabel>Publicaciones (CRUD)</IonLabel></IonSegmentButton>
            </IonSegment>
          </IonToolbar>
        </IonHeader>
        {tab === 'giphy' ? <GiphyPage /> : <PostsPage />}
      </IonPage>
    </IonApp>
  )
}

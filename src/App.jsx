import { IonApp, setupIonicReact } from '@ionic/react'
import PostsPage from './pages/PostsPage'

setupIonicReact()

export default function App() {
  return (
    <IonApp>
      <PostsPage />
    </IonApp>
  )
}

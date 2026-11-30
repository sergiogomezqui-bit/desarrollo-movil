import { useState } from 'react'
import {
  IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonModal,
  IonSelect, IonSelectOption, IonTextarea, IonTitle, IonToolbar,
} from '@ionic/react'

// Formulario para crear (POST) o editar (PUT) una publicacion.
export default function PostForm({ open, post, users, saving, onSave, onClose }) {
  const [title, setTitle] = useState(post?.title || '')
  const [body, setBody] = useState(post?.body || '')
  const [userId, setUserId] = useState(post?.userId || users[0]?.id || 1)
  const valid = title.trim().length >= 3 && body.trim().length >= 3

  return (
    <IonModal isOpen={open} onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>{post ? `Editar #${post.id}` : 'Nueva publicacion'}</IonTitle>
          <IonButtons slot="end"><IonButton onClick={onClose}>Cerrar</IonButton></IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonItem>
          <IonSelect label="Autor" value={userId} onIonChange={(e) => setUserId(e.detail.value)}>
            {users.map((u) => <IonSelectOption key={u.id} value={u.id}>{u.name}</IonSelectOption>)}
          </IonSelect>
        </IonItem>
        <IonItem>
          <IonInput label="Titulo" labelPlacement="stacked" value={title}
            onIonInput={(e) => setTitle(e.detail.value || '')} placeholder="Minimo 3 letras" />
        </IonItem>
        <IonItem>
          <IonTextarea label="Contenido" labelPlacement="stacked" rows={5} value={body}
            onIonInput={(e) => setBody(e.detail.value || '')} placeholder="Minimo 3 letras" />
        </IonItem>
        <IonButton expand="block" className="ion-margin-top" disabled={!valid || saving}
          onClick={() => onSave({ title: title.trim(), body: body.trim(), userId: Number(userId) })}>
          {saving ? 'Enviando...' : post ? 'Guardar cambios (PUT)' : 'Crear (POST)'}
        </IonButton>
      </IonContent>
    </IonModal>
  )
}

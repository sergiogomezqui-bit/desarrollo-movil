import { useCallback, useEffect, useState } from 'react'
import {
  IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonPage,
  IonSpinner, IonTitle, IonToolbar, IonRefresher, IonRefresherContent, IonToast, IonAlert,
} from '@ionic/react'
import { add, createOutline, trashOutline, chatbubbleOutline } from 'ionicons/icons'
import PostForm from '../components/PostForm'
import * as api from '../services/api'

// Las publicaciones creadas en la app usan un id propio (>= NUEVO) porque la API
// siempre devuelve el mismo id y esas publicaciones no existen en el servidor.
const NUEVO = 1000000

export default function PostsPage() {
  const [posts, setPosts] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ open: false, post: null })
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const [comments, setComments] = useState({})
  const [toast, setToast] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [p, u] = await Promise.all([api.getPosts(), api.getUsers()])
      setPosts(p)
      setUsers(u)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const authorOf = (id) => users.find((u) => u.id === id)?.name || `Usuario ${id}`

  const save = async (data) => {
    setSaving(true)
    try {
      if (form.post) {
        const id = form.post.id
        const status = id < NUEVO ? (await api.updatePost(id, data)).status : 200
        setPosts((list) => list.map((p) => (p.id === id ? { ...p, ...data } : p)))
        setToast(`PUT /posts/${id} -> ${status} OK`)
      } else {
        const { status } = await api.createPost(data)
        setPosts((list) => [{ ...data, id: NUEVO + Date.now() % 100000 }, ...list])
        setToast(`POST /posts -> ${status} creado`)
      }
      setForm({ open: false, post: null })
    } catch (e) {
      setToast(e.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    const id = toDelete.id
    setToDelete(null)
    try {
      const status = id < NUEVO ? (await api.deletePost(id)).status : 200
      setPosts((list) => list.filter((p) => p.id !== id))
      setToast(`DELETE /posts/${id} -> ${status} OK`)
    } catch (e) {
      setToast(e.message)
    }
  }

  const toggleComments = async (id) => {
    if (comments[id]) return setComments((c) => ({ ...c, [id]: null }))
    setComments((c) => ({ ...c, [id]: 'cargando' }))
    try {
      const lista = id < NUEVO ? await api.getComments(id) : []
      setComments((c) => ({ ...c, [id]: lista }))
    } catch (e) {
      setComments((c) => ({ ...c, [id]: null }))
      setToast(e.message)
    }
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>Publicaciones (API)</IonTitle>
          <IonButtons slot="end"><IonButton onClick={load}>Recargar</IonButton></IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={async (e) => { await load(); e.detail.complete() }}>
          <IonRefresherContent />
        </IonRefresher>

        {loading && <div className="center"><IonSpinner name="crescent" /><p>Cargando con GET...</p></div>}

        {error && !loading && (
          <div className="center">
            <p className="error">{error}</p>
            <IonButton onClick={load}>Reintentar</IonButton>
          </div>
        )}

        {!loading && !error && posts.length === 0 && <div className="center"><p>No hay publicaciones.</p></div>}

        <div className="lista">
          {!loading && posts.map((p) => (
            <article className="tarjeta" key={p.id}>
              <h2>{p.title}</h2>
              <p className="autor">{authorOf(p.userId)} · {p.id < NUEVO ? `#${p.id}` : 'nueva'}</p>
              <p>{p.body}</p>
              <div className="acciones">
                <IonButton size="small" fill="outline" onClick={() => toggleComments(p.id)}>
                  <IonIcon slot="start" icon={chatbubbleOutline} />Comentarios
                </IonButton>
                <IonButton size="small" fill="outline" onClick={() => setForm({ open: true, post: p })}>
                  <IonIcon slot="start" icon={createOutline} />Editar
                </IonButton>
                <IonButton size="small" fill="outline" color="danger" onClick={() => setToDelete(p)}>
                  <IonIcon slot="start" icon={trashOutline} />Borrar
                </IonButton>
              </div>
              {comments[p.id] === 'cargando' && <p className="nota">Cargando comentarios...</p>}
              {Array.isArray(comments[p.id]) && (
                <ul className="comentarios">
                  {comments[p.id].length === 0 && <li>Sin comentarios.</li>}
                  {comments[p.id].map((c) => <li key={c.id}><b>{c.email}</b><br />{c.body}</li>)}
                </ul>
              )}
            </article>
          ))}
        </div>

        <IonFab vertical="bottom" horizontal="end" slot="fixed">
          <IonFabButton onClick={() => setForm({ open: true, post: null })} aria-label="Nueva publicacion">
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>

        {form.open && (
          <PostForm open post={form.post} users={users} saving={saving} onSave={save}
            onClose={() => setForm({ open: false, post: null })} />
        )}

        <IonAlert isOpen={!!toDelete} header="Borrar publicacion"
          message={toDelete ? `Se borrara "${toDelete.title}".` : ''}
          buttons={[{ text: 'Cancelar', role: 'cancel' }, { text: 'Borrar', role: 'destructive', handler: remove }]}
          onDidDismiss={() => setToDelete(null)} />

        <IonToast isOpen={!!toast} message={toast} duration={3000} onDidDismiss={() => setToast('')} />
      </IonContent>
    </IonPage>
  )
}

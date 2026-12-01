import { useCallback, useEffect, useRef, useState } from 'react'
import {
  IonButton, IonContent, IonIcon, IonSearchbar, IonSpinner, IonToast,
} from '@ionic/react'
import { heart, heartOutline, openOutline } from 'ionicons/icons'
import { GIPHY_KEY, getTrending, searchGifs } from '../services/giphy'

const FAV_KEY = 'giphy-favoritos'

const leerFavoritos = () => {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY)) || []
  } catch {
    return []
  }
}

export default function GiphyPage() {
  const [query, setQuery] = useState('')
  const [term, setTerm] = useState('') // lo que se busco de verdad
  const [gifs, setGifs] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [onlyFavs, setOnlyFavs] = useState(false)
  const [favs, setFavs] = useState(leerFavoritos)
  const [toast, setToast] = useState('')
  const pedido = useRef(0) // evita que una respuesta vieja pise a una nueva

  const cargar = useCallback(async (texto, offset = 0) => {
    const mio = ++pedido.current
    setLoading(true)
    setError('')
    try {
      const r = texto ? await searchGifs(texto, offset) : await getTrending(offset)
      if (mio !== pedido.current) return
      setGifs((prev) => (offset ? [...prev, ...r.gifs] : r.gifs))
      setTotal(r.total)
    } catch (e) {
      if (mio === pedido.current) setError(e.message)
    } finally {
      if (mio === pedido.current) setLoading(false)
    }
  }, [])

  useEffect(() => { if (GIPHY_KEY) cargar('') }, [cargar])

  const buscar = (e) => {
    e?.preventDefault?.()
    const t = query.trim()
    setTerm(t)
    setOnlyFavs(false)
    cargar(t)
  }

  const toggleFav = (gif) => {
    const existe = favs.some((f) => f.id === gif.id)
    const nuevos = existe ? favs.filter((f) => f.id !== gif.id) : [gif, ...favs]
    setFavs(nuevos)
    try { localStorage.setItem(FAV_KEY, JSON.stringify(nuevos)) } catch { /* sin almacenamiento */ }
    setToast(existe ? 'Quitado de favoritos' : 'Guardado en favoritos')
  }

  const lista = onlyFavs ? favs : gifs
  const hayMas = !onlyFavs && gifs.length < total

  if (!GIPHY_KEY) {
    return (
      <IonContent>
        <div className="center">
          <p className="error">Falta la clave de Giphy (VITE_GIPHY_KEY).</p>
        </div>
      </IonContent>
    )
  }

  return (
    <IonContent>
      <form onSubmit={buscar} className="buscador">
        <IonSearchbar value={query} placeholder="Buscar GIF (gato, futbol, risa...)" debounce={0}
          enterkeyhint="search" onKeyUp={(e) => { if (e.key === 'Enter') buscar() }}
          onIonInput={(e) => setQuery(e.detail.value || '')} onIonClear={() => { setQuery(''); setTerm(''); cargar('') }} />
        <div className="acciones centrar">
          <IonButton type="submit" size="small">Buscar</IonButton>
          <IonButton size="small" fill={onlyFavs ? 'solid' : 'outline'} onClick={() => setOnlyFavs((v) => !v)}>
            Favoritos ({favs.length})
          </IonButton>
        </div>
      </form>

      <p className="nota centrar">
        {onlyFavs ? 'Tus favoritos guardados en el telefono' : term ? `Resultados para "${term}"` : 'En tendencia ahora'}
      </p>

      {error && (
        <div className="center">
          <p className="error">{error}</p>
          <IonButton onClick={() => cargar(term)}>Reintentar</IonButton>
        </div>
      )}

      {!error && !loading && lista.length === 0 && (
        <div className="center"><p>{onlyFavs ? 'Aun no tienes favoritos.' : 'No se encontraron GIF.'}</p></div>
      )}

      <div className="gifs">
        {lista.map((g) => (
          <figure className="gif" key={g.id}>
            <img src={g.img} alt={g.title} loading="lazy" />
            <figcaption>
              <span>{g.title}</span>
              <span className="botones">
                <button type="button" aria-label="Favorito" onClick={() => toggleFav(g)}>
                  <IonIcon icon={favs.some((f) => f.id === g.id) ? heart : heartOutline} />
                </button>
                <a href={g.url} target="_blank" rel="noreferrer" aria-label="Abrir en Giphy"><IonIcon icon={openOutline} /></a>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      {loading && <div className="center"><IonSpinner name="crescent" /></div>}

      {hayMas && !loading && !error && (
        <div className="center"><IonButton onClick={() => cargar(term, gifs.length)}>Cargar mas</IonButton></div>
      )}

      <IonToast isOpen={!!toast} message={toast} duration={1500} onDidDismiss={() => setToast('')} />
    </IonContent>
  )
}

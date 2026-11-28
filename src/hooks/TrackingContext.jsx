import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import useTracking from './useTracking'
import { deleteTrack, loadPhotos, loadTracks, savePhoto } from '../services/storage'

const Ctx = createContext(null)

// Un solo seguimiento para toda la app, junto con el historial y las fotos guardadas.
export function TrackingProvider({ children }) {
  const tracking = useTracking()
  const [tracks, setTracks] = useState([])
  const [photos, setPhotos] = useState([])

  const refresh = useCallback(async () => {
    setTracks(await loadTracks())
    setPhotos(await loadPhotos())
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  // Se recarga el historial cada vez que se termina de guardar un recorrido
  useEffect(() => {
    if (tracking.saved > 0) refresh()
  }, [tracking.saved, refresh])

  const removeTrack = useCallback(async (id) => setTracks(await deleteTrack(id)), [])
  const addPhoto = useCallback(async (photo) => setPhotos(await savePhoto(photo)), [])

  return <Ctx.Provider value={{ ...tracking, tracks, photos, removeTrack, addPhoto, refresh }}>{children}</Ctx.Provider>
}

export const useApp = () => useContext(Ctx)

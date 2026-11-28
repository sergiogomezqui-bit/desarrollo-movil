import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'

// Los recorridos y las fotos se guardan como archivos JSON en el dispositivo.
const TRACKS_FILE = 'recorridos.json'
const PHOTOS_FILE = 'fotos.json'
const MAX_PHOTOS = 12

async function readJson(path) {
  try {
    const res = await Filesystem.readFile({ path, directory: Directory.Data, encoding: Encoding.UTF8 })
    const data = typeof res.data === 'string' ? res.data : await res.data.text()
    const parsed = JSON.parse(data)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeJson(path, list) {
  return Filesystem.writeFile({
    path,
    directory: Directory.Data,
    encoding: Encoding.UTF8,
    data: JSON.stringify(list),
  })
}

export const loadTracks = () => readJson(TRACKS_FILE)

export async function saveTrack(track) {
  const all = await readJson(TRACKS_FILE)
  all.unshift(track)
  await writeJson(TRACKS_FILE, all)
  return all
}

export async function deleteTrack(id) {
  const all = (await readJson(TRACKS_FILE)).filter((t) => t.id !== id)
  await writeJson(TRACKS_FILE, all)
  return all
}

export const loadPhotos = () => readJson(PHOTOS_FILE)

export async function savePhoto(photo) {
  const all = await readJson(PHOTOS_FILE)
  all.unshift(photo)
  const kept = all.slice(0, MAX_PHOTOS)
  await writeJson(PHOTOS_FILE, kept)
  return kept
}

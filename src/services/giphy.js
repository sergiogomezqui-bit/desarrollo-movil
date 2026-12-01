import axios from 'axios'

// La clave se pone en .env.production (VITE_GIPHY_KEY). Las claves de Giphy para web
// son publicas: van en el navegador y se limitan desde el panel de Giphy.
export const GIPHY_KEY = import.meta.env.VITE_GIPHY_KEY || ''

const giphy = axios.create({
  baseURL: 'https://api.giphy.com/v1/gifs',
  timeout: 10000,
})

giphy.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status
    if (err.code === 'ECONNABORTED') err.message = 'Giphy tardo demasiado en responder.'
    else if (!err.response) err.message = 'No hay conexion con Giphy.'
    else if (status === 401 || status === 403) err.message = 'La clave de Giphy no es valida o llego al limite.'
    else if (status === 429) err.message = 'Demasiadas peticiones a Giphy. Intenta en un momento.'
    else err.message = `Giphy respondio con error ${status}.`
    return Promise.reject(err)
  }
)

const LIMIT = 12

const clean = (list) =>
  list.map((g) => ({
    id: g.id,
    title: g.title || 'GIF sin titulo',
    url: g.url,
    img: g.images.fixed_height.url,
    still: g.images.fixed_height_still.url,
  }))

// GET /trending: los GIF del momento
export const getTrending = (offset = 0) =>
  giphy.get('/trending', { params: { api_key: GIPHY_KEY, limit: LIMIT, offset, rating: 'g' } }).then((r) => ({
    gifs: clean(r.data.data),
    total: r.data.pagination.total_count,
  }))

// GET /search: busca por texto
export const searchGifs = (q, offset = 0) =>
  giphy.get('/search', { params: { api_key: GIPHY_KEY, q, limit: LIMIT, offset, rating: 'g', lang: 'es' } }).then((r) => ({
    gifs: clean(r.data.data),
    total: r.data.pagination.total_count,
  }))

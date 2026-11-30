import axios from 'axios'

// API publica de pruebas. Acepta GET, POST, PUT y DELETE, pero no guarda los cambios
// de verdad: responde como si lo hiciera.
const api = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000,
})

// Convierte cualquier fallo de axios en un mensaje para mostrar en pantalla.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.code === 'ECONNABORTED') err.message = 'La API tardo demasiado en responder.'
    else if (!err.response) err.message = 'No hay conexion con la API.'
    else err.message = `La API respondio con error ${err.response.status}.`
    return Promise.reject(err)
  }
)

// GET: leer datos
export const getPosts = (limit = 12) => api.get('/posts', { params: { _limit: limit } }).then((r) => r.data)
export const getUsers = () => api.get('/users').then((r) => r.data)
export const getComments = (postId) => api.get(`/posts/${postId}/comments`).then((r) => r.data)

// POST: crear
export const createPost = (data) => api.post('/posts', data).then((r) => ({ data: r.data, status: r.status }))

// PUT: actualizar
export const updatePost = (id, data) => api.put(`/posts/${id}`, data).then((r) => ({ data: r.data, status: r.status }))

// DELETE: borrar
export const deletePost = (id) => api.delete(`/posts/${id}`).then((r) => ({ status: r.status }))

import api from './api'

// Quita los parámetros vacíos para no enviar "?fechaInicio=" al backend.
const limpiar = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
  )

// Cartelera filtrada por rango de fechas (GET /api/movies/search).
export const buscarPorFechas = ({ fechaInicio, fechaFin, genero, q } = {}) =>
  api
    .get('/movies/search', { params: limpiar({ fechaInicio, fechaFin, genero, q }) })
    .then((res) => res.data)

// Inventario / aforo por función y sala (GET /api/shows/inventory).
export const obtenerInventario = (filtros = {}) =>
  api.get('/shows/inventory', { params: limpiar(filtros) }).then((res) => res.data)

export const listarPeliculas = () => api.get('/movies').then((res) => res.data)
export const listarSalas = () => api.get('/salas').then((res) => res.data)

export const crearFuncion = (datos) => api.post('/shows', datos).then((res) => res.data)
export const actualizarFuncion = (id, datos) =>
  api.put(`/shows/${id}`, datos).then((res) => res.data)
export const cambiarEstadoFuncion = (id, activa) =>
  api.patch(`/shows/${id}/estado`, { activa }).then((res) => res.data)
export const eliminarFuncion = (id) => api.delete(`/shows/${id}`).then((res) => res.data)

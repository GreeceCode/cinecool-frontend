import { useCallback, useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import { buscarPorFechas } from '../services/showsApi'
import ShowsManagerModal from './ShowsManagerModal'
import './MoviesPage.css'

const MONEDA = 'S/'
const FORM_VACIO = {
  titulo: '',
  genero: '',
  duracion: '',
  clasificacion: '',
  fecha_estreno: '',
}

const mensajeError = (err, porDefecto) => err.response?.data?.message || porDefecto

const formatearFechaHora = (valor) =>
  valor
    ? new Date(valor).toLocaleString('es-PE', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : ''

const formatearFecha = (valor) => {
  if (!valor) return ''
  const limpia = String(valor).slice(0, 10)
  const partes = limpia.split('-')
  if (partes.length !== 3) return limpia
  const [anio, mes, dia] = partes
  return `${dia}/${mes}/${anio}`
}

const formatearPrecio = (valor) => `${MONEDA} ${Number(valor).toFixed(2)}`

const aFechaLocal = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const leerRolDesdeStorage = () => {
  try {
    return JSON.parse(localStorage.getItem('user'))?.rol?.toLowerCase() || ''
  } catch {
    return ''
  }
}

const hoyMasDias = (dias) => {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  return aFechaLocal(d)
}

const esProximoEstreno = (fechaEstreno) => {
  if (!fechaEstreno) return false
  const fechaLimpia = String(fechaEstreno).slice(0, 10)
  return fechaLimpia > hoyMasDias(0)
}

function Modal({ titulo, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="movies-overlay" onClick={onClose}>
      <div
        className="movies-modal"
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="movies-close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ×
        </button>
        {children}
      </div>
    </div>
  )
}

function MovieCard({ movie, esAdmin, mostrarEstreno, onDetalle, onEditar, onEliminar }) {
  const tono = (movie.id_pelicula * 47) % 360
  const proximo = esProximoEstreno(movie.fecha_estreno)

  return (
    <article className="movies-card">
      <div
        className="movies-poster"
        style={{ background: `linear-gradient(135deg, hsl(${tono} 58% 34%), #18181b)` }}
        aria-hidden="true"
      >
        {proximo && <span className="movies-poster-upcoming">PRÓXIMAMENTE</span>}
        <span className="movies-poster-letter">{movie.titulo.charAt(0).toUpperCase()}</span>
        <span className="movies-poster-tag">{movie.clasificacion}</span>
      </div>
      <div className="movies-card-body">
        <h3>{movie.titulo}</h3>
        <p className="movies-meta">
          {movie.genero} · {movie.duracion} min
        </p>
        {(mostrarEstreno || proximo) && movie.fecha_estreno && (
          <p className="movies-meta">
            Estreno: <strong>{formatearFecha(movie.fecha_estreno)}</strong>
          </p>
        )}
        {movie.proxima_funcion && !movie.funciones && (
          <p className="movies-meta">
            Próxima función: <strong>{formatearFechaHora(movie.proxima_funcion)}</strong>
          </p>
        )}
        {movie.precio_desde != null && (
          <p className="movies-precio-tag">Desde {formatearPrecio(movie.precio_desde)}</p>
        )}
        {movie.funciones && (
          <ul className="movies-chips" aria-label="Funciones en el rango de fechas">
            {movie.funciones.slice(0, 3).map((f) => (
              <li key={f.id_funcion}>
                {formatearFechaHora(f.fecha_hora)} · {f.sala} · {f.asientos_disponibles} libres
              </li>
            ))}
            {movie.funciones.length > 3 && <li>+{movie.funciones.length - 3} más</li>}
          </ul>
        )}
        <div className="movies-actions">
          <button
            type="button"
            className="movies-btn movies-btn-primary"
            onClick={() => onDetalle(movie.id_pelicula)}
          >
            Ver detalle
          </button>
          {esAdmin && (
            <>
              <button type="button" className="movies-btn" onClick={() => onEditar(movie)}>
                Editar
              </button>
              <button
                type="button"
                className="movies-btn movies-btn-danger"
                onClick={() => onEliminar(movie)}
              >
                Eliminar
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

function DetalleModal({ id, onClose }) {
  const [movie, setMovie] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelado = false
    api
      .get(`/movies/${id}`)
      .then((res) => {
        if (!cancelado) setMovie(res.data)
      })
      .catch((err) => {
        if (!cancelado) setError(mensajeError(err, 'No se pudo cargar el detalle'))
      })
    return () => {
      cancelado = true
    }
  }, [id])

  return (
    <Modal titulo="Detalle de la película" onClose={onClose}>
      {error && <div className="movies-error">{error}</div>}
      {!movie && !error && <p>Cargando…</p>}
      {movie && (
        <>
          <h2>{movie.titulo}</h2>
          <p className="movies-meta">
            {movie.genero} · {movie.duracion} min ·{' '}
            <span className="movies-badge">{movie.clasificacion}</span>
          </p>
          <p className="movies-meta">Estreno: {formatearFecha(movie.fecha_estreno)}</p>

          <h3 className="movies-subtitulo">Funciones disponibles</h3>
          {movie.funciones.length === 0 ? (
            <p className="movies-meta">No hay funciones programadas.</p>
          ) : (
            <ul className="movies-funciones">
              {movie.funciones.map((f) => (
                <li key={f.id_funcion}>
                  <span>
                    <strong>{formatearFechaHora(f.fecha_hora)}</strong>
                    <br />
                    {f.sala} ({f.tipo_sala}) · {f.asientos_disponibles} asientos libres
                  </span>
                  <span className="movies-precio">{formatearPrecio(f.precio)}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Modal>
  )
}

function FormularioPelicula({ pelicula, generos, onGuardar, onClose }) {
  const editando = Boolean(pelicula)
  const [form, setForm] = useState(
    pelicula
      ? {
          titulo: pelicula.titulo,
          genero: pelicula.genero,
          duracion: String(pelicula.duracion),
          clasificacion: pelicula.clasificacion,
          fecha_estreno: pelicula.fecha_estreno ? String(pelicula.fecha_estreno).slice(0, 10) : '',
        }
      : FORM_VACIO
  )
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setError('')
    try {
      await onGuardar({ ...form, duracion: Number(form.duracion) })
    } catch (err) {
      setError(mensajeError(err, 'No se pudo guardar la película'))
      setGuardando(false)
    }
  }

  return (
    <Modal titulo={editando ? 'Editar película' : 'Nueva película'} onClose={onClose}>
      <h2>{editando ? 'Editar película' : 'Nueva película'}</h2>
      <form className="movies-form" onSubmit={enviar}>
        <label>
          Título
          <input
            className="movies-input"
            name="titulo"
            value={form.titulo}
            onChange={cambiar}
            maxLength={150}
            required
          />
        </label>
        <label>
          Género
          <input
            className="movies-input"
            name="genero"
            value={form.genero}
            onChange={cambiar}
            list="movies-generos"
            maxLength={50}
            required
          />
          <datalist id="movies-generos">
            {generos.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
        </label>
        <div className="movies-form-fila">
          <label>
            Duración (min)
            <input
              className="movies-input"
              type="number"
              name="duracion"
              min="1"
              value={form.duracion}
              onChange={cambiar}
              required
            />
          </label>
          <label>
            Clasificación
            <input
              className="movies-input"
              name="clasificacion"
              value={form.clasificacion}
              onChange={cambiar}
              placeholder="Ej: +14"
              maxLength={20}
              required
            />
          </label>
        </div>
        <label>
          Fecha de estreno
          <input
            className="movies-input"
            type="date"
            name="fecha_estreno"
            value={form.fecha_estreno}
            onChange={cambiar}
            required
          />
        </label>

        {error && <div className="movies-error">{error}</div>}

        <div className="movies-actions">
          <button
            type="submit"
            className="movies-btn movies-btn-primary"
            disabled={guardando}
          >
            {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Registrar'}
          </button>
          <button type="button" className="movies-btn" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function MoviesPage({ user = null }) {
  const [modo, setModo] = useState('cartelera')
  const [peliculas, setPeliculas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [genero, setGenero] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [fechaInicio, setFechaInicio] = useState('')
  const [fechaFin, setFechaFin] = useState('')
  const [gestionAbierta, setGestionAbierta] = useState(false)
  const [detalleId, setDetalleId] = useState(null)
  const [formAbierto, setFormAbierto] = useState(false)
  const [peliculaEditar, setPeliculaEditar] = useState(null)

  const esAdmin = useMemo(() => {
    const rolActual = user?.rol ? String(user.rol).toLowerCase() : leerRolDesdeStorage()
    return rolActual === 'admin'
  }, [user])

  const hayRango = Boolean(fechaInicio || fechaFin)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')

    if (fechaInicio && fechaFin && fechaInicio > fechaFin) {
      setError('La fecha "Desde" no puede ser posterior a "Hasta".')
      setPeliculas([])
      setCargando(false)
      return
    }

    try {
      if (fechaInicio || fechaFin) {
        setPeliculas(await buscarPorFechas({ fechaInicio, fechaFin }))
      } else {
        const res = await api.get('/movies')
        const lista = Array.isArray(res.data) ? res.data : []
        if (modo === 'proximos') {
          const hoy = hoyMasDias(0)
          const estrenos = lista
            .filter((p) => p.fecha_estreno && String(p.fecha_estreno).slice(0, 10) > hoy)
            .sort((a, b) => String(a.fecha_estreno).localeCompare(String(b.fecha_estreno)))
          setPeliculas(estrenos)
        } else {
          setPeliculas(lista)
        }
      }
    } catch (err) {
      setError(
        mensajeError(
          err,
          'No se pudo conectar con el servidor. ¿Está corriendo el backend en el puerto 4000?'
        )
      )
      setPeliculas([])
    } finally {
      setCargando(false)
    }
  }, [modo, fechaInicio, fechaFin])

  useEffect(() => {
    cargar()
  }, [cargar])

  const generos = useMemo(
    () => [...new Set(peliculas.map((p) => p.genero))].sort((a, b) => a.localeCompare(b)),
    [peliculas]
  )

  const filtradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return peliculas.filter(
      (p) =>
        (!genero || p.genero === genero) &&
        (!texto || p.titulo.toLowerCase().includes(texto))
    )
  }, [peliculas, genero, busqueda])

  const cambiarModo = (nuevo) => {
    setModo(nuevo)
    setGenero('')
    setFechaInicio('')
    setFechaFin('')
  }

  const aplicarRango = (inicio, fin) => {
    setGenero('')
    setFechaInicio(inicio)
    setFechaFin(fin)
  }

  const cerrarDetalle = useCallback(() => setDetalleId(null), [])
  const cerrarForm = useCallback(() => {
    setFormAbierto(false)
    setPeliculaEditar(null)
  }, [])

  const abrirNueva = () => {
    setPeliculaEditar(null)
    setFormAbierto(true)
  }

  const abrirEditar = (movie) => {
    setPeliculaEditar(movie)
    setFormAbierto(true)
  }

  const guardar = async (datos) => {
    const esNueva = !peliculaEditar
    if (esNueva) {
      await api.post('/movies', datos)
    } else {
      await api.put(`/movies/${peliculaEditar.id_pelicula}`, datos)
    }
    cerrarForm()
    if (esNueva && modo !== 'cartelera') {
      cambiarModo('cartelera')
    } else {
      await cargar()
    }
  }

  const eliminar = async (movie) => {
    const confirmado = window.confirm(
      `¿Eliminar "${movie.titulo}"? También se borrarán sus funciones. No se puede eliminar si ya tiene entradas vendidas.`
    )
    if (!confirmado) return
    try {
      await api.delete(`/movies/${movie.id_pelicula}`)
      await cargar()
    } catch (err) {
      setError(mensajeError(err, 'No se pudo eliminar la película'))
    }
  }

  const mensajeVacio =
    peliculas.length > 0
      ? 'Ninguna película coincide con los filtros.'
      : hayRango
        ? 'No hay películas con funciones en ese rango de fechas.'
        : modo === 'proximos'
          ? 'No hay próximos estrenos programados por ahora.'
          : 'Aún no hay películas registradas.'

  return (
    <main className="movies-page">
      <header className="movies-header">
        <div>
          <h1>{esAdmin ? 'Gestión de Películas y Cartelera' : 'Cartelera CineCool'}</h1>
          <p className="movies-subtitle">
            {esAdmin
              ? 'Administra títulos, horarios, salas y disponibilidad de funciones.'
              : 'Explora las películas disponibles, próximos estrenos y filtra por género o fecha.'}
          </p>
        </div>
        {esAdmin && (
          <div className="movies-actions movies-header-acciones">
            <button type="button" className="movies-btn" onClick={() => setGestionAbierta(true)}>
              Gestionar funciones
            </button>
            <button type="button" className="movies-btn movies-btn-primary" onClick={abrirNueva}>
              + Nueva película
            </button>
          </div>
        )}
      </header>

      <div className="movies-filter-panel">
        <div className="movies-toolbar">
          <div className="movies-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={!hayRango && modo === 'cartelera'}
              className={`movies-tab ${!hayRango && modo === 'cartelera' ? 'activo' : ''}`}
              onClick={() => cambiarModo('cartelera')}
            >
              Cartelera
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!hayRango && modo === 'proximos'}
              className={`movies-tab ${!hayRango && modo === 'proximos' ? 'activo' : ''}`}
              onClick={() => cambiarModo('proximos')}
            >
              Próximos estrenos
            </button>
          </div>

          <select
            className="movies-input"
            value={genero}
            onChange={(e) => setGenero(e.target.value)}
            aria-label="Filtrar por género"
          >
            <option value="">Todos los géneros</option>
            {generos.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <input
            type="search"
            className="movies-input"
            placeholder="Buscar por título"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar por título"
          />
        </div>

        <div className="movies-toolbar movies-fechas" role="group" aria-label="Filtrar por fechas">
          <label className="movies-fecha">
            Desde
            <input
              type="date"
              className="movies-input"
              value={fechaInicio}
              max={fechaFin || undefined}
              onChange={(e) => setFechaInicio(e.target.value)}
            />
          </label>
          <label className="movies-fecha">
            Hasta
            <input
              type="date"
              className="movies-input"
              value={fechaFin}
              min={fechaInicio || undefined}
              onChange={(e) => setFechaFin(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="movies-btn"
            onClick={() => aplicarRango(hoyMasDias(0), hoyMasDias(0))}
          >
            Hoy
          </button>
          <button
            type="button"
            className="movies-btn"
            onClick={() => aplicarRango(hoyMasDias(0), hoyMasDias(6))}
          >
            Próximos 7 días
          </button>
          {hayRango && (
            <button type="button" className="movies-btn" onClick={() => aplicarRango('', '')}>
              Limpiar fechas
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="movies-error" role="alert">
          {error}
        </div>
      )}

      {cargando ? (
        <p className="movies-vacio">Cargando películas…</p>
      ) : filtradas.length === 0 ? (
        !error && (
          <div className="movies-vacio-box">
            <p className="movies-vacio">{mensajeVacio}</p>
            {!hayRango && modo === 'proximos' && (
              <div className="movies-vacio-acciones">
                <button
                  type="button"
                  className="movies-btn movies-btn-primary"
                  onClick={() => cambiarModo('cartelera')}
                >
                  Volver a Cartelera
                </button>
              </div>
            )}
          </div>
        )
      ) : (
        <section className="movies-grid">
          {filtradas.map((movie) => (
            <MovieCard
              key={movie.id_pelicula}
              movie={movie}
              onDetalle={setDetalleId}
              esAdmin={esAdmin}
              mostrarEstreno={!hayRango && modo === 'proximos'}
              onEditar={abrirEditar}
              onEliminar={eliminar}
            />
          ))}
        </section>
      )}

      {detalleId && <DetalleModal id={detalleId} onClose={cerrarDetalle} />}

      {gestionAbierta && (
        <ShowsManagerModal onClose={() => setGestionAbierta(false)} onCambios={cargar} />
      )}

      {formAbierto && (
        <FormularioPelicula
          pelicula={peliculaEditar}
          generos={generos}
          onGuardar={guardar}
          onClose={cerrarForm}
        />
      )}
    </main>
  )
}
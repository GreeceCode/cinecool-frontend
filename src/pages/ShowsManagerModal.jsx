import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  actualizarFuncion,
  cambiarEstadoFuncion,
  crearFuncion,
  eliminarFuncion,
  listarPeliculas,
  listarSalas,
  obtenerInventario,
} from '../services/showsApi'
import './ShowsManager.css'

const MONEDA = 'S/'

const mensajeError = (err, porDefecto) => err.response?.data?.message || porDefecto

const dosDigitos = (n) => String(n).padStart(2, '0')
const aFechaLocal = (d) =>
  `${d.getFullYear()}-${dosDigitos(d.getMonth() + 1)}-${dosDigitos(d.getDate())}`
const sumarDias = (dias) => {
  const d = new Date()
  d.setDate(d.getDate() + dias)
  return aFechaLocal(d)
}

const formatearFechaHora = (valor) =>
  new Date(valor).toLocaleString('es-PE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })

const formatearPrecio = (valor) => `${MONEDA} ${Number(valor).toFixed(2)}`

function Ventana({ titulo, onClose, escActivo = true, superior = false, children }) {
  useEffect(() => {
    if (!escActivo) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, escActivo])

  return (
    <div
      className={`movies-overlay ${superior ? 'shows-overlay-superior' : ''}`}
      onClick={onClose}
    >
      <div
        className={`movies-modal ${superior ? '' : 'shows-modal'}`}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="movies-close" onClick={onClose} aria-label="Cerrar">
          ×
        </button>
        {children}
      </div>
    </div>
  )
}

function StockCelda({ funcion }) {
  const { capacidad, disponibles, ocupacion_pct: pct, estado_stock: estado } = funcion
  const nivel = pct >= 90 ? 'critico' : pct >= 60 ? 'medio' : 'bajo'

  return (
    <div className="shows-stock">
      <div className="shows-stock-texto">
        <strong>{disponibles}</strong> / {capacidad} libres
        {estado === 'agotada' && <span className="shows-etiqueta shows-etiqueta-roja">Agotada</span>}
        {estado === 'sin_asientos' && (
          <span className="shows-etiqueta shows-etiqueta-ambar">Sala sin asientos</span>
        )}
      </div>
      <div
        className="shows-barra"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Ocupación ${pct}%`}
      >
        <div className={`shows-barra-relleno shows-${nivel}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="shows-stock-pct">{pct}% ocupada</span>
    </div>
  )
}

function FormularioFuncion({ funcion, peliculas, salas, onGuardar, onClose }) {
  const editando = Boolean(funcion)
  const bloqueada = editando && funcion.detalles > 0 // con entradas registradas no se cambia película ni sala

  const [form, setForm] = useState(
    funcion
      ? {
          id_pelicula: String(funcion.id_pelicula),
          id_sala: String(funcion.id_sala),
          fecha_hora: funcion.fecha_hora.slice(0, 16),
          precio: String(funcion.precio),
        }
      : { id_pelicula: '', id_sala: '', fecha_hora: '', precio: '' }
  )
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setError('')
    try {
      await onGuardar({
        id_pelicula: Number(form.id_pelicula),
        id_sala: Number(form.id_sala),
        fecha_hora: form.fecha_hora,
        precio: Number(form.precio),
      })
    } catch (err) {
      setError(mensajeError(err, 'No se pudo guardar la función'))
      setGuardando(false)
    }
  }

  return (
    <Ventana titulo={editando ? 'Modificar función' : 'Nueva función'} onClose={onClose} superior>
      <h2>{editando ? 'Modificar función' : 'Nueva función'}</h2>
      <form className="movies-form" onSubmit={enviar}>
        {bloqueada && (
          <p className="movies-meta">
            Esta función ya tiene {funcion.detalles} entrada(s) registrada(s): solo puedes cambiar
            la fecha, la hora y el precio.
          </p>
        )}
        <label>
          Película
          <select
            className="movies-input"
            name="id_pelicula"
            value={form.id_pelicula}
            onChange={cambiar}
            disabled={bloqueada}
            required
          >
            <option value="">Selecciona una película</option>
            {peliculas.map((p) => (
              <option key={p.id_pelicula} value={p.id_pelicula}>
                {p.titulo} ({p.duracion} min)
              </option>
            ))}
          </select>
        </label>
        <label>
          Sala
          <select
            className="movies-input"
            name="id_sala"
            value={form.id_sala}
            onChange={cambiar}
            disabled={bloqueada}
            required
          >
            <option value="">Selecciona una sala</option>
            {salas.map((s) => (
              <option key={s.id_sala} value={s.id_sala}>
                {s.nombre} · {s.tipo} · {s.capacidad} asientos
              </option>
            ))}
          </select>
        </label>
        <div className="movies-form-fila">
          <label>
            Fecha y hora
            <input
              className="movies-input"
              type="datetime-local"
              name="fecha_hora"
              value={form.fecha_hora}
              onChange={cambiar}
              required
            />
          </label>
          <label>
            Precio ({MONEDA})
            <input
              className="movies-input"
              type="number"
              name="precio"
              min="0.1"
              step="0.1"
              value={form.precio}
              onChange={cambiar}
              required
            />
          </label>
        </div>

        {error && (
          <div className="movies-error" role="alert">
            {error}
          </div>
        )}

        <div className="movies-actions">
          <button type="submit" className="movies-btn movies-btn-primary" disabled={guardando}>
            {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear función'}
          </button>
          <button type="button" className="movies-btn" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </Ventana>
  )
}

export default function ShowsManagerModal({ onClose, onCambios }) {
  const [filtros, setFiltros] = useState({
    fechaInicio: aFechaLocal(new Date()),
    fechaFin: sumarDias(14),
    idPelicula: '',
    idSala: '',
    incluirInactivas: false,
  })
  const [datos, setDatos] = useState({ resumen: null, funciones: [] })
  const [peliculas, setPeliculas] = useState([])
  const [salas, setSalas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [formulario, setFormulario] = useState(null) // null | { funcion: obj | null }
  const [ocupadaId, setOcupadaId] = useState(null)

  const cargar = useCallback(async () => {
    if (filtros.fechaInicio && filtros.fechaFin && filtros.fechaInicio > filtros.fechaFin) {
      setError('La fecha "Desde" no puede ser posterior a "Hasta".')
      setDatos({ resumen: null, funciones: [] })
      setCargando(false)
      return
    }
    setCargando(true)
    setError('')
    try {
      const res = await obtenerInventario({
        fechaInicio: filtros.fechaInicio,
        fechaFin: filtros.fechaFin,
        id_pelicula: filtros.idPelicula,
        id_sala: filtros.idSala,
        incluirInactivas: filtros.incluirInactivas ? 'true' : '',
      })
      setDatos(res)
    } catch (err) {
      setError(mensajeError(err, 'No se pudo cargar el inventario de funciones'))
      setDatos({ resumen: null, funciones: [] })
    } finally {
      setCargando(false)
    }
  }, [filtros])

  useEffect(() => {
    cargar()
  }, [cargar])

  useEffect(() => {
    Promise.all([listarPeliculas(), listarSalas()])
      .then(([p, s]) => {
        setPeliculas(p)
        setSalas(s)
      })
      .catch((err) => setError(mensajeError(err, 'No se pudieron cargar películas y salas')))
  }, [])

  const cambiarFiltro = (e) => {
    const { name, value, type, checked } = e.target
    setFiltros((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  // Cierra el panel avisando a la cartelera para que se refresque si hubo cambios.
  const [huboCambios, setHuboCambios] = useState(false)
  const cerrar = useCallback(() => {
    if (huboCambios && onCambios) onCambios()
    onClose()
  }, [huboCambios, onCambios, onClose])

  const cerrarFormulario = useCallback(() => setFormulario(null), [])

  // Lanza el error hacia el formulario para que lo muestre.
  const guardar = async (datosForm) => {
    if (formulario.funcion) {
      await actualizarFuncion(formulario.funcion.id_funcion, datosForm)
    } else {
      await crearFuncion(datosForm)
    }
    setHuboCambios(true)
    setFormulario(null)
    await cargar()
  }

  const alternarEstado = async (f) => {
    const mensaje = f.activa
      ? f.vendidos > 0
        ? `Esta función tiene ${f.vendidos} entrada(s) vendida(s). ¿Desactivarla igual? Dejará de mostrarse en la cartelera y en la selección de asientos.`
        : '¿Desactivar esta función? Dejará de mostrarse en la cartelera.'
      : null
    if (mensaje && !window.confirm(mensaje)) return

    setOcupadaId(f.id_funcion)
    setError('')
    try {
      await cambiarEstadoFuncion(f.id_funcion, !f.activa)
      setHuboCambios(true)
      await cargar()
    } catch (err) {
      setError(mensajeError(err, 'No se pudo cambiar el estado de la función'))
    } finally {
      setOcupadaId(null)
    }
  }

  const eliminar = async (f) => {
    if (!window.confirm(`¿Eliminar definitivamente la función de "${f.pelicula}" del ${formatearFechaHora(f.fecha_hora)}?`)) {
      return
    }
    setOcupadaId(f.id_funcion)
    setError('')
    try {
      await eliminarFuncion(f.id_funcion)
      setHuboCambios(true)
      await cargar()
    } catch (err) {
      setError(mensajeError(err, 'No se pudo eliminar la función'))
    } finally {
      setOcupadaId(null)
    }
  }

  const resumen = datos.resumen
  const hayFiltros = useMemo(
    () => Boolean(filtros.idPelicula || filtros.idSala || filtros.incluirInactivas),
    [filtros]
  )

  return (
    <>
      <Ventana titulo="Gestión de funciones" onClose={cerrar} escActivo={!formulario}>
        <div className="shows-encabezado">
          <h2>Gestión de funciones</h2>
          <button
            type="button"
            className="movies-btn movies-btn-primary"
            onClick={() => setFormulario({ funcion: null })}
          >
            + Nueva función
          </button>
        </div>

        <div className="shows-filtros">
          <label>
            Desde
            <input
              className="movies-input"
              type="date"
              name="fechaInicio"
              value={filtros.fechaInicio}
              max={filtros.fechaFin || undefined}
              onChange={cambiarFiltro}
            />
          </label>
          <label>
            Hasta
            <input
              className="movies-input"
              type="date"
              name="fechaFin"
              value={filtros.fechaFin}
              min={filtros.fechaInicio || undefined}
              onChange={cambiarFiltro}
            />
          </label>
          <label>
            Película
            <select
              className="movies-input"
              name="idPelicula"
              value={filtros.idPelicula}
              onChange={cambiarFiltro}
            >
              <option value="">Todas</option>
              {peliculas.map((p) => (
                <option key={p.id_pelicula} value={p.id_pelicula}>
                  {p.titulo}
                </option>
              ))}
            </select>
          </label>
          <label>
            Sala
            <select
              className="movies-input"
              name="idSala"
              value={filtros.idSala}
              onChange={cambiarFiltro}
            >
              <option value="">Todas</option>
              {salas.map((s) => (
                <option key={s.id_sala} value={s.id_sala}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="shows-check">
            <input
              type="checkbox"
              name="incluirInactivas"
              checked={filtros.incluirInactivas}
              onChange={cambiarFiltro}
            />
            Mostrar desactivadas
          </label>
        </div>

        {resumen && (
          <div className="shows-resumen">
            <div>
              <strong>{resumen.funciones_activas}</strong>
              <span>funciones activas</span>
            </div>
            <div>
              <strong>{resumen.entradas_vendidas}</strong>
              <span>entradas vendidas</span>
            </div>
            <div>
              <strong>{resumen.entradas_disponibles}</strong>
              <span>entradas disponibles</span>
            </div>
            <div>
              <strong>{resumen.funciones_agotadas}</strong>
              <span>funciones agotadas</span>
            </div>
          </div>
        )}

        {error && (
          <div className="movies-error" role="alert">
            {error}
          </div>
        )}

        {cargando ? (
          <p className="movies-vacio">Cargando funciones…</p>
        ) : datos.funciones.length === 0 ? (
          !error && (
            <p className="movies-vacio">
              No hay funciones en ese rango{hayFiltros ? ' con los filtros elegidos' : ''}.
            </p>
          )
        ) : (
          <div className="shows-tabla-wrap">
            <table className="shows-tabla">
              <thead>
                <tr>
                  <th>Película</th>
                  <th>Sala</th>
                  <th>Fecha y hora</th>
                  <th>Precio</th>
                  <th>Stock de asientos</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {datos.funciones.map((f) => (
                  <tr key={f.id_funcion} className={f.activa ? '' : 'shows-inactiva'}>
                    <td>
                      <strong>{f.pelicula}</strong>
                    </td>
                    <td>
                      {f.sala}
                      <br />
                      <span className="movies-meta">{f.tipo_sala}</span>
                    </td>
                    <td>{formatearFechaHora(f.fecha_hora)}</td>
                    <td className="movies-precio">{formatearPrecio(f.precio)}</td>
                    <td>
                      <StockCelda funcion={f} />
                    </td>
                    <td>
                      <span
                        className={`shows-etiqueta ${f.activa ? 'shows-etiqueta-verde' : 'shows-etiqueta-gris'}`}
                      >
                        {f.activa ? 'Activa' : 'Desactivada'}
                      </span>
                    </td>
                    <td>
                      <div className="shows-acciones">
                        <button
                          type="button"
                          className="movies-btn"
                          disabled={ocupadaId === f.id_funcion}
                          onClick={() => setFormulario({ funcion: f })}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="movies-btn"
                          disabled={ocupadaId === f.id_funcion}
                          onClick={() => alternarEstado(f)}
                        >
                          {f.activa ? 'Desactivar' : 'Activar'}
                        </button>
                        <button
                          type="button"
                          className="movies-btn movies-btn-danger"
                          disabled={ocupadaId === f.id_funcion || f.detalles > 0}
                          title={
                            f.detalles > 0
                              ? 'Tiene entradas registradas: desactívala en lugar de eliminarla'
                              : 'Eliminar función'
                          }
                          onClick={() => eliminar(f)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Ventana>

      {formulario && (
        <FormularioFuncion
          funcion={formulario.funcion}
          peliculas={peliculas}
          salas={salas}
          onGuardar={guardar}
          onClose={cerrarFormulario}
        />
      )}
    </>
  )
}

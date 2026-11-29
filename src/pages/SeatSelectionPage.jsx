import { useState, useEffect } from 'react';
import api from '../services/api';
import './SeatSelectionPage.css';

const formatearHoraFuncion = (valor) => {
  if (!valor) return '';
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return valor;
  return fecha.toLocaleString('es-PE', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function SeatSelectionPage({ user, onNavigateToMovies }) {
  const [funciones, setFunciones] = useState([]);
  const [funcionSeleccionada, setFuncionSeleccionada] = useState(null);
  const [asientos, setAsientos] = useState([]);
  const [asientosSeleccionados, setAsientosSeleccionados] = useState([]);
  const [compraExitosa, setCompraExitosa] = useState(null);
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    let activo = true;
    api.get('/reservations/functions')
      .then((res) => {
        if (activo) setFunciones(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => console.error('Error al cargar funciones:', err));
    return () => {
      activo = false;
    };
  }, []);

  const handleSeleccionarFuncion = (funcion) => {
    setFuncionSeleccionada(funcion);
    setAsientosSeleccionados([]);
    setCompraExitosa(null);
    api.get(`/reservations/seats/${funcion.id_funcion}`)
      .then((res) => setAsientos(Array.isArray(res.data) ? res.data : []))
      .catch((err) => console.error('Error al cargar asientos:', err));
  };

  const toggleAsiento = (asiento) => {
    if (asiento.estado === 'Ocupado') return;

    if (asientosSeleccionados.includes(asiento.id_asiento)) {
      setAsientosSeleccionados(asientosSeleccionados.filter((id) => id !== asiento.id_asiento));
    } else {
      setAsientosSeleccionados([...asientosSeleccionados, asiento.id_asiento]);
    }
  };

  const handleCheckout = () => {
    if (asientosSeleccionados.length === 0 || !funcionSeleccionada) {
      alert('Por favor selecciona al menos un asiento.');
      return;
    }

    const precioUnitario = Number(funcionSeleccionada.precio);
    const total = asientosSeleccionados.length * precioUnitario;

    const itemsCompra = asientosSeleccionados.map((idAsiento) => ({
      id_funcion: funcionSeleccionada.id_funcion,
      id_asiento: idAsiento,
      precio_unitario: precioUnitario,
      subtotal: precioUnitario,
    }));

    const payload = {
      id_usuario: user?.id || user?.id_usuario || 1,
      total,
      metodo_pago: 'Tarjeta',
      itemsCompra,
    };

    setProcesando(true);
    api.post('/reservations/checkout', payload)
      .then((res) => {
        setCompraExitosa({
          id_compra: res.data.id_compra || 'N/D',
          pelicula: funcionSeleccionada.pelicula,
          sala: funcionSeleccionada.sala,
          total,
          cantidadAsientos: asientosSeleccionados.length,
        });
        setAsientosSeleccionados([]);
      })
      .catch((err) => {
        console.error('Error en el checkout:', err);
        alert('Hubo un error al procesar la reserva.');
      })
      .finally(() => setProcesando(false));
  };

  const asientosPorFila = asientos.reduce((acc, asiento) => {
    const fila = asiento.fila || 'A';
    if (!acc[fila]) acc[fila] = [];
    acc[fila].push(asiento);
    return acc;
  }, {});

  return (
    <section className="seats-page">
      <div className="seats-header">
        <div>
          <h2 className="seats-title">Selección de Asientos</h2>
          <p className="seats-subtitle-desc">
            Elige una función y selecciona tus butacas disponibles antes de confirmar.
          </p>
        </div>
      </div>

      {compraExitosa ? (
        <div className="seats-success-card">
          <h3 className="seats-success-heading">¡Reserva confirmada!</h3>
          <p className="seats-function-meta">Tu compra se procesó correctamente en CineCool.</p>

          <div className="seats-success-box">
            <p><strong>N° de Compra:</strong> #{compraExitosa.id_compra}</p>
            <p><strong>Película:</strong> {compraExitosa.pelicula}</p>
            <p><strong>Sala:</strong> {compraExitosa.sala}</p>
            <p><strong>Asientos reservados:</strong> {compraExitosa.cantidadAsientos}</p>
            <p className="seats-success-total">Total Pagado: S/. {compraExitosa.total.toFixed(2)}</p>
          </div>

          <div className="seats-success-actions">
            <button
              type="button"
              onClick={() => {
                setCompraExitosa(null);
                setFuncionSeleccionada(null);
              }}
              className="seats-btn-checkout"
            >
              Hacer otra reserva
            </button>

            {onNavigateToMovies && (
              <button
                type="button"
                onClick={onNavigateToMovies}
                className="seats-btn-secondary"
              >
                Ver Cartelera
              </button>
            )}
          </div>
        </div>
      ) : !funcionSeleccionada ? (
        <div>
          <h3 className="seats-subtitle">Funciones disponibles</h3>
          {funciones.length === 0 ? (
            <div className="seats-empty-card">
              <p className="seats-function-meta">No hay funciones activas disponibles en este momento.</p>
            </div>
          ) : (
            <div className="seats-functions-grid">
              {funciones.map((f) => (
                <article key={f.id_funcion} className="seats-function-card">
                  <p className="seats-function-movie">{f.pelicula}</p>
                  <p className="seats-function-meta">Sala: {f.sala}</p>
                  <p className="seats-function-meta">Horario: {formatearHoraFuncion(f.fecha_hora)}</p>
                  <p className="seats-function-price">S/. {Number(f.precio).toFixed(2)}</p>
                  <button
                    type="button"
                    onClick={() => handleSeleccionarFuncion(f)}
                    className="seats-btn-primary"
                  >
                    Elegir Asientos
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div>
          <button
            type="button"
            onClick={() => setFuncionSeleccionada(null)}
            className="seats-back-btn"
          >
            ← Volver a funciones
          </button>

          <div className="seats-panel">
            <div className="seats-panel-top">
              <div>
                <h3 className="seats-subtitle" style={{ marginBottom: '4px' }}>
                  {funcionSeleccionada.pelicula}
                </h3>
                <p className="seats-function-meta">
                  {funcionSeleccionada.sala} · {formatearHoraFuncion(funcionSeleccionada.fecha_hora)}
                </p>
              </div>
              <span className="seats-unit-badge">
                Entrada: S/. {Number(funcionSeleccionada.precio).toFixed(2)}
              </span>
            </div>

            <div className="seats-screen">Pantalla Principal</div>

            <div className="seats-rows">
              {Object.keys(asientosPorFila).map((fila) => (
                <div key={fila} className="seats-row">
                  <span className="seats-row-label">{fila}</span>
                  <div className="seats-row-items">
                    {asientosPorFila[fila].map((a) => {
                      const isSelected = asientosSeleccionados.includes(a.id_asiento);
                      const isOccupied = a.estado === 'Ocupado';

                      let seatClass = 'seat-btn--libre';
                      if (isOccupied) seatClass = 'seat-btn--ocupado';
                      else if (isSelected) seatClass = 'seat-btn--seleccionado';

                      return (
                        <button
                          type="button"
                          key={a.id_asiento}
                          onClick={() => toggleAsiento(a)}
                          disabled={isOccupied}
                          className={`seat-btn ${seatClass}`}
                          title={`Asiento ${a.fila}${a.numero}`}
                        >
                          {a.numero}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="seats-legend">
              <div className="seats-legend-item">
                <div className="seats-legend-swatch" style={{ backgroundColor: '#f3f4f6' }} />
                <span>Disponible</span>
              </div>
              <div className="seats-legend-item">
                <div className="seats-legend-swatch" style={{ backgroundColor: '#e50914', borderColor: '#e50914' }} />
                <span>Seleccionado</span>
              </div>
              <div className="seats-legend-item">
                <div className="seats-legend-swatch" style={{ backgroundColor: '#fee2e2', borderColor: '#fca5a5' }} />
                <span>Ocupado</span>
              </div>
            </div>

            <div className="seats-checkout-wrap">
              <button
                type="button"
                onClick={handleCheckout}
                disabled={asientosSeleccionados.length === 0 || procesando}
                className="seats-btn-checkout"
              >
                {procesando
                  ? 'Procesando...'
                  : `Confirmar Reserva (${asientosSeleccionados.length} ${
                      asientosSeleccionados.length === 1 ? 'asiento' : 'asientos'
                    }) · S/. ${(asientosSeleccionados.length * Number(funcionSeleccionada.precio)).toFixed(2)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
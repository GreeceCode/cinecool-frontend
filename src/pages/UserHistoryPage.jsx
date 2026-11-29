import { useEffect, useState } from 'react';
import { getUserHistory } from '../services/api';
import './UserHistoryPage.css';

export default function UserHistoryPage({ user }) {
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const userId = user?.id || user?.id_usuario;

  useEffect(() => {
    if (!userId) {
      setCargando(false);
      return;
    }

    setCargando(true);
    setError('');
    getUserHistory(userId)
      .then((data) => {
        setHistorial(data.historial || []);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setCargando(false);
      });
  }, [userId]);

  if (!user) {
    return (
      <section className="history-page">
        <div className="history-card">
          <p className="history-empty">Debes iniciar sesión para ver tu historial de compras.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="history-page">
      <div className="history-card">
        <h2 className="history-title">Mi Perfil e Historial de Compras</h2>
        <p className="history-user">
          <strong>Usuario:</strong> {user.nombre} ({user.email})
        </p>

        {cargando && <p className="history-user">Cargando historial…</p>}
        {error && <p className="history-error">{error}</p>}

        {!cargando && !error && historial.length === 0 && (
          <p className="history-empty">Aún no tienes compras registradas.</p>
        )}

        {!cargando && !error && historial.length > 0 && (
          <div className="history-table-wrap">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Compra #</th>
                  <th>Película</th>
                  <th>Sala / Función</th>
                  <th>Asiento</th>
                  <th>Fecha Compra</th>
                  <th>Pago</th>
                  <th style={{ textAlign: 'right' }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((item) => (
                  <tr key={item.id_detalle}>
                    <td><strong>#{item.id_compra}</strong></td>
                    <td><strong>{item.pelicula}</strong></td>
                    <td>
                      {item.sala} — {new Date(item.fecha_funcion).toLocaleString('es-PE')}
                    </td>
                    <td>
                      Fila {item.fila} · #{item.numero}
                    </td>
                    <td>
                      {new Date(item.fecha_compra).toLocaleString('es-PE')}
                    </td>
                    <td>{item.metodo_pago}</td>
                    <td className="history-subtotal">
                      S/ {Number(item.subtotal).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
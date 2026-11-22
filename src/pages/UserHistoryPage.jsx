import { useEffect, useState } from 'react';
import { getUserHistory } from '../services/api';

export default function UserHistoryPage({ user }) {
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) {
      setCargando(false);
      return;
    }

    setCargando(true);
    setError('');
    getUserHistory(user.id)
      .then((data) => {
        setHistorial(data.historial || []);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setCargando(false);
      });
  }, [user]);

  if (!user) {
    return (
      <div style={{ maxWidth: '700px', margin: '30px auto', padding: '20px', background: '#fff', borderRadius: '8px' }}>
        <p>Debes iniciar sesión para ver tu historial de compras.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '30px auto', padding: '24px', background: '#fff', borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
      <h2 style={{ marginBottom: '6px' }}>🎟️ Mi Perfil e Historial de Compras</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        <strong>Usuario:</strong> {user.nombre} ({user.email})
      </p>

      {cargando && <p>Cargando historial…</p>}
      {error && <p style={{ color: '#dc3545', fontWeight: 'bold' }}>{error}</p>}

      {!cargando && !error && historial.length === 0 && (
        <p style={{ color: '#666' }}>Aún no tienes compras registradas.</p>
      )}

      {!cargando && !error && historial.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#f1f3f5', textAlign: 'left' }}>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>Compra #</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>Película</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>Sala / Función</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>Asiento</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>Fecha Compra</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>Pago</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {historial.map((item) => (
                <tr key={item.id_detalle}>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee' }}>#{item.id_compra}</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee', fontWeight: '600' }}>{item.pelicula}</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
                    {item.sala} — {new Date(item.fecha_funcion).toLocaleString('es-PE')}
                  </td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
                    Fila {item.fila} · #{item.numero}
                  </td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
                    {new Date(item.fecha_compra).toLocaleString('es-PE')}
                  </td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee' }}>{item.metodo_pago}</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee', fontWeight: 'bold' }}>
                    S/ {Number(item.subtotal).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
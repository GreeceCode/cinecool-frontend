import { useEffect, useState } from 'react';
import { getDeletedRecords } from '../services/api';

export default function AuditPage({ user }) {
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const esAdmin = user?.rol?.toLowerCase() === 'admin';

  useEffect(() => {
    if (!esAdmin) {
      setCargando(false);
      return;
    }

    setCargando(true);
    setError('');
    getDeletedRecords(user.rol)
      .then((data) => {
        setRegistros(data.registros || []);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setCargando(false);
      });
  }, [user, esAdmin]);

  if (!esAdmin) {
    return (
      <div style={{ maxWidth: '700px', margin: '30px auto', padding: '20px', background: '#fff', borderRadius: '8px', color: '#dc3545', fontWeight: 'bold' }}>
        Acceso restringido: solo administradores pueden ver el Panel de Auditoría.
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '30px auto', padding: '24px', background: '#fff', borderRadius: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
      <h2 style={{ marginBottom: '6px' }}>🛡️ Panel de Auditoría — Registros Eliminados / Inactivos</h2>
      <p style={{ color: '#666', marginBottom: '20px' }}>
        Control de registros inhabilitados, cancelados o eliminados lógicamente en el sistema.
      </p>

      {cargando && <p>Cargando registros de auditoría…</p>}
      {error && <p style={{ color: '#dc3545', fontWeight: 'bold' }}>{error}</p>}

      {!cargando && !error && registros.length === 0 && (
        <p style={{ color: '#666' }}>No hay registros eliminados o inactivos por el momento.</p>
      )}

      {!cargando && !error && registros.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#f1f3f5', textAlign: 'left' }}>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>Tipo</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>ID</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>Detalle</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>Dato extra</th>
                <th style={{ padding: '10px', borderBottom: '1px solid #dee2e6' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {registros.map((reg, idx) => (
                <tr key={`${reg.tipo_registro}-${reg.id_registro}-${idx}`}>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee', fontWeight: 'bold' }}>{reg.tipo_registro}</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee' }}>#{reg.id_registro}</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee' }}>{reg.detalle}</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee' }}>{reg.extra || '—'}</td>
                  <td style={{ padding: '10px', borderBottom: '1px solid #eee', color: '#dc3545', fontWeight: 'bold' }}>
                    {String(reg.estado_actual)}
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
import { useEffect, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import api from '../services/api';

export default function ReportsPage({ user }) {
  const [fechaInicio, setFechaInicio] = useState('2026-01-01');
  const [fechaFin, setFechaFin] = useState('2026-12-31');
  const [ventas, setVentas] = useState([]);
  const [kpis, setKpis] = useState({
    totalIngresos: 0,
    promedioGasto: 0,
    ventaMaxima: 0,
    ventaMinima: 0,
    peliculaMaxRecaudacion: '—',
    funcionMinAfluencia: '—',
  });
  const [financiero, setFinanciero] = useState({
    ingresosBrutos: 0,
    utilidadEstimada: 0,
    totalOperaciones: 0,
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const esAdmin = user?.rol?.toLowerCase() === 'admin';

  const mostrarToast = (mensaje) => {
    setToast(mensaje);
    setTimeout(() => {
      setToast((actual) => (actual === mensaje ? '' : actual));
    }, 3500);
  };

  const cargarReportes = async () => {
    if (!esAdmin) return;

    setCargando(true);
    setError('');
    try {
      const [resVentas, resKpis, resFinanciero] = await Promise.all([
        api.get('/reports/sales-by-date', { params: { fechaInicio, fechaFin } }),
        api.get('/reports/kpis'),
        api.get('/reports/financial', { params: { fechaInicio, fechaFin } }),
      ]);

      const listaVentas = Array.isArray(resVentas.data) ? resVentas.data : [];
      setVentas(listaVentas);
      if (resKpis.data) setKpis(resKpis.data);
      if (resFinanciero.data) setFinanciero(resFinanciero.data);

      if (listaVentas.length === 0) {
        mostrarToast(`No se encontraron reportes entre ${fechaInicio} y ${fechaFin}.`);
      }
    } catch (err) {
      console.error('Error cargando reportes:', err);
      setError(err.response?.data?.message || 'Error al cargar los reportes.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (esAdmin) {
      cargarReportes();
    }
  }, [esAdmin]);

  const eliminarFilaReporte = async (id) => {
    const confirmar = window.confirm(`¿Deseas eliminar el registro #${id} de la vista de reportes?`);
    if (!confirmar) return;

    try {
      // Si tienes endpoint en backend, descomenta la siguiente línea y ajusta la ruta:
      // await api.delete(`/reports/sales/${id}`);
      setVentas((prev) => prev.filter((item) => item.id !== id));
      mostrarToast(`Registro #${id} eliminado del reporte.`);
    } catch (err) {
      console.error('Error eliminando reporte:', err);
      setError(err.response?.data?.message || 'No se pudo eliminar el registro.');
    }
  };

  const exportarPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text('CineCool - Reporte de Ventas e Indicadores', 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Periodo: ${fechaInicio} al ${fechaFin}`, 14, 25);

    doc.setTextColor(20);
    doc.setFontSize(11);
    doc.text(
      `Ingresos brutos: S/. ${Number(financiero.ingresosBrutos || 0).toFixed(2)}   |   Utilidad est.: S/. ${Number(financiero.utilidadEstimada || 0).toFixed(2)}`,
      14,
      34
    );
    doc.text(
      `Promedio compra: S/. ${Number(kpis.promedioGasto || 0).toFixed(2)}   |   Max: S/. ${Number(kpis.ventaMaxima || 0).toFixed(2)}   |   Min: S/. ${Number(kpis.ventaMinima || 0).toFixed(2)}`,
      14,
      40
    );
    doc.text(`Mayor recaudacion: ${kpis.peliculaMaxRecaudacion || '—'}`, 14, 46);
    doc.text(`Menor afluencia: ${kpis.funcionMinAfluencia || '—'}`, 14, 52);

    const filas = ventas.map((v) => [
      `#${v.id}`,
      v.fecha ?? '',
      v.cliente ?? '',
      v.pelicula ?? '',
      v.metodo_pago ?? '',
      `S/. ${Number(v.monto || 0).toFixed(2)}`,
    ]);

    autoTable(doc, {
      startY: 58,
      head: [['ID Compra', 'Fecha y Hora', 'Cliente', 'Pelicula', 'Metodo Pago', 'Total (S/.)']],
      body: filas,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [229, 9, 20] },
      columnStyles: {
        5: { halign: 'right' },
      },
    });

    doc.save(`reporte-cinecool-${fechaInicio}-a-${fechaFin}.pdf`);
  };

  if (!esAdmin) {
    return (
      <div style={{ maxWidth: '700px', margin: '30px auto', padding: '20px', background: '#fff', borderRadius: '8px', color: '#dc3545', fontWeight: 'bold' }}>
        Acceso restringido: solo administradores pueden ver el Dashboard de Reportes.
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', padding: '20px', position: 'relative' }}>
      {/* Notificación flotante (Toast) */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            backgroundColor: '#1f2937',
            color: '#fff',
            padding: '12px 18px',
            borderRadius: '8px',
            borderLeft: '4px solid #e50914',
            boxShadow: '0 6px 18px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '14px',
            fontWeight: '500',
          }}
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast('')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#d1d5db',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '15px',
              padding: 0,
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Encabezado y filtros */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '15px', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
            📊 Dashboard de Reportes e Indicadores
          </h2>
          <p style={{ color: '#6b7280', fontSize: '0.9rem', marginTop: '4px' }}>
            Consolidado financiero, estadísticas (máx/mín/promedio) y ventas por rango de fechas
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '12px', background: '#fff', padding: '14px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#4b5563', marginBottom: '4px' }}>Fecha Inicio</label>
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              style={{ border: '1px solid #d1d5db', borderRadius: '4px', padding: '6px 10px', fontSize: '14px' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: '#4b5563', marginBottom: '4px' }}>Fecha Fin</label>
            <input
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              style={{ border: '1px solid #d1d5db', borderRadius: '4px', padding: '6px 10px', fontSize: '14px' }}
            />
          </div>
          <button
            onClick={cargarReportes}
            disabled={cargando}
            style={{ backgroundColor: '#e50914', color: '#fff', border: 'none', borderRadius: '4px', padding: '8px 16px', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {cargando ? 'Cargando...' : 'Consultar'}
          </button>
          <button
            type="button"
            onClick={exportarPDF}
            disabled={cargando || ventas.length === 0}
            style={{
              backgroundColor: cargando || ventas.length === 0 ? '#9ca3af' : '#1f2937',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              padding: '8px 16px',
              fontWeight: 'bold',
              cursor: cargando || ventas.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            Descargar PDF
          </button>
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: '18px', padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#dc2626', fontWeight: 'bold' }}>
          {error}
        </div>
      )}

      {/* Tarjetas de KPIs y Estadísticas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: '#fff', padding: '16px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid #16a34a' }}>
          <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', textTransform: 'uppercase' }}>Ingresos del Periodo</span>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', margin: '6px 0 0' }}>
            S/. {financiero.ingresosBrutos.toFixed(2)}
          </p>
          <span style={{ fontSize: '12px', color: '#16a34a' }}>Utilidad est.: S/. {financiero.utilidadEstimada.toFixed(2)}</span>
        </div>

        <div style={{ background: '#fff', padding: '16px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid #4f46e5' }}>
          <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', textTransform: 'uppercase' }}>Promedio por Compra</span>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827', margin: '6px 0 0' }}>
            S/. {kpis.promedioGasto.toFixed(2)}
          </p>
          <span style={{ fontSize: '12px', color: '#6b7280' }}>
            Máx: S/. {kpis.ventaMaxima.toFixed(2)} | Mín: S/. {kpis.ventaMinima.toFixed(2)}
          </span>
        </div>

        <div style={{ background: '#fff', padding: '16px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid #e50914' }}>
          <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', textTransform: 'uppercase' }}>Mayor Recaudación</span>
          <p style={{ fontSize: '1rem', fontWeight: 'bold', color: '#111827', margin: '8px 0 0' }}>
            {kpis.peliculaMaxRecaudacion}
          </p>
        </div>

        <div style={{ background: '#fff', padding: '16px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid #d97706' }}>
          <span style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', textTransform: 'uppercase' }}>Menor Afluencia</span>
          <p style={{ fontSize: '0.95rem', fontWeight: 'bold', color: '#111827', margin: '8px 0 0' }}>
            {kpis.funcionMinAfluencia}
          </p>
        </div>
      </div>

      {/* Tabla de detalle de ventas */}
      <div style={{ background: '#fff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '1px solid #e5e7eb', color: '#374151' }}>
              <th style={{ padding: '12px 16px' }}>ID Compra</th>
              <th style={{ padding: '12px 16px' }}>Fecha y Hora</th>
              <th style={{ padding: '12px 16px' }}>Cliente</th>
              <th style={{ padding: '12px 16px' }}>Película</th>
              <th style={{ padding: '12px 16px' }}>Método Pago</th>
              <th style={{ padding: '12px 16px', textAlign: 'right' }}>Total (S/.)</th>
              <th style={{ padding: '12px 16px', textAlign: 'center' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {ventas.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ padding: '24px', textAlign: 'center', color: '#6b7280' }}>
                  No se encontraron ventas en el rango de fechas seleccionado.
                </td>
              </tr>
            ) : (
              ventas.map((v) => (
                <tr key={v.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 'bold' }}>#{v.id}</td>
                  <td style={{ padding: '12px 16px' }}>{v.fecha}</td>
                  <td style={{ padding: '12px 16px' }}>{v.cliente}</td>
                  <td style={{ padding: '12px 16px' }}>{v.pelicula}</td>
                  <td style={{ padding: '12px 16px' }}>{v.metodo_pago}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 'bold', color: '#16a34a' }}>
                    S/. {Number(v.monto).toFixed(2)}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => eliminarFilaReporte(v.id)}
                      style={{
                        backgroundColor: '#fee2e2',
                        color: '#dc2626',
                        border: '1px solid #fecaca',
                        borderRadius: '4px',
                        padding: '4px 10px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                      }}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
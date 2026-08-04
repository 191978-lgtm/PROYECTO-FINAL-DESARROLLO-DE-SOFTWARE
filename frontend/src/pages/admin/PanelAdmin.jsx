import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import DonutChart from '../../components/DonutChart';
import BarChart from '../../components/BarChart';

const ESTADOS = ['registrado', 'en_revision', 'observado', 'aprobado', 'completado', 'archivado'];
const ESTADO_LABEL = { registrado: 'Registrado', en_revision: 'En Revisión', observado: 'Observado', aprobado: 'Aprobado', completado: 'Completado', archivado: 'Archivado' };

export default function PanelAdmin() {
  const { usuario, isAuthenticated } = useAuth();
  const [tab, setTab] = useState('bandeja');
  const [kpis, setKpis] = useState(null);
  const [expedientes, setExpedientes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [cargando, setCargando] = useState(true);
  const [modalExp, setModalExp] = useState(null);
  const [stats, setStats] = useState(null);
  const [mensaje, setMensaje] = useState('');

  const esAdmin = isAuthenticated && (usuario.rol === 'admin' || usuario.rol === 'superadmin');

  const cargarBandeja = () => {
    setCargando(true);
    Promise.all([
      api.get('/admin/kpis'),
      api.get('/admin/expedientes', { params: { estado: filtroEstado || undefined, busqueda: busqueda || undefined } }),
    ]).then(([k, e]) => { setKpis(k.data); setExpedientes(e.data); }).finally(() => setCargando(false));
  };

  const cargarReportes = () => {
    setCargando(true);
    api.get('/reportes/estadisticas').then(({ data }) => setStats(data)).finally(() => setCargando(false));
  };

  useEffect(() => { if (esAdmin) tab === 'bandeja' ? cargarBandeja() : cargarReportes(); }, [esAdmin, tab, filtroEstado]);

  if (!isAuthenticated) return <Navigate to="/" replace />;
  if (!esAdmin) return <div className="max-w-lg mx-auto px-6 py-24 text-center text-slate-500">No tienes permisos para ver esta sección.</div>;

  const cambiarEstado = async (id, estado_nuevo, comentario) => {
    setMensaje('');
    try {
      await api.patch(`/admin/expedientes/${id}/estado`, { estado_nuevo, comentario });
      setMensaje(`Expediente actualizado a "${ESTADO_LABEL[estado_nuevo]}".`);
      setModalExp(null);
      cargarBandeja();
    } catch (err) {
      setMensaje(err.response?.data?.error || 'Error al actualizar el expediente.');
    }
  };

  const descargar = (tipo) => {
    const url = `${api.defaults.baseURL}/reportes/exportar/${tipo}`;
    fetch(url, { headers: { Authorization: `Bearer ${localStorage.getItem('pladdes_token')}` } })
      .then((res) => res.blob())
      .then((blob) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `reporte_pladdes.${tipo === 'excel' ? 'xlsx' : 'pdf'}`;
        link.click();
      });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 animate-fadein">
      <h1 className="text-2xl font-extrabold mb-1">Panel de Administración</h1>
      <p className="text-slate-500 text-sm mb-6">Sesión activa como <strong>{usuario.rol}</strong> — {usuario.nombres} {usuario.apellidos}</p>

      {/* KPIs */}
      {kpis && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <KpiCard label="Pendientes" valor={kpis.pendientes} color="text-amber-500" />
          <KpiCard label="En revisión" valor={kpis.enRevision} color="text-sky-500" />
          <KpiCard label="Aprobados este mes" valor={kpis.aprobadosMes} color="text-emerald-500" />
          <KpiCard label="Observados" valor={kpis.observados} color="text-red-500" />
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b mb-6">
        <button onClick={() => setTab('bandeja')} className={`px-4 py-2.5 text-sm font-bold border-b-2 transition ${tab === 'bandeja' ? 'border-unsaac-red text-unsaac-red' : 'border-transparent text-slate-400'}`}>
          <i className="fa-solid fa-inbox mr-1.5"></i>Bandeja de Expedientes
        </button>
        <button onClick={() => setTab('reportes')} className={`px-4 py-2.5 text-sm font-bold border-b-2 transition ${tab === 'reportes' ? 'border-unsaac-red text-unsaac-red' : 'border-transparent text-slate-400'}`}>
          <i className="fa-solid fa-chart-pie mr-1.5"></i>Reportes y Estadísticas
        </button>
      </div>

      {mensaje && <div className="bg-blue-50 border border-blue-200 text-blue-700 text-sm rounded-xl px-4 py-2.5 mb-5">{mensaje}</div>}

      {tab === 'bandeja' && (
        <div className="card-glass p-6">
          <div className="flex flex-wrap gap-3 justify-between items-center mb-5">
            <h3 className="font-bold">Bandeja de Expedientes</h3>
            <div className="flex gap-2 flex-wrap">
              <input className="form-input !w-56" placeholder="Buscar código o interesado..." value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && cargarBandeja()} />
              <select className="form-input !w-44" value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)}>
                <option value="">Todos los estados</option>
                {ESTADOS.map((e) => <option key={e} value={e}>{ESTADO_LABEL[e]}</option>)}
              </select>
              <button onClick={cargarBandeja} className="btn-outline-unsaac !py-2 !px-4 text-sm">Buscar</button>
            </div>
          </div>

          {cargando ? (
            <div className="text-center text-slate-400 py-16"><i className="fa-solid fa-spinner fa-spin text-2xl"></i></div>
          ) : expedientes.length === 0 ? (
            <div className="text-center text-slate-400 py-16">No hay expedientes que coincidan con la búsqueda.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-400 uppercase border-b">
                    <th className="py-2 pr-4">Expediente</th>
                    <th className="py-2 pr-4">Interesado</th>
                    <th className="py-2 pr-4">Trámite</th>
                    <th className="py-2 pr-4">Ingreso</th>
                    <th className="py-2 pr-4">Estado</th>
                    <th className="py-2 pr-4">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {expedientes.map((e) => (
                    <tr key={e.id_tramite}>
                      <td className="py-3 pr-4 font-bold whitespace-nowrap">{e.codigo_seguimiento}</td>
                      <td className="py-3 pr-4">{e.interesado_nombres}</td>
                      <td className="py-3 pr-4 max-w-[220px] truncate">{e.procedimiento?.nombre}</td>
                      <td className="py-3 pr-4 whitespace-nowrap text-slate-500">{new Date(e.fecha_registro).toLocaleDateString('es-PE')}</td>
                      <td className="py-3 pr-4"><StatusBadge estado={e.estado} /></td>
                      <td className="py-3 pr-4">
                        <button onClick={() => setModalExp(e)} className="text-unsaac-red font-bold hover:underline whitespace-nowrap">Gestionar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'reportes' && stats && (
        <div className="space-y-6">
          <div className="flex justify-end gap-2">
            <button onClick={() => descargar('pdf')} className="btn-outline-unsaac !py-2 !px-4 text-sm"><i className="fa-regular fa-file-pdf mr-1.5"></i>Exportar PDF</button>
            <button onClick={() => descargar('excel')} className="btn-unsaac !py-2 !px-4 text-sm"><i className="fa-regular fa-file-excel mr-1.5"></i>Exportar Excel</button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard label="Total tramitados" valor={stats.total} color="text-unsaac-red" />
            <KpiCard label="Completados" valor={stats.completados} color="text-emerald-500" />
            <KpiCard label="Pendientes" valor={stats.pendientes} color="text-amber-500" />
            <KpiCard label="Días prom. atención" valor={stats.diasPromedio} color="text-sky-500" />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="card-glass p-6">
              <h3 className="font-bold mb-4">Trámites por Tipo</h3>
              {Object.keys(stats.porTipo).length ? <BarChart data={stats.porTipo} /> : <p className="text-slate-400 text-sm">Sin datos aún.</p>}
            </div>
            <div className="card-glass p-6">
              <h3 className="font-bold mb-4">Distribución por Estado</h3>
              <DonutChart data={{
                Completados: stats.completados, Pendientes: stats.pendientes, 'En Revisión': stats.enRevision, Observados: stats.observados,
              }} total={stats.total} />
            </div>
          </div>

          <div className="card-glass p-6">
            <h3 className="font-bold mb-4">Trámites por Dependencia</h3>
            {Object.keys(stats.porDependencia).length ? <BarChart data={stats.porDependencia} /> : <p className="text-slate-400 text-sm">Sin datos aún.</p>}
          </div>
        </div>
      )}

      {modalExp && <ModalGestionExpediente expediente={modalExp} onClose={() => setModalExp(null)} onGuardar={cambiarEstado} />}
    </div>
  );
}

function KpiCard({ label, valor, color }) {
  return (
    <div className="card-glass p-5 text-center">
      <div className={`text-3xl font-extrabold ${color}`}>{valor}</div>
      <div className="text-xs text-slate-500 font-semibold mt-1">{label}</div>
    </div>
  );
}

function ModalGestionExpediente({ expediente, onClose, onGuardar }) {
  const [comentario, setComentario] = useState('');
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl max-w-lg w-full p-7" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="font-extrabold text-lg">{expediente.codigo_seguimiento}</h3>
            <p className="text-sm text-slate-500">{expediente.interesado_nombres} — {expediente.procedimiento?.nombre}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center"><i className="fa-solid fa-xmark"></i></button>
        </div>

        <label className="form-label">Comentario (opcional)</label>
        <textarea className="form-input mb-5" rows={3} value={comentario} onChange={(e) => setComentario(e.target.value)} placeholder="Motivo de la observación o comentario para el interesado..." />

        <div className="grid grid-cols-3 gap-2 mb-2">
          <button onClick={() => onGuardar(expediente.id_tramite, 'en_revision', comentario)} className="bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm py-2.5 rounded-xl transition">En Revisión</button>
          <button onClick={() => onGuardar(expediente.id_tramite, 'aprobado', comentario)} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm py-2.5 rounded-xl transition">Aprobar</button>
          <button onClick={() => onGuardar(expediente.id_tramite, 'observado', comentario)} className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm py-2.5 rounded-xl transition">Observar</button>
          <button onClick={() => onGuardar(expediente.id_tramite, 'completado', comentario)} className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm py-2.5 rounded-xl transition">Completar</button>
          <button onClick={() => onGuardar(expediente.id_tramite, 'archivado', comentario)} className="bg-slate-500 hover:bg-slate-600 text-white font-bold text-sm py-2.5 rounded-xl transition">Archivar</button>
        </div>
        <p className="text-[11px] text-slate-400 mt-2">Al cambiar el estado se notificará automáticamente por correo al interesado.</p>
      </div>
    </div>
  );
}

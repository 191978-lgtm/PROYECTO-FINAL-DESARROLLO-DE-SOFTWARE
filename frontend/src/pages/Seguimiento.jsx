import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

const ETAPAS = [
  { key: 'registrado', label: 'Solicitud registrada' },
  { key: 'en_revision', label: 'En revisión de documentos' },
  { key: 'observado', label: 'Observado (si aplica)' },
  { key: 'aprobado', label: 'Resolución / Aprobación' },
  { key: 'completado', label: 'Notificación al interesado' },
];

const ORDEN_ESTADO = { registrado: 0, en_revision: 1, observado: 1, aprobado: 3, completado: 4, archivado: 4 };

export default function Seguimiento() {
  const [searchParams] = useSearchParams();
  const [codigo, setCodigo] = useState(searchParams.get('codigo') || '');
  const [tramite, setTramite] = useState(null);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const buscar = async (codigoBuscar) => {
    if (!codigoBuscar.trim()) return;
    setCargando(true);
    setError('');
    setTramite(null);
    try {
      const { data } = await api.get(`/tramites/seguimiento/${encodeURIComponent(codigoBuscar.trim())}`);
      setTramite(data);
    } catch (err) {
      setError(err.response?.data?.error || 'No se encontró un trámite con ese código.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('codigo')) buscar(searchParams.get('codigo'));
  }, []);

  const nivelActual = tramite ? (ORDEN_ESTADO[tramite.estado] ?? 0) : -1;

  return (
    <div className="max-w-2xl mx-auto px-6 py-14 animate-fadein">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold mb-2">Trámites Digitales UNSAAC</h1>
      </div>

      <div className="card-glass p-6 md:p-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-red-50 text-unsaac-red flex items-center justify-center"><i className="fa-solid fa-magnifying-glass"></i></div>
          <h3 className="font-bold text-lg">Seguimiento de Trámite</h3>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); buscar(codigo); }} className="flex gap-2 mb-3">
          <input className="form-input" placeholder="TR-2026-48945" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
          <button className="btn-unsaac !px-6 whitespace-nowrap">{cargando ? '...' : 'Consultar'}</button>
        </form>
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-2.5 mb-2">
          <i className="fa-solid fa-circle-check mr-1"></i> Disponible para <strong>todos</strong>.
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-2.5 mt-3">{error}</div>}

        {tramite && (
          <div className="mt-6 pt-6 border-t animate-fadein">
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="font-bold">{tramite.procedimiento?.nombre}</div>
                <div className="text-xs text-slate-500">Exp. {tramite.codigo_seguimiento} · Ingresado {new Date(tramite.fecha_registro).toLocaleDateString('es-PE')}</div>
              </div>
              <StatusBadge estado={tramite.estado} />
            </div>

            <div className="space-y-0">
              {ETAPAS.map((etapa, i) => {
                const activo = i <= nivelActual;
                const esActual = i === nivelActual;
                return (
                  <div key={etapa.key} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-3.5 h-3.5 rounded-full ${esActual ? 'bg-unsaac-red ring-4 ring-red-100' : activo ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                      {i < ETAPAS.length - 1 && <div className={`w-0.5 flex-1 min-h-[30px] ${activo ? 'bg-emerald-300' : 'bg-slate-200'}`} />}
                    </div>
                    <div className="pb-6">
                      <div className={`font-semibold text-sm ${activo ? 'text-slate-800' : 'text-slate-400'}`}>{etapa.label}</div>
                      {esActual && <div className="text-xs text-slate-500 mt-0.5">Dependencia: {tramite.dependenciaActual?.nombre || '—'} · Plazo: {tramite.procedimiento?.plazo_dias} días hábiles</div>}
                    </div>
                  </div>
                );
              })}
            </div>

            {tramite.historial?.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <div className="text-xs font-bold text-slate-400 uppercase mb-2">Historial de estados</div>
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {tramite.historial.slice().reverse().map((h) => (
                    <div key={h.id_historial} className="text-xs bg-slate-50 rounded-lg px-3 py-2">
                      <strong>{new Date(h.fecha_cambio).toLocaleString('es-PE')}</strong> — {h.estado_nuevo}
                      {h.comentario && <div className="text-slate-500 mt-0.5">{h.comentario}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

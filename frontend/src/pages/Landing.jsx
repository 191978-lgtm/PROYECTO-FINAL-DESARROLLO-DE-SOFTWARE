import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ProcedimientoCard from '../components/ProcedimientoCard';

const FILTROS = [
  { id: 'todos', label: 'Todos' },
  { id: 'estudiante', label: 'Estudiante' },
  { id: 'docente', label: 'Docente / Adm.' },
  { id: 'publico', label: 'Público en General' },
];

export default function Landing() {
  const { usuario, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [procedimientos, setProcedimientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [codigoBusqueda, setCodigoBusqueda] = useState('');

  const rolFiltroDefecto = isAuthenticated ? (usuario.rol === 'admin' || usuario.rol === 'superadmin' ? 'todos' : usuario.rol) : 'todos';

  useEffect(() => {
    if (isAuthenticated) setFiltro(rolFiltroDefecto);
  }, [isAuthenticated]);

  useEffect(() => {
    setCargando(true);
    api.get('/procedimientos', { params: { rol: filtro !== 'todos' ? filtro : undefined, busqueda: busqueda || undefined } })
      .then(({ data }) => setProcedimientos(data))
      .catch(() => setProcedimientos([]))
      .finally(() => setCargando(false));
  }, [filtro, busqueda]);

  const handleSeguimiento = (e) => {
    e.preventDefault();
    if (codigoBusqueda.trim()) navigate(`/seguimiento?codigo=${encodeURIComponent(codigoBusqueda.trim())}`);
  };

  return (
    <div className="animate-fadein">
      {/* HERO */}
      <div className="bg-gradient-to-br from-unsaac-red to-unsaac-redDark text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="max-w-5xl mx-auto px-6 pt-16 pb-24 text-center relative">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">Trámites Digitales<br />UNSAAC</h1>
          <p className="text-white/80 max-w-xl mx-auto mb-2">
            {isAuthenticated
              ? `Gestiona tus solicitudes administrativas de forma segura y 100% virtual.`
              : 'Gestiona tus solicitudes administrativas de forma segura y 100% virtual. Disponible las 24 horas.'}
          </p>
          {isAuthenticated && (
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-2xl px-5 py-3 mt-4">
              <i className="fa-solid fa-circle-user"></i>
              <div className="text-left">
                <div className="font-bold text-sm">Cuenta {usuario.rol === 'estudiante' ? 'Estudiante' : usuario.rol === 'docente' ? 'Docente / Adm.' : 'Administrador'}</div>
                <div className="text-xs text-white/70">Sesión activa</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SEGUIMIENTO + ACCESO */}
      <div className="max-w-5xl mx-auto px-6 -mt-14 relative grid md:grid-cols-2 gap-5">
        <div className="card-glass p-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-unsaac-red flex items-center justify-center"><i className="fa-solid fa-magnifying-glass"></i></div>
            <h3 className="font-bold">Seguimiento de Trámite</h3>
          </div>
          <p className="text-sm text-slate-500 mb-4">¿Ya tienes una solicitud? Ingresa tu código para ver el estado actual.</p>
          <form onSubmit={handleSeguimiento} className="flex gap-2 mb-3">
            <input className="form-input" placeholder="Ej: TR-2026-48945" value={codigoBusqueda} onChange={(e) => setCodigoBusqueda(e.target.value)} />
            <button className="btn-unsaac !px-5 whitespace-nowrap">Consultar</button>
          </form>
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-2.5">
            <i className="fa-solid fa-circle-check mr-1"></i> Disponible para <strong>todos</strong>, sin necesidad de iniciar sesión.
          </div>
        </div>

        <div className="card-glass p-6">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-unsaac-red flex items-center justify-center"><i className="fa-regular fa-folder-open"></i></div>
                <h3 className="font-bold">Mis Trámites</h3>
              </div>
              <p className="text-sm text-slate-500 mb-4">Consulta el historial completo y notificaciones desde tu panel personal.</p>
              <button onClick={() => navigate('/mi-panel')} className="btn-unsaac w-full">Ir a Mi Panel</button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 text-unsaac-red flex items-center justify-center"><i className="fa-solid fa-globe"></i></div>
                <h3 className="font-bold">Acceso al Sistema</h3>
              </div>
              <div className="bg-green-50 border border-green-200 text-green-700 text-xs rounded-xl px-3 py-2 mb-2">
                <strong>Sin login:</strong> puedes hacer trámites de Público en General directamente.
              </div>
              <div className="bg-blue-50 border border-blue-200 text-blue-700 text-xs rounded-xl px-3 py-2 mb-4">
                <strong>Con cuenta UNSAAC:</strong> accede a trámites de Estudiante o Docente y consulta tu historial.
              </div>
              <a href="#catalogo" className="btn-outline-unsaac w-full block text-center">
                <i className="fa-solid fa-globe mr-2"></i>Continuar sin cuenta (Público)
              </a>
            </>
          )}
        </div>
      </div>

      {/* CATALOGO */}
      <div id="catalogo" className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold mb-2">Catálogo de Procedimientos (TUPA)</h2>
          <p className="text-slate-500">Selecciona el trámite que deseas realizar. El sistema te guiará según tu tipo de acceso.</p>
        </div>

        <div className="max-w-md mx-auto mb-6">
          <div className="relative">
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
            <input className="form-input !pl-10" placeholder="¿Qué trámite buscas? Ej: Bachiller, Certificado..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </div>
        </div>

        <div className="flex justify-center gap-2 mb-8 flex-wrap">
          {FILTROS.map((f) => (
            <button key={f.id} onClick={() => setFiltro(f.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition ${filtro === f.id ? 'bg-unsaac-red text-white' : 'bg-white border border-slate-200 text-slate-500 hover:border-unsaac-red'}`}>
              {f.label}
            </button>
          ))}
        </div>

        {cargando ? (
          <div className="text-center text-slate-400 py-16"><i className="fa-solid fa-spinner fa-spin text-2xl"></i></div>
        ) : procedimientos.length === 0 ? (
          <div className="text-center text-slate-400 py-16">No se encontraron procedimientos con ese criterio.</div>
        ) : (
          <div className="grid md:grid-cols-3 gap-5">
            {procedimientos.map((p) => <ProcedimientoCard key={p.id_procedimiento} procedimiento={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}

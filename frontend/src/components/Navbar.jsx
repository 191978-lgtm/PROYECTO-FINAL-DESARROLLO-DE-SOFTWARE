import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AVATAR_CLASSES = {
  estudiante: 'bg-gradient-to-br from-unsaac-red to-red-600',
  docente: 'bg-gradient-to-br from-sky-600 to-sky-400',
  admin: 'bg-gradient-to-br from-violet-600 to-purple-400',
  superadmin: 'bg-gradient-to-br from-violet-700 to-purple-500',
};

export default function Navbar({ onOpenLogin }) {
  const { usuario, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white/95 backdrop-blur border-b border-black/5 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex flex-col leading-none">
          <span className="font-extrabold text-lg tracking-tight">UNSAAC</span>
          <span className="text-[11px] text-slate-500 font-semibold tracking-wide">PLATAFORMA TUPA</span>
        </Link>

        <div className="hidden md:flex items-center gap-2">
          <Link to="/" className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-unsaac-red transition">Inicio</Link>
          <Link to="/#catalogo" className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-unsaac-red transition">Procedimientos</Link>
          <Link to="/seguimiento" className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-unsaac-red transition">Seguimiento</Link>
          <Link to="/status" className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-unsaac-red transition">Estado del Servicio</Link>
          {(usuario?.rol === 'admin' || usuario?.rol === 'superadmin') && (
            <Link to="/panel-admin" className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-unsaac-red transition">Panel Admin</Link>
          )}
        </div>

        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-2xl px-2 py-1.5">
              <div className={`w-9 h-9 rounded-[10px] flex items-center justify-center text-white font-bold text-sm ${AVATAR_CLASSES[usuario.rol] || AVATAR_CLASSES.estudiante}`}>
                {usuario.nombres?.[0]}
              </div>
              <div className="hidden sm:block pr-1">
                <div className="text-xs font-bold leading-tight">{usuario.nombres} {usuario.apellidos?.split(' ')[0]}</div>
                <div className="text-[10px] font-bold uppercase tracking-wide text-unsaac-red">{usuario.rol}</div>
              </div>
            </div>
            <button onClick={handleLogout} className="text-sm font-semibold text-red-600 border border-red-100 bg-red-50 hover:bg-red-100 rounded-xl px-3 py-2 transition">
              <i className="fa-solid fa-right-from-bracket mr-1"></i> Salir
            </button>
          </div>
        ) : (
          <button onClick={onOpenLogin} className="btn-unsaac text-sm !py-2.5 !px-5">
            <i className="fa-solid fa-right-to-bracket mr-2"></i>Iniciar Sesión
          </button>
        )}
      </div>
    </nav>
  );
}

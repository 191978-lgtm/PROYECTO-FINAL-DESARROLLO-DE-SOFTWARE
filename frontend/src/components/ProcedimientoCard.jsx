import { Link } from 'react-router-dom';

const ICONS = {
  estudiante: 'fa-graduation-cap',
  docente: 'fa-chalkboard-user',
  publico: 'fa-globe',
  todos: 'fa-file-lines',
};

const RB_LABEL = { estudiante: 'ESTUDIANTE', docente: 'DOCENTE / ADM.', publico: 'PÚBLICO EN GENERAL', todos: 'TODOS' };

export default function ProcedimientoCard({ procedimiento }) {
  const { id_procedimiento, nombre, costo, plazo_dias, requisitos, rol_solicitante } = procedimiento;
  return (
    <div className="card-glass p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between mb-3">
          <div className="w-11 h-11 rounded-xl bg-red-50 text-unsaac-red flex items-center justify-center text-lg">
            <i className={`fa-solid ${ICONS[rol_solicitante] || ICONS.todos}`}></i>
          </div>
          <span className={`rb rb-${rol_solicitante === 'publico' ? 'publico' : rol_solicitante}`}>
            {RB_LABEL[rol_solicitante] || 'TODOS'}
          </span>
        </div>
        <h4 className="font-bold text-[15px] leading-snug mb-1">{nombre}</h4>
        <p className="text-xs text-slate-500 mb-4">
          Plazo: {plazo_dias} días · {requisitos?.length || 0} docs. requeridos
        </p>
      </div>
      <div className="flex items-center justify-between">
        <span className="bg-slate-100 text-slate-700 text-xs font-bold px-2.5 py-1.5 rounded-lg">
          {Number(costo) > 0 ? `S/ ${Number(costo).toFixed(0)}` : 'Gratuito'}
        </span>
        <Link to={`/tramite/nuevo?procedimiento=${id_procedimiento}`} className="text-unsaac-red text-sm font-extrabold hover:underline">
          Iniciar <i className="fa-solid fa-plus text-xs ml-0.5"></i>
        </Link>
      </div>
    </div>
  );
}

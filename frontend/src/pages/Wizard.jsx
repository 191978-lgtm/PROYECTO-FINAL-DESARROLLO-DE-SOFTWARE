import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const PASOS = ['Datos Interesado', 'Petición', 'Archivo Digital', 'Confirmar'];
const DNI_REGEX = /^\d{8}$/;
const TELEFONO_REGEX = /^\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Wizard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { usuario, isAuthenticated } = useAuth();

  const [paso, setPaso] = useState(1);
  const [procedimientos, setProcedimientos] = useState([]);
  const [procedimiento, setProcedimiento] = useState(null);
  const [cargandoCat, setCargandoCat] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState(null);

  const [form, setForm] = useState({
    nombres: isAuthenticated ? `${usuario.nombres} ${usuario.apellidos}` : '',
    dni: isAuthenticated ? (usuario.dni || '') : '',
    email: isAuthenticated ? usuario.email : '',
    telefono: '',
    tipo_solicitante: isAuthenticated ? usuario.rol : 'publico',
    clave_pago: '',
    observaciones: '',
    declaracion_jurada: false,
  });
  const [archivos, setArchivos] = useState([]);

  const rolActual = isAuthenticated ? (usuario.rol === 'admin' || usuario.rol === 'superadmin' ? 'todos' : usuario.rol) : 'publico';

  useEffect(() => {
    api.get('/procedimientos', { params: { rol: rolActual !== 'todos' ? rolActual : undefined } })
      .then(({ data }) => {
        setProcedimientos(data);
        const idParam = searchParams.get('procedimiento');
        if (idParam) {
          const found = data.find((p) => String(p.id_procedimiento) === idParam);
          if (found) setProcedimiento(found);
        }
      })
      .finally(() => setCargandoCat(false));
  }, []);

  const set = (campo, valor) => {
    setForm((f) => {
      let nuevoValor = valor;
      if (campo === 'dni') nuevoValor = valor.replace(/\D/g, '').slice(0, 8);
      if (campo === 'telefono') nuevoValor = valor.replace(/\D/g, '').slice(0, 9);
      return { ...f, [campo]: nuevoValor };
    });
  };

  const validarPaso1 = () => {
    const nombres = form.nombres.trim();
    const dni = form.dni.trim();
    const email = form.email.trim();
    const telefono = form.telefono.trim();

    if (!nombres) return 'Ingresa los apellidos y nombres del interesado.';
    if (!DNI_REGEX.test(dni)) return 'El DNI debe tener exactamente 8 dígitos.';
    if (!EMAIL_REGEX.test(email)) return 'Ingresa un correo electrónico válido.';
    if (!TELEFONO_REGEX.test(telefono)) return 'El teléfono debe tener exactamente 9 dígitos.';
    return '';
  };

  const irSiguiente = () => {
    setError('');
    if (paso === 1) {
      const msg = validarPaso1();
      if (msg) return setError(msg);
    }
    if (paso === 2 && !procedimiento) return setError('Selecciona el trámite que deseas realizar.');
    if (paso === 3) {
      if (archivos.length === 0) return setError('Debes adjuntar al menos un documento antes de continuar.');
      if (Number(procedimiento?.costo) > 0 && !form.clave_pago.trim()) {
        return setError('Debes ingresar la clave de pago para continuar.');
      }
    }
    setPaso((p) => Math.min(p + 1, 4));
  };
  const irAtras = () => setPaso((p) => Math.max(p - 1, 1));

  const enviarSolicitud = async () => {
    if (!form.declaracion_jurada) return setError('Debes aceptar la declaración jurada para continuar.');
    setEnviando(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('id_procedimiento', procedimiento.id_procedimiento);
      fd.append('nombres', form.nombres);
      fd.append('dni', form.dni);
      fd.append('email', form.email);
      fd.append('telefono', form.telefono);
      fd.append('tipo_solicitante', form.tipo_solicitante);
      fd.append('clave_pago', form.clave_pago);
      fd.append('observaciones', form.observaciones);
      fd.append('declaracion_jurada', 'true');
      archivos.forEach((f) => fd.append('documentos', f));

      const { data } = await api.post('/tramites', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResultado(data);
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo enviar la solicitud. Intenta nuevamente.');
    } finally {
      setEnviando(false);
    }
  };

  if (resultado) {
    return (
      <div className="max-w-lg mx-auto px-6 py-24 text-center animate-fadein">
        <div className="w-16 h-16 rounded-full bg-green-500 text-white flex items-center justify-center text-2xl mx-auto mb-5">
          <i className="fa-solid fa-check"></i>
        </div>
        <h2 className="text-2xl font-extrabold mb-2">¡Solicitud enviada con éxito!</h2>
        <p className="text-slate-500 mb-1">Código: <strong className="text-unsaac-red">{resultado.codigo_seguimiento}</strong></p>
        <div className="card-glass p-5 text-left text-sm mt-6 space-y-2">
          <div><i className="fa-regular fa-envelope mr-2 text-unsaac-red"></i>Confirmación enviada a <strong>{form.email}</strong>.</div>
          <div><i className="fa-regular fa-clock mr-2 text-unsaac-red"></i>Plazo: <strong>{procedimiento?.plazo_dias} días hábiles</strong> según el TUPA vigente.</div>
          {resultado.correo_preview && (
            <a href={resultado.correo_preview} target="_blank" rel="noreferrer" className="text-unsaac-red underline block">Ver vista previa del correo (modo demo)</a>
          )}
        </div>
        <div className="flex gap-3 mt-8 justify-center">
          <button onClick={() => navigate(`/seguimiento?codigo=${resultado.codigo_seguimiento}`)} className="btn-unsaac">Ver seguimiento</button>
          <button onClick={() => navigate('/')} className="btn-outline-unsaac">Volver al inicio</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10 animate-fadein">
      <div className="card-glass p-6 md:p-8">
        <div className="flex items-center justify-between mb-8">
          <div className="text-sm text-slate-500">
            FECHA: <strong className="text-slate-800">{new Date().toLocaleDateString('es-PE')}</strong>
          </div>
          <span className="bg-red-50 text-unsaac-red text-xs font-extrabold px-3 py-1.5 rounded-full">NUEVO TRÁMITE</span>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-between mb-10">
          {PASOS.map((label, i) => {
            const n = i + 1;
            const activo = paso === n;
            const hecho = paso > n;
            return (
              <div key={label} className="flex-1 flex items-center">
                <div className="flex flex-col items-center flex-1">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm mb-1.5
                    ${hecho ? 'bg-emerald-500 text-white' : activo ? 'bg-unsaac-red text-white' : 'bg-white border-2 border-slate-200 text-slate-400'}`}>
                    {hecho ? <i className="fa-solid fa-check"></i> : n}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wide text-center ${activo ? 'text-unsaac-red' : 'text-slate-400'}`}>{label}</span>
                </div>
                {n < 4 && <div className={`h-0.5 flex-1 -mt-5 ${hecho ? 'bg-emerald-500' : 'bg-slate-200'}`} />}
              </div>
            );
          })}
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-2.5 mb-5">{error}</div>}

        {/* PASO 1 */}
        {paso === 1 && (
          <div>
            <h3 className="font-extrabold text-lg mb-4">1. Datos del Interesado</h3>
            {isAuthenticated ? (
              <div className="bg-blue-50 border border-blue-200 text-blue-700 text-sm rounded-xl px-4 py-2.5 mb-5">
                <i className="fa-solid fa-user-check mr-1"></i> Sesión activa como <strong>{usuario.rol}</strong>. Tus datos han sido pre-cargados.
              </div>
            ) : (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-4 py-2.5 mb-5">
                <i className="fa-solid fa-globe mr-1"></i> Estás como <strong>Público en General</strong>. Solo verás trámites disponibles para esta categoría.
              </div>
            )}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Apellidos y Nombres</label>
                <input className="form-input" value={form.nombres} onChange={(e) => set('nombres', e.target.value)} placeholder="Tal como figura en su DNI" />
              </div>
              <div>
                <label className="form-label">Nro. Documento / DNI</label>
                <input
                  className={`form-input ${form.dni && !DNI_REGEX.test(form.dni) ? 'border-red-400' : ''}`}
                  value={form.dni}
                  onChange={(e) => set('dni', e.target.value)}
                  placeholder="Ingrese su DNI"
                  maxLength={8}
                  inputMode="numeric"
                />
                {form.dni && !DNI_REGEX.test(form.dni) && <p className="text-[11px] text-red-600 mt-1">El DNI debe contener 8 dígitos.</p>}
              </div>
              <div>
                <label className="form-label">Correo Electrónico</label>
                <input
                  type="email"
                  className={`form-input ${form.email && !EMAIL_REGEX.test(form.email) ? 'border-red-400' : ''}`}
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  placeholder="correo@ejemplo.com"
                  disabled={isAuthenticated}
                />
                {form.email && !EMAIL_REGEX.test(form.email) && <p className="text-[11px] text-red-600 mt-1">Correo inválido.</p>}
                <p className="text-[11px] text-emerald-600 mt-1">Recibirás confirmación automática a este correo.</p>
              </div>
              <div>
                <label className="form-label">Celular / WhatsApp</label>
                <input
                  className={`form-input ${form.telefono && !TELEFONO_REGEX.test(form.telefono) ? 'border-red-400' : ''}`}
                  value={form.telefono}
                  onChange={(e) => set('telefono', e.target.value)}
                  placeholder="999999999"
                  inputMode="numeric"
                />
                {form.telefono && !TELEFONO_REGEX.test(form.telefono) && <p className="text-[11px] text-red-600 mt-1">El teléfono debe tener 9 dígitos.</p>}
              </div>
            </div>
          </div>
        )}

        {/* PASO 2 */}
        {paso === 2 && (
          <div>
            <h3 className="font-extrabold text-lg mb-4">2. Datos de la Petición</h3>
            <label className="form-label">Solicito:</label>
            <input className="form-input mb-4" disabled value={procedimiento ? procedimiento.nombre : 'Selecciona un trámite abajo'} />

            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <div className="bg-slate-50 px-4 py-3 font-bold text-sm flex justify-between items-center">
                <span><i className="fa-solid fa-list mr-2 text-unsaac-red"></i>Trámites disponibles</span>
                <span className="text-[10px] font-extrabold text-unsaac-red">{cargandoCat ? '...' : `${procedimientos.length} disponibles`}</span>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y">
                {procedimientos.map((p) => (
                  <label key={p.id_procedimiento} className={`flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-red-50/50 transition ${procedimiento?.id_procedimiento === p.id_procedimiento ? 'bg-red-50' : ''}`}>
                    <div className="flex items-center gap-3">
                      <input type="radio" name="proc" checked={procedimiento?.id_procedimiento === p.id_procedimiento} onChange={() => setProcedimiento(p)} className="accent-unsaac-red w-4 h-4" />
                      <div>
                        <div className="font-semibold text-sm">{p.nombre}</div>
                        <div className="text-xs text-slate-500">{Number(p.costo) > 0 ? `S/ ${Number(p.costo).toFixed(0)}` : 'Gratuito'} · {p.plazo_dias} días</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PASO 3 */}
        {paso === 3 && procedimiento && (
          <div>
            <h3 className="font-extrabold text-lg mb-4">3. Archivo Digital</h3>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5">
              <div className="font-bold text-amber-800 text-sm mb-2"><i className="fa-solid fa-clipboard-list mr-1"></i>Documentos requeridos para este trámite</div>
              <ul className="space-y-1.5">
                {procedimiento.requisitos?.map((r) => (
                  <li key={r.id_requisito} className="text-sm text-amber-800 flex gap-2"><span>•</span>{r.descripcion}</li>
                ))}
              </ul>
            </div>

            <label className="border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center py-10 mb-5 cursor-pointer hover:border-unsaac-red transition">
              <div className="w-14 h-14 rounded-xl bg-red-50 text-unsaac-red flex items-center justify-center text-xl mb-3"><i className="fa-solid fa-file-arrow-up"></i></div>
              <div className="font-bold">Cargar Documentos Sustentorios</div>
              <div className="text-sm text-slate-500 mb-2">Adjunte todos los documentos de la lista anterior.</div>
              <span className="text-xs bg-slate-100 px-3 py-1 rounded-full">PDF, ZIP, RAR, DOC, XLS, JPG (Máx 50MB c/u)</span>
              <input type="file" multiple accept=".pdf,.zip,.rar,.xls,.xlsx,.doc,.docx,.jpg,.jpeg,.png" className="hidden" onChange={(e) => setArchivos(Array.from(e.target.files))} />
            </label>
            {archivos.length > 0 && (
              <div className="mb-5 text-sm text-slate-600 space-y-1">
                {archivos.map((f, i) => <div key={i}><i className="fa-regular fa-file mr-2 text-unsaac-red"></i>{f.name}</div>)}
              </div>
            )}

            {Number(procedimiento.costo) > 0 && (
              <>
                <label className="form-label">Clave de Pago</label>
                <input className="form-input mb-1" placeholder="Ej: 2026-0001234" value={form.clave_pago} onChange={(e) => set('clave_pago', e.target.value)} />
                <p className="text-[11px] text-slate-400 mb-4">La clave se genera en Caja UNSAAC o en el portal de pagos en línea. Costo del trámite: <strong>S/ {Number(procedimiento.costo).toFixed(2)}</strong>.</p>
              </>
            )}

            <label className="form-label">Aclare su petición (Opcional)</label>
            <textarea className="form-input" rows={3} maxLength={180} value={form.observaciones} onChange={(e) => set('observaciones', e.target.value)} placeholder="Información adicional relevante para la oficina receptora..." />
          </div>
        )}

        {/* PASO 4 */}
        {paso === 4 && procedimiento && (
          <div>
            <h3 className="font-extrabold text-lg mb-4">4. Confirmación de Datos</h3>
            <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-xl px-4 py-2.5 mb-5">
              <i className="fa-solid fa-triangle-exclamation mr-1"></i> Verifique que toda la información sea correcta antes de enviar. Esta acción no se puede deshacer.
            </div>
            <div className="grid md:grid-cols-2 gap-4 mb-5">
              <div className="bg-slate-50 rounded-2xl p-4 text-sm space-y-2">
                <div className="text-xs font-bold text-slate-400 uppercase mb-1">Información Personal</div>
                <div><span className="text-slate-400">Tipo: </span><strong>{form.tipo_solicitante}</strong></div>
                <div><span className="text-slate-400">Interesado: </span><strong>{form.nombres}</strong></div>
                <div><span className="text-slate-400">DNI: </span><strong>{form.dni}</strong></div>
                <div><span className="text-slate-400">Correo: </span><strong>{form.email}</strong></div>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 text-sm space-y-2">
                <div className="text-xs font-bold text-slate-400 uppercase mb-1">Detalles del Trámite</div>
                <div><span className="text-slate-400">Solicitud: </span><strong>{procedimiento.nombre}</strong></div>
                {form.clave_pago && <div><span className="text-slate-400">Clave de Pago: </span><strong>{form.clave_pago}</strong></div>}
                <div><span className="text-slate-400">Adjuntos: </span><strong className="text-emerald-600">{archivos.length} archivo(s) cargado(s)</strong></div>
              </div>
            </div>
            <label className="flex items-start gap-3 border border-slate-200 rounded-2xl p-4 cursor-pointer">
              <input type="checkbox" className="mt-1 accent-unsaac-red w-4 h-4" checked={form.declaracion_jurada} onChange={(e) => set('declaracion_jurada', e.target.checked)} />
              <span className="text-sm">Declaro bajo juramento que los datos y documentos adjuntos son auténticos y me someto a las responsabilidades legales en caso de falsedad.</span>
            </label>
          </div>
        )}

        {/* Navegación */}
        <div className="flex justify-between mt-8 pt-6 border-t">
          {paso > 1 ? (
            <button onClick={irAtras} className="btn-outline-unsaac"><i className="fa-solid fa-arrow-left mr-2"></i>Volver</button>
          ) : <span />}

          {paso < 4 ? (
            <button onClick={irSiguiente} className="btn-unsaac">Siguiente <i className="fa-solid fa-arrow-right ml-2"></i></button>
          ) : (
            <button onClick={enviarSolicitud} disabled={enviando} className="btn-unsaac !bg-emerald-600 hover:!bg-emerald-700">
              {enviando ? 'Enviando...' : (<><i className="fa-solid fa-paper-plane mr-2"></i>Finalizar y Enviar Solicitud</>)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

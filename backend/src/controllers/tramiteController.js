const {
  Tramite, ProcedimientoTupa, DocumentoAdjunto, Pago,
  HistorialEstado, Notificacion, Usuario, Dependencia, Requisito,
} = require('../models');
const { generarCodigoSeguimiento, sumarDiasHabiles } = require('../utils/helpers');
const { enviarCorreo, plantillaRegistro, plantillaCambioEstado } = require('../utils/mailer');
const path = require('path');

/**
 * POST /api/tramites
 * Recibe multipart/form-data con los datos consolidados del wizard (los 4 pasos)
 * y los archivos adjuntos. Funciona tanto para público sin login como para
 * estudiante/docente autenticado (req.user opcional).
 */
exports.crear = async (req, res) => {
  try {
    const {
      id_procedimiento, nombres, dni, email, telefono,
      tipo_solicitante, clave_pago, observaciones,
      declaracion_jurada,
    } = req.body;

    const dniNormalizado = String(dni || '').trim();
    const emailNormalizado = String(email || '').trim();
    const telefonoNormalizado = String(telefono || '').trim();

    if (!id_procedimiento || !nombres || !dniNormalizado || !emailNormalizado) {
      return res.status(400).json({ error: 'Faltan datos obligatorios del interesado o del trámite.' });
    }
    if (!/^\d{8}$/.test(dniNormalizado)) {
      return res.status(400).json({ error: 'El DNI debe tener exactamente 8 dígitos.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
      return res.status(400).json({ error: 'El correo electrónico ingresado no es válido.' });
    }
    if (!telefonoNormalizado || !/^\d{9}$/.test(telefonoNormalizado)) {
      return res.status(400).json({ error: 'El teléfono debe tener exactamente 9 dígitos.' });
    }
    if (!req.files || !req.files.length) {
      return res.status(400).json({ error: 'Debes adjuntar al menos un documento para registrar el trámite.' });
    }
    if (declaracion_jurada !== 'true' && declaracion_jurada !== true) {
      return res.status(400).json({ error: 'Debe aceptar la declaración jurada para continuar.' });
    }

    const procedimiento = await ProcedimientoTupa.findByPk(id_procedimiento, {
      include: [{ model: Requisito, as: 'requisitos' }],
    });
    if (!procedimiento) return res.status(404).json({ error: 'Procedimiento TUPA no encontrado.' });
    if (Number(procedimiento.costo) > 0 && !String(clave_pago || '').trim()) {
      return res.status(400).json({ error: 'La clave de pago es obligatoria para este trámite.' });
    }

    const codigo_seguimiento = generarCodigoSeguimiento();
    const fecha_limite = sumarDiasHabiles(new Date(), procedimiento.plazo_dias);

    const tramite = await Tramite.create({
      codigo_seguimiento,
      id_usuario: req.user ? req.user.id_usuario : null,
      id_procedimiento,
      interesado_nombres: nombres,
      interesado_dni: dniNormalizado,
      interesado_email: emailNormalizado,
      interesado_telefono: telefonoNormalizado,
      tipo_solicitante: tipo_solicitante || 'publico',
      asunto: procedimiento.nombre,
      obs_solicitante: observaciones || null,
      estado: 'registrado',
      fecha_limite,
      declaracion_jurada: true,
      id_dep_actual: procedimiento.id_dep_destino,
    });

    // Documentos adjuntos
    if (req.files && req.files.length) {
      for (const file of req.files) {
        await DocumentoAdjunto.create({
          id_tramite: tramite.id_tramite,
          nombre_archivo: file.originalname,
          ruta_archivo: path.relative(path.join(__dirname, '..', '..'), file.path),
          tipo_mime: file.mimetype,
          tamanio_bytes: file.size,
        });
      }
    }

    // Pago (si el procedimiento tiene costo)
    if (procedimiento.costo > 0) {
      await Pago.create({
        id_tramite: tramite.id_tramite,
        clave_pago: clave_pago || 'SIN-CLAVE',
        monto: procedimiento.costo,
        estado_pago: clave_pago ? 'pendiente' : 'invalido',
      });
    }

    // Historial inicial
    await HistorialEstado.create({
      id_tramite: tramite.id_tramite,
      estado_anterior: null,
      estado_nuevo: 'registrado',
      comentario: 'Solicitud registrada por el interesado.',
      id_dep_destino: procedimiento.id_dep_destino,
    });

    // Notificación + correo
    const asuntoCorreo = `Solicitud registrada - ${codigo_seguimiento}`;
    const mensaje = plantillaRegistro({
      nombre: nombres, codigo: codigo_seguimiento, tramite: procedimiento.nombre, plazo: procedimiento.plazo_dias,
    });
    await Notificacion.create({
      id_usuario: req.user ? req.user.id_usuario : null,
      id_tramite: tramite.id_tramite,
      asunto: asuntoCorreo,
      mensaje,
      canal: 'email',
    });
    const envio = await enviarCorreo({ to: email, subject: asuntoCorreo, html: mensaje });

    res.status(201).json({
      mensaje: 'Solicitud enviada con éxito.',
      codigo_seguimiento,
      fecha_limite,
      id_tramite: tramite.id_tramite,
      correo_preview: envio.previewUrl || null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Error interno al registrar el trámite.' });
  }
};

/** GET /api/tramites/seguimiento/:codigo — público, sin login */
exports.seguimiento = async (req, res) => {
  try {
    const tramite = await Tramite.findOne({
      where: { codigo_seguimiento: req.params.codigo },
      include: [
        { model: ProcedimientoTupa, as: 'procedimiento' },
        { model: Dependencia, as: 'dependenciaActual' },
        { model: HistorialEstado, as: 'historial', order: [['fecha_cambio', 'ASC']] },
        { model: Pago, as: 'pago' },
      ],
    });
    if (!tramite) return res.status(404).json({ error: 'No se encontró un trámite con ese código.' });
    res.json(tramite);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al consultar el seguimiento.' });
  }
};

/** GET /api/tramites/mis-tramites — requiere sesión */
exports.misTramites = async (req, res) => {
  try {
    const tramites = await Tramite.findAll({
      where: { id_usuario: req.user.id_usuario },
      include: [{ model: ProcedimientoTupa, as: 'procedimiento' }],
      order: [['fecha_registro', 'DESC']],
    });
    res.json(tramites);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al listar tus trámites.' });
  }
};

/** GET /api/tramites/mis-notificaciones — requiere sesión */
exports.misNotificaciones = async (req, res) => {
  try {
    const notificaciones = await Notificacion.findAll({
      where: { id_usuario: req.user.id_usuario },
      include: [{ model: Tramite, include: [{ model: ProcedimientoTupa, as: 'procedimiento' }] }],
      order: [['createdAt', 'DESC']],
      limit: 20,
    });
    res.json(notificaciones);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al listar notificaciones.' });
  }
};

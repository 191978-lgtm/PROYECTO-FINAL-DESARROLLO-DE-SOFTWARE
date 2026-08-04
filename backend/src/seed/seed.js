require('dotenv').config();
const bcrypt = require('bcryptjs');
const {
  sequelize, Usuario, Dependencia, ProcedimientoTupa, Requisito, Tramite,
} = require('../models');

async function seed() {
  console.log('🌱 Iniciando seed de la base de datos PLADDES...');
  await sequelize.sync({ force: true }); // ⚠️ recrea todas las tablas (solo para desarrollo)

  // ── Dependencias ──
  const [secretaria, vrac, diga, uth, decanato] = await Dependencia.bulkCreate([
    { nombre: 'Secretaría General', tipo: 'oficina', descripcion: 'Unidad de Trámite Documentario y Grados/Títulos' },
    { nombre: 'VRAC', tipo: 'vicerrectorado', descripcion: 'Vicerrectorado Académico' },
    { nombre: 'DIGA', tipo: 'oficina', descripcion: 'Dirección General de Administración' },
    { nombre: 'UTH', tipo: 'oficina', descripcion: 'Unidad de Talento Humano' },
    { nombre: 'Facultad de Ingeniería Informática y de Sistemas', tipo: 'facultad', descripcion: 'FIEIM' },
  ], { returning: true });

  // ── Catálogo TUPA (basado en el catálogo del prototipo) ──
  const catalogo = [
    { codigo: 'EST-01', nombre: 'Expedición de Grado de Bachiller', seccion: 'Grados y Titulos', rol_solicitante: 'estudiante', costo: 150, plazo_dias: 30, id_dep_destino: secretaria.id_dependencia,
      requisitos: ['Solicitud dirigida al Decano', 'Constancia de egresado', 'Voucher de pago', 'Foto a color 4x4 (2 unidades)', 'Copia DNI'] },
    { codigo: 'EST-02', nombre: 'Expedición de Título Profesional', seccion: 'Grados y Titulos', rol_solicitante: 'estudiante', costo: 250, plazo_dias: 30, id_dep_destino: secretaria.id_dependencia,
      requisitos: ['Solicitud dirigida al Decano', 'Copia del Grado de Bachiller', 'Voucher de pago', 'Foto a color 4x4 (2 unidades)', 'Copia DNI'] },
    { codigo: 'EST-03', nombre: 'Duplicado de Diploma de Bachiller', seccion: 'Grados y Titulos', rol_solicitante: 'estudiante', costo: 120, plazo_dias: 20, id_dep_destino: secretaria.id_dependencia,
      requisitos: ['Solicitud simple', 'Denuncia policial (pérdida) o diploma deteriorado', 'Voucher de pago', 'Foto a color 4x4'] },
    { codigo: 'EST-04', nombre: 'Certificado de Estudios Semestral', seccion: 'Certificados', rol_solicitante: 'estudiante', costo: 25, plazo_dias: 5, id_dep_destino: secretaria.id_dependencia,
      requisitos: ['Solicitud simple', 'Voucher de pago', 'Copia DNI'] },
    { codigo: 'EST-05', nombre: 'Certificado de Estudios Anual', seccion: 'Certificados', rol_solicitante: 'estudiante', costo: 35, plazo_dias: 5, id_dep_destino: secretaria.id_dependencia,
      requisitos: ['Solicitud simple', 'Voucher de pago', 'Copia DNI'] },
    { codigo: 'EST-06', nombre: 'Constancia de Matrícula', seccion: 'Certificados', rol_solicitante: 'estudiante', costo: 15, plazo_dias: 3, id_dep_destino: secretaria.id_dependencia,
      requisitos: ['Solicitud simple', 'Voucher de pago', 'Copia DNI'] },
    { codigo: 'EST-07', nombre: 'Constancia de Egresado', seccion: 'Documentos Varios', rol_solicitante: 'estudiante', costo: 20, plazo_dias: 3, id_dep_destino: secretaria.id_dependencia,
      requisitos: ['Solicitud simple', 'Voucher de pago', 'Copia DNI'] },
    { codigo: 'EST-08', nombre: 'Duplicado de Carné Universitario', seccion: 'Documentos Varios', rol_solicitante: 'estudiante', costo: 15, plazo_dias: 5, id_dep_destino: secretaria.id_dependencia,
      requisitos: ['Solicitud simple', 'Denuncia policial o carné deteriorado', 'Voucher de pago', 'Foto a color 4x4'] },
    { codigo: 'EST-09', nombre: 'Rectificación de Datos Personales', seccion: 'Documentos Varios', rol_solicitante: 'estudiante', costo: 20, plazo_dias: 10, id_dep_destino: secretaria.id_dependencia,
      requisitos: ['Solicitud simple', 'Copia DNI', 'Partida de nacimiento actualizada', 'Voucher de pago'] },
    { codigo: 'DOC-01', nombre: 'Constancia de Servicios Docentes', seccion: 'Tramites Administrativos', rol_solicitante: 'docente', costo: 30, plazo_dias: 5, id_dep_destino: uth.id_dependencia,
      requisitos: ['Solicitud dirigida a UTH', 'Voucher de pago', 'Copia DNI'] },
    { codigo: 'DOC-02', nombre: 'Licencia sin Goce de Haber', seccion: 'Tramites Administrativos', rol_solicitante: 'docente', costo: 0, plazo_dias: 15, id_dep_destino: uth.id_dependencia,
      requisitos: ['Solicitud dirigida a UTH', 'Sustento del motivo de licencia', 'Visto bueno del Decanato', 'Copia DNI'] },
    { codigo: 'DOC-03', nombre: 'Reconocimiento de Tiempo de Servicios', seccion: 'Tramites Administrativos', rol_solicitante: 'docente', costo: 50, plazo_dias: 20, id_dep_destino: uth.id_dependencia,
      requisitos: ['Solicitud dirigida a UTH', 'Certificados de trabajo previos', 'Voucher de pago', 'Copia DNI'] },
    { codigo: 'DOC-04', nombre: 'Certificado de Haber Percibido Haberes', seccion: 'Tramites Administrativos', rol_solicitante: 'docente', costo: 25, plazo_dias: 5, id_dep_destino: diga.id_dependencia,
      requisitos: ['Solicitud dirigida a DIGA', 'Voucher de pago', 'Copia DNI'] },
    { codigo: 'DOC-05', nombre: 'Cambio de Categoría Docente', seccion: 'Tramites Administrativos', rol_solicitante: 'docente', costo: 0, plazo_dias: 30, id_dep_destino: vrac.id_dependencia,
      requisitos: ['Solicitud dirigida a VRAC', 'Expediente de méritos', 'Resolución de nombramiento', 'Copia DNI'] },
    { codigo: 'DOC-06', nombre: 'Licencia por Estudios de Postgrado', seccion: 'Tramites Administrativos', rol_solicitante: 'docente', costo: 0, plazo_dias: 30, id_dep_destino: vrac.id_dependencia,
      requisitos: ['Solicitud dirigida a VRAC', 'Constancia de admisión al postgrado', 'Visto bueno del Decanato'] },
    { codigo: 'PUB-01', nombre: 'Admisión de Víctimas de Terrorismo', seccion: 'Publico en General', rol_solicitante: 'publico', costo: 0, plazo_dias: 30, id_dep_destino: vrac.id_dependencia,
      requisitos: ['Solicitud simple', 'Resolución de reconocimiento CVR', 'Copia DNI'] },
    { codigo: 'PUB-02', nombre: 'Solicitud de Información Pública', seccion: 'Publico en General', rol_solicitante: 'publico', costo: 0, plazo_dias: 7, id_dep_destino: secretaria.id_dependencia,
      requisitos: ['Solicitud simple (Ley N° 27806)', 'Copia DNI', 'Descripción precisa de la información solicitada'] },
    { codigo: 'PUB-03', nombre: 'Solicitud de Convenio Institucional', seccion: 'Publico en General', rol_solicitante: 'publico', costo: 0, plazo_dias: 30, id_dep_destino: vrac.id_dependencia,
      requisitos: ['Carta de presentación institucional', 'Propuesta de convenio', 'Datos del representante legal', 'Copia DNI/RUC'] },
    { codigo: 'PUB-04', nombre: 'Certificación de Documentos UNSAAC', seccion: 'Publico en General', rol_solicitante: 'publico', costo: 10, plazo_dias: 2, id_dep_destino: secretaria.id_dependencia,
      requisitos: ['Solicitud simple', 'Documentos originales a certificar', 'Voucher de pago'] },
    { codigo: 'PUB-05', nombre: 'Inscripción a Cursos de Extensión', seccion: 'Publico en General', rol_solicitante: 'publico', costo: 0, plazo_dias: 3, id_dep_destino: vrac.id_dependencia,
      requisitos: ['Ficha de inscripción', 'Copia DNI', 'Voucher de pago (según curso)'] },
  ];

  for (const item of catalogo) {
    const { requisitos, ...datos } = item;
    const proc = await ProcedimientoTupa.create(datos);
    await Requisito.bulkCreate(
      requisitos.map((desc, i) => ({ id_procedimiento: proc.id_procedimiento, descripcion: desc, orden: i + 1 }))
    );
  }
  console.log(`✅ ${catalogo.length} procedimientos TUPA creados con sus requisitos.`);

  // ── Usuarios demo (contraseña para todos: "12345678") ──
  const password_hash = await bcrypt.hash('12345678', 10);

  const estudiante = await Usuario.create({
    nombres: 'Ana', apellidos: 'García Quispe', dni: '47382910', email: 'a.garcia@unsaac.edu.pe',
    telefono: '999999999', codigo_univ: '182930', password_hash, rol: 'estudiante',
    id_dependencia: null,
  });

  const docente = await Usuario.create({
    nombres: 'Luis', apellidos: 'Monzón Condori', dni: '23456789', email: 'l.monzon@unsaac.edu.pe',
    telefono: '999888777', password_hash, rol: 'docente', id_dependencia: null,
  });

  const admin = await Usuario.create({
    nombres: 'Admin', apellidos: 'Secretaría General', dni: '10000001', email: 'admin.sg@unsaac.edu.pe',
    telefono: '999000000', password_hash, rol: 'admin', id_dependencia: secretaria.id_dependencia,
  });

  const superadmin = await Usuario.create({
    nombres: 'Super', apellidos: 'Administrador', dni: '10000000', email: 'superadmin@unsaac.edu.pe',
    telefono: '999000001', password_hash, rol: 'superadmin', id_dependencia: null,
  });

  console.log('✅ Usuarios demo creados (contraseña para todos: 12345678):');
  console.log(`   Estudiante  -> ${estudiante.email}`);
  console.log(`   Docente     -> ${docente.email}`);
  console.log(`   Admin       -> ${admin.email}`);
  console.log(`   Superadmin  -> ${superadmin.email}`);

  console.log('\n🌱 Seed completado con éxito.');
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Error en el seed:', err);
  process.exit(1);
});

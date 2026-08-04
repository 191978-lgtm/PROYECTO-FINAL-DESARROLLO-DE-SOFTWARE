const router = require('express').Router();
const reporteController = require('../controllers/reporteController');
const { requiereAuth, requiereRol } = require('../middleware/auth');

router.use(requiereAuth, requiereRol('admin', 'superadmin'));

router.get('/estadisticas', reporteController.estadisticas);
router.get('/exportar/excel', reporteController.exportarExcel);
router.get('/exportar/pdf', reporteController.exportarPDF);

module.exports = router;

const router = require('express').Router();
const adminController = require('../controllers/adminController');
const { requiereAuth, requiereRol } = require('../middleware/auth');

router.use(requiereAuth, requiereRol('admin', 'superadmin'));

router.get('/expedientes', adminController.bandejaExpedientes);
router.get('/kpis', adminController.kpis);
router.patch('/expedientes/:id/estado', adminController.cambiarEstado);
router.patch('/pagos/:id/verificar', adminController.verificarPago);
router.get('/dependencias', adminController.dependencias);

module.exports = router;

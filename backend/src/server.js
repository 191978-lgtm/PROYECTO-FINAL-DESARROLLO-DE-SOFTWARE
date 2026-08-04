require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 4000;

async function iniciar() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a MySQL establecida.');

    // Sincroniza los modelos con las tablas (crea las que falten).
    // En producción se recomienda usar migraciones en vez de sync({ alter: true }).
    await sequelize.sync({ alter: true });
    console.log('✅ Modelos sincronizados con la base de datos.');

    app.listen(PORT, () => {
      console.log(`🚀 API PLADDES escuchando en http://localhost:${PORT}`);
      console.log(`   Prueba: http://localhost:${PORT}/api/health`);
    });
  } catch (err) {
    console.error('❌ No se pudo iniciar el servidor:', err.message);
    console.error('   Verifica que MySQL esté corriendo y que .env tenga los datos correctos.');
    process.exit(1);
  }
}

iniciar();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Origen no permitido por CORS'));
      }
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Archivos subidos (documentos adjuntos, vouchers) accesibles solo internamente,
// aquí se exponen para que el panel admin pueda previsualizarlos.
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/api/health', (req, res) => res.json({ ok: true, servicio: 'PLADDES API', hora: new Date() }));

app.use('/api/status', require('./routes/status'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/procedimientos', require('./routes/procedimientos'));
app.use('/api/tramites', require('./routes/tramites'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/reportes', require('./routes/reportes'));

// Manejador de errores (incluye errores de Multer: tamaño/formato de archivo)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor.' });
});

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada.' }));

module.exports = app;

# PLADDES — Plataforma Web TUPA UNSAAC

Sistema funcional de trámite documentario virtual desarrollado para el curso
**Desarrollo de Software I (2026-I)** — Ingeniería Informática y de Sistemas, UNSAAC.

Stack: **React + Tailwind CSS** (frontend) · **Node.js + Express** (backend/API REST) ·
**MySQL** (base de datos) · **JWT** (autenticación) · **Nodemailer** (notificaciones) ·
**ExcelJS + PDFKit** (reportes exportables).

---

## 1. Requisitos previos

- **Node.js** 18 o superior ([nodejs.org](https://nodejs.org))
- **MySQL** 8.x o **MariaDB** 10.x corriendo localmente (o XAMPP/WAMP/MAMP)
- Un editor de código (VS Code recomendado)

Verifica versiones:
```bash
node -v
npm -v
mysql --version
```

---

## 2. Estructura del proyecto

```
pladdes-project/
├── backend/          # API REST (Node.js + Express + MySQL)
│   ├── src/
│   │   ├── config/       # Conexión a la base de datos
│   │   ├── models/       # Modelos Sequelize (basados en el diagrama ER)
│   │   ├── controllers/  # Lógica de negocio
│   │   ├── routes/       # Endpoints de la API
│   │   ├── middleware/   # Autenticación JWT
│   │   ├── utils/        # Correo, subida de archivos, helpers
│   │   └── seed/         # Datos de prueba (catálogo TUPA + usuarios demo)
│   └── uploads/       # Documentos adjuntos subidos por los usuarios
└── frontend/          # React + Vite + Tailwind
    └── src/
        ├── pages/        # Landing, Wizard, Seguimiento, Mi Panel, Panel Admin
        ├── components/    # Navbar, LoginModal, gráficas, tarjetas, etc.
        ├── context/       # Sesión de usuario (JWT)
        └── api/           # Cliente Axios
```

---

## 3. Configurar la base de datos MySQL

Tienes **dos formas** de crear la base de datos. Son equivalentes, elige la que prefieras:

### Opción A — Importar el script SQL ya generado (recomendado para tu docente)
La carpeta [`database/`](./database) contiene el script `.sql` real, con las
sentencias `CREATE TABLE` de las 9 tablas (exportado con `mysqldump` desde una
base ya funcionando). Es la evidencia física del diseño de base de datos.

```bash
mysql -u root -p < database/schema_con_datos.sql
```

Esto crea la base `pladdes_tupa` con las tablas **y** los datos de prueba
(catálogo TUPA + usuarios demo) en un solo paso — no hace falta correr el
seed después. Ver [`database/README.md`](./database/README.md) para más detalle.

### Opción B — Dejar que el backend genere las tablas automáticamente
Crea solo la base vacía:
```sql
CREATE DATABASE pladdes_tupa CHARACTER SET utf8mb4;
CREATE USER 'pladdes'@'localhost' IDENTIFIED BY 'pladdes123';
GRANT ALL PRIVILEGES ON pladdes_tupa.* TO 'pladdes'@'localhost';
FLUSH PRIVILEGES;
```
Y luego sigue el paso 4 de abajo (`npm run seed`), que usa Sequelize (el ORM)
para crear las tablas desde los modelos en `backend/src/models/`.

> Si usaste la **Opción A**, puedes saltarte el `npm run seed` del paso 4 —
> tu base ya tiene tablas y datos listos.

---

## 4. Instalar y correr el backend

```bash
cd backend
npm install
cp .env.example .env
```

Edita `backend/.env` con los datos de tu base de datos (si usaste el usuario
`pladdes` de arriba, ya funciona tal cual). Genera también un `JWT_SECRET`
propio por seguridad.

**Sembrar datos de prueba** (catálogo TUPA con 20 procedimientos + usuarios demo):
```bash
npm run seed
```

Esto crea las tablas y las llena con:
- 20 procedimientos del TUPA (grados, títulos, certificados, trámites docentes, público en general) con sus requisitos.
- 4 usuarios de prueba, **contraseña `12345678` para todos**:

| Rol | Correo |
|---|---|
| Estudiante | `a.garcia@unsaac.edu.pe` |
| Docente | `l.monzon@unsaac.edu.pe` |
| Admin (Secretaría General) | `admin.sg@unsaac.edu.pe` |
| Superadmin | `superadmin@unsaac.edu.pe` |

**Iniciar el servidor:**
```bash
npm run dev      # con recarga automática (nodemon)
# o
npm start        # modo normal
```

El backend queda escuchando en **http://localhost:4000**. Verifica con:
```
http://localhost:4000/api/health
```

### Correo electrónico (notificaciones)
Si dejas `SMTP_*` vacío en `.env`, el sistema usa automáticamente una cuenta de
prueba **Ethereal**: cada vez que se envía un correo (registro de trámite,
cambio de estado), la consola del backend imprime un enlace de **vista previa**
donde puedes ver el correo simulado. Para correo real, configura un SMTP
(Gmail, Outlook, SendGrid, etc.) en las variables `SMTP_HOST`, `SMTP_USER`,
`SMTP_PASSWORD`.

---

## 5. Instalar y correr el frontend

En otra terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

El frontend queda en **http://localhost:5173** y ya está configurado para
consumir la API en `http://localhost:4000/api` (puedes cambiarlo en
`frontend/.env` si despliegas el backend en otra URL).

---

## 6. Flujo de prueba sugerido

1. Abre `http://localhost:5173`.
2. Sin iniciar sesión, ve al catálogo y elige un trámite de "Público en General" → completa el wizard de 4 pasos → verifica el correo simulado (enlace en consola del backend) → copia el código de seguimiento.
3. Ve a "Seguimiento" y consulta el código → verás la línea de tiempo del expediente.
4. Inicia sesión como **Admin** (`admin.sg@unsaac.edu.pe` / `12345678`) → entra a "Panel Admin" → verás el expediente en la bandeja → cámbialo de estado (esto dispara otro correo automático) → ve a la pestaña "Reportes y Estadísticas" y exporta a PDF/Excel.
5. Inicia sesión como **Estudiante** (`a.garcia@unsaac.edu.pe`) → ve a "Mi Panel" para ver tus trámites y notificaciones.

---

## 7. Módulos implementados (mapeo con el Plan de Proyecto)

| Módulo del plan | Estado | Dónde está |
|---|---|---|
| Migración a React + Tailwind | ✅ | `frontend/` completo |
| Autenticación JWT + roles | ✅ | `backend/src/controllers/authController.js`, `frontend/src/context/AuthContext.jsx` |
| Catálogo TUPA digital | ✅ | `backend/src/controllers/procedimientoController.js`, `frontend/src/pages/Landing.jsx` |
| Wizard de registro (4 pasos) | ✅ | `frontend/src/pages/Wizard.jsx` |
| Guía de documentos requeridos | ✅ | Requisitos por procedimiento, mostrados en el paso 3 del wizard |
| Seguimiento con línea de tiempo | ✅ | `frontend/src/pages/Seguimiento.jsx` |
| Verificación de pagos (clave/voucher) | ✅ (simulado) | Modelo `Pago`, endpoint `/admin/pagos/:id/verificar` |
| Notificaciones automáticas por correo | ✅ | `backend/src/utils/mailer.js` (registro + cambio de estado) |
| Panel administrativo (bandeja) | ✅ | `frontend/src/pages/admin/PanelAdmin.jsx` |
| Reportes con exportación PDF/Excel | ✅ | `backend/src/controllers/reporteController.js` |

### Notas para tu sustentación (honestidad académica)
- La **verificación de pagos** es una *simulación*: el sistema registra y
  permite validar manualmente la clave de pago, pero no está conectado al
  sistema real de caja de la UNSAAC (no se tiene acceso a esa API). Esto es
  consistente con lo planteado como "pre-verificación" en el Sprint 3 de tu
  Plan de Proyecto.
- El **envío de correos** es completamente funcional; en modo desarrollo usa
  una cuenta de prueba (Ethereal) que no entrega a bandejas reales, pero el
  mecanismo es el mismo que se usaría en producción con un SMTP institucional.
- Todas las contraseñas de la base sembrada están hasheadas con bcrypt; nunca
  se guardan en texto plano.

---

## 8. Despliegue en la nube (pendiente / a tu cargo)

Cuando quieras desplegar (Railway, Render, etc.):
1. **Base de datos**: crea una instancia MySQL administrada (Railway/Render/PlanetScale/Clever Cloud tienen planes gratuitos).
2. **Backend**: despliega la carpeta `backend/` como servicio Node.js, configurando las variables de entorno de `.env.example` con los datos reales de producción.
3. **Frontend**: compila con `npm run build` dentro de `frontend/` y sube la carpeta `dist/` (o despliega directo en Vercel/Netlify), apuntando `VITE_API_URL` a la URL pública de tu backend.
4. Actualiza `FRONTEND_URL` en el `.env` del backend para que CORS permita tu dominio de frontend en producción.

---

## 9. Comandos de referencia rápida

```bash
# Backend
cd backend && npm install && npm run seed && npm run dev

# Frontend (en otra terminal)
cd frontend && npm install && npm run dev
```

Desarrollado para la asignatura **Desarrollo de Software I — 2026-I**,
Programa Académico de Ingeniería Informática y de Sistemas, UNSAAC.

# Despliegue de PLADDES

## 1. Preparar GitHub

1. Crear un repositorio nuevo en GitHub.
2. Subir el proyecto completo.
3. Asegurarse de que `.env` no se suba al repositorio.

## 2. Base de datos en Railway

1. Ingresar a Railway.
2. Crear un proyecto nuevo.
3. Agregar servicio de base de datos MySQL.
4. Tomar estos datos:
   - `DB_HOST`
   - `DB_PORT`
   - `DB_NAME`
   - `DB_USER`
   - `DB_PASSWORD`

## 3. Backend en Render

1. Conectar el repositorio GitHub a Render.
2. Crear servicio web.
3. Configurar:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`

4. Definir variables de entorno en Render:
   - `NODE_ENV=production`
   - `PORT=10000`
   - `DB_HOST=<host de Railway>`
   - `DB_PORT=3306`
   - `DB_NAME=<nombre de la base>`
   - `DB_USER=<usuario>`
   - `DB_PASSWORD=<password>`
   - `JWT_SECRET=<valor seguro>`
   - `JWT_EXPIRES_IN=8h`
   - `FRONTEND_URL=https://<tu-dominio-vercel>`
   - `SMTP_HOST=`
   - `SMTP_PORT=587`
   - `SMTP_USER=`
   - `SMTP_PASSWORD=`
   - `SMTP_FROM="PLADDES UNSAAC <no-reply@unsaac.edu.pe>"`
   - `MAINTENANCE_ACTIVE=false`

5. Hacer deploy.

## 4. Frontend en Vercel

1. Conectar el repositorio GitHub a Vercel.
2. Crear proyecto nuevo.
3. Configurar el directorio raíz como `frontend`.
4. Construir con:
   - `npm install`
   - `npm run build`

5. Definir la variable de entorno:
   - `VITE_API_URL=https://<tu-backend-render>/api`

6. Hacer deploy.

## 5. Conexión final

- El frontend queda en Vercel.
- El backend queda en Render.
- La base de datos queda en Railway.

La conexión se realiza mediante:

- `VITE_API_URL` en Vercel apuntando al backend de Render.
- `FRONTEND_URL` en Render apuntando al frontend de Vercel.

## 6. Verificación final

Después del deploy, revisar:

- `https://<tu-vercel>/`
- `https://<tu-render>/api/health`
- flujo de creación de trámite desde el frontend.

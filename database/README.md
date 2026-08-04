# Base de Datos — PLADDES TUPA UNSAAC

Esta carpeta contiene el **script SQL real** de la base de datos, exportado
directamente desde MySQL/MariaDB después de correr el proyecto. Aquí SÍ están
las sentencias `CREATE TABLE` con sus llaves primarias, foráneas y tipos de
dato — tal como lo pediría un docente que quiere ver el diseño físico de la
base de datos, no solo el código del ORM.

## Archivos

| Archivo | Contenido | Úsalo cuando... |
|---|---|---|
| `schema.sql` | Solo la **estructura**: 9 tablas, PK/FK, ENUMs, índices. Sin datos. | Quieras mostrar el diseño de BD "limpio" o partir de cero. |
| `schema_con_datos.sql` | Estructura **+ datos**: catálogo TUPA (20 procedimientos con requisitos), 5 dependencias y 4 usuarios demo. | Quieras la base lista para hacer la demo/sustentación de inmediato. |
| `estructura_referencia.txt` | Listado plano de todas las columnas por tabla (tipo, nulos, llaves). | Quieras revisar rápido la estructura sin abrir un cliente SQL. |

## Cómo importar (elige una opción)

### Opción A — Línea de comandos
```bash
mysql -u root -p < schema_con_datos.sql
```
El script crea la base de datos `pladdes_tupa` automáticamente
(`CREATE DATABASE IF NOT EXISTS`), así que no necesitas crearla antes.

### Opción B — MySQL Workbench / phpMyAdmin
1. Abre tu cliente (Workbench, phpMyAdmin, HeidiSQL, DBeaver, etc.).
2. Ve a la opción **"Importar" / "Run SQL Script" / "Ejecutar archivo SQL"**.
3. Selecciona `schema_con_datos.sql`.
4. Ejecuta. Verás las 9 tablas creadas dentro de `pladdes_tupa`.

## Las 9 tablas y su propósito

| Tabla | Para qué sirve |
|---|---|
| `usuario` | Estudiantes, docentes, administradores y superadmin (con rol y contraseña hasheada). |
| `dependencia` | Oficinas de la UNSAAC (Secretaría General, VRAC, DIGA, UTH, Facultades). |
| `procedimiento_tupa` | Catálogo de los 20 trámites del TUPA (nombre, costo, plazo, dependencia destino). |
| `requisito` | Documentos requeridos por cada procedimiento (llave foránea a `procedimiento_tupa`). |
| `tramite` | Cada solicitud/expediente registrado por un usuario o público en general. |
| `documento_adjunto` | Archivos subidos para sustentar un trámite. |
| `pago` | Registro de la clave de pago/voucher asociado a un trámite. |
| `historial_estado` | Bitácora de cada cambio de estado de un trámite (quién, cuándo, por qué). |
| `notificacion` | Correos/alertas enviadas al usuario por cada trámite. |

## Relación con el diagrama ER de tu Plan de Proyecto

Esta estructura es la implementación real del **Diagrama Entidad-Relación**
que ya presentaste en el Plan de Proyecto (Anexo, Figura 9.2). Los nombres de
tabla, columnas y relaciones (`1:N`, `N:1`) son los mismos que planteaste ahí;
la única diferencia es que aquí ya están **creados y funcionando** en una
base de datos real, no solo diagramados.

## ¿De dónde sale este script si no lo escribí a mano?

El proyecto usa **Sequelize** (herramienta ORM) para definir las tablas en
código JavaScript (`backend/src/models/`). Al correr el backend, Sequelize
genera y ejecuta el SQL automáticamente sobre tu base de datos. Este archivo
`.sql` es el resultado de exportar esa base ya creada con `mysqldump`, para
que tengas la evidencia física del diseño (tal como la pide tu docente) sin
depender de tener el backend corriendo.

> Si modificas los modelos en `backend/src/models/` y corres `npm run seed`
> de nuevo, la base cambiará. En ese caso puedes regenerar estos archivos con:
> ```bash
> mysqldump -u root --no-data pladdes_tupa > schema.sql
> mysqldump -u root pladdes_tupa > schema_con_datos.sql
> ```

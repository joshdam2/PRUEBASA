# Ziven Incident — Base de datos

PostgreSQL / Supabase. La autenticación JWT la gestiona el backend Express (no se usa Supabase Auth).

## Archivos

| Archivo | Contenido |
|---|---|
| `schema.sql` | Tablas, claves, CHECK, índices, triggers y bloqueo de la API pública de Supabase |
| `seed.js` | Datos iniciales (idempotente, contraseñas con bcrypt) |
| `.env.example` | Variables de entorno |
| `package.json` | Dependencias (`pg`, `bcryptjs`, `dotenv`) |

## Relaciones

```
usuarios (1) ────< incidencias            incidencias.reportante_id  (NOT NULL, RESTRICT)
tecnicos (1) ────< incidencias            incidencias.tecnico_id     (NULL, RESTRICT)
incidencias (1) ─< historial_estados      historial_estados.incidencia_id (CASCADE)
usuarios (1) ────< historial_estados      historial_estados.usuario_id    (RESTRICT)
```

## Restricciones principales

- `usuarios.rol` ∈ `reportante`, `admin` (por defecto `reportante`). Email único, en minúsculas y con formato válido.
- `incidencias.estado` ∈ `reportada`, `asignada`, `en_proceso`, `resuelta` (por defecto `reportada`).
- `incidencias.prioridad` ∈ `baja`, `media`, `alta` (por defecto `media`).
- `incidencias.categoria` ∈ `electricidad`, `equipos_audiovisuales`, `redes_internet`, `infraestructura`, `mobiliario`, `otros`.
- Una incidencia fuera de `reportada` debe tener técnico asignado.
- `fecha_resolucion` solo existe cuando el estado es `resuelta` (y viceversa).
- `historial_estados`: `estado_anterior` es NULL solo en el registro inicial; estado anterior y nuevo deben ser distintos; los cambios (anterior no nulo) solo los puede registrar un usuario con rol `admin` (trigger).
- `fecha_actualizacion` se actualiza sola en cada `UPDATE` de `incidencias` (trigger).
- Los técnicos no tienen cuenta: no hay email ni contraseña, y no existe tabla de usuarios técnicos.

## Índices

- `usuarios`: `rol` (más el único de `email`).
- `tecnicos`: `disponible`.
- `incidencias`: `estado`, `prioridad`, `categoria`, `(reportante_id, fecha_creacion DESC)`, `tecnico_id` (parcial, no nulos), `fecha_creacion DESC`, `(estado, prioridad)`.
- `historial_estados`: `(incidencia_id, fecha_cambio)`, `usuario_id`.

## Cómo ejecutarlo

1. Requisitos: Node.js 18+ y un proyecto de Supabase (o PostgreSQL 13+).
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Configurar variables:
   ```bash
   cp .env.example .env
   # completa DATABASE_URL, SEED_ADMIN_PASSWORD y SEED_REPORTANTE_PASSWORD
   ```
4. Crear la estructura y cargar los datos, con una de estas opciones:
   - **Todo con Node:** `npm run db:setup` (aplica `schema.sql` y luego el seed).
   - **Por separado:**
     - Estructura: pega `schema.sql` en el SQL Editor de Supabase, o ejecuta `psql "$DATABASE_URL" -f schema.sql`.
     - Datos: `npm run seed`.
5. Repetir `npm run seed` es seguro: no duplica registros.

## Datos de prueba

- 1 admin (`admin@ziven.test` por defecto) y 4 reportantes (`@ziven.test`), con las contraseñas de tu `.env`.
- 8 técnicos ficticios (uno de ellos con `disponible = false`).
- 12 incidencias repartidas en los cuatro estados, con su historial.

## Notas para el backend Express

- Usa `DATABASE_URL` (librería `pg`) o la `service_role` key (supabase-js). Ambas ignoran RLS.
- Las tablas tienen RLS activado sin políticas y permisos revocados a `anon`/`authenticated`, así que la clave pública de Supabase no puede leer `password_hash`.
- Compara contraseñas con `bcryptjs.compare()` y firma el JWT con `JWT_SECRET`.
- Al cambiar el estado de una incidencia, hazlo en una transacción: `UPDATE incidencias` + `INSERT INTO historial_estados` (y pon `fecha_resolucion = now()` al pasar a `resuelta`).
- Cambiar `SEED_*_PASSWORD` y repetir el seed no modifica contraseñas de usuarios ya creados.

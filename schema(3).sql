-- =============================================================================
-- Ziven Incident — Esquema PostgreSQL / Supabase
-- Requiere PostgreSQL 13+ (gen_random_uuid() es nativo). Supabase lo cumple.
-- Es idempotente: se puede ejecutar varias veces sin romper nada.
-- La autenticación (JWT) la gestiona el backend Express, NO Supabase Auth.
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. usuarios  (solo roles: reportante, admin)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.usuarios (
  id              uuid        NOT NULL DEFAULT gen_random_uuid(),
  nombre          text        NOT NULL,
  email           text        NOT NULL,
  password_hash   text        NOT NULL,
  rol             text        NOT NULL DEFAULT 'reportante',
  fecha_creacion  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT usuarios_pkey               PRIMARY KEY (id),
  CONSTRAINT usuarios_email_key          UNIQUE (email),
  CONSTRAINT usuarios_nombre_no_vacio    CHECK (length(btrim(nombre)) > 0),
  CONSTRAINT usuarios_email_formato      CHECK (email = lower(email)
                                                AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  CONSTRAINT usuarios_password_no_vacio  CHECK (length(password_hash) > 0),
  CONSTRAINT usuarios_rol_valido         CHECK (rol IN ('reportante', 'admin'))
);

CREATE INDEX IF NOT EXISTS usuarios_rol_idx ON public.usuarios (rol);

-- -----------------------------------------------------------------------------
-- 2. tecnicos  (sin cuenta de acceso ni contraseña)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tecnicos (
  id              uuid        NOT NULL DEFAULT gen_random_uuid(),
  nombre          text        NOT NULL,
  especialidad    text        NOT NULL,
  disponible      boolean     NOT NULL DEFAULT true,
  fecha_creacion  timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT tecnicos_pkey                 PRIMARY KEY (id),
  CONSTRAINT tecnicos_nombre_no_vacio      CHECK (length(btrim(nombre)) > 0),
  CONSTRAINT tecnicos_especialidad_no_vacia CHECK (length(btrim(especialidad)) > 0)
);

CREATE INDEX IF NOT EXISTS tecnicos_disponible_idx ON public.tecnicos (disponible);

-- -----------------------------------------------------------------------------
-- 3. incidencias
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.incidencias (
  id                   uuid        NOT NULL DEFAULT gen_random_uuid(),
  titulo               text        NOT NULL,
  descripcion          text        NOT NULL,
  ubicacion            text        NOT NULL,
  categoria            text        NOT NULL,
  prioridad            text        NOT NULL DEFAULT 'media',
  estado               text        NOT NULL DEFAULT 'reportada',
  reportante_id        uuid        NOT NULL,
  tecnico_id           uuid        NULL,
  fecha_creacion       timestamptz NOT NULL DEFAULT now(),
  fecha_actualizacion  timestamptz NOT NULL DEFAULT now(),
  fecha_resolucion     timestamptz NULL,

  CONSTRAINT incidencias_pkey PRIMARY KEY (id),

  -- Un reportante puede crear muchas incidencias. No se puede borrar un usuario con incidencias.
  CONSTRAINT incidencias_reportante_fk FOREIGN KEY (reportante_id)
    REFERENCES public.usuarios (id) ON UPDATE CASCADE ON DELETE RESTRICT,

  -- Un técnico puede tener muchas incidencias. No se puede borrar un técnico con incidencias
  -- (para retirarlo, usar disponible = false).
  CONSTRAINT incidencias_tecnico_fk FOREIGN KEY (tecnico_id)
    REFERENCES public.tecnicos (id) ON UPDATE CASCADE ON DELETE RESTRICT,

  CONSTRAINT incidencias_titulo_no_vacio      CHECK (length(btrim(titulo)) > 0),
  CONSTRAINT incidencias_descripcion_no_vacia CHECK (length(btrim(descripcion)) > 0),
  CONSTRAINT incidencias_ubicacion_no_vacia   CHECK (length(btrim(ubicacion)) > 0),

  CONSTRAINT incidencias_categoria_valida CHECK (categoria IN (
    'electricidad', 'equipos_audiovisuales', 'redes_internet',
    'infraestructura', 'mobiliario', 'otros'
  )),
  CONSTRAINT incidencias_prioridad_valida CHECK (prioridad IN ('baja', 'media', 'alta')),
  CONSTRAINT incidencias_estado_valido    CHECK (estado IN (
    'reportada', 'asignada', 'en_proceso', 'resuelta'
  )),

  -- Coherencia entre estado, técnico y fechas
  CONSTRAINT incidencias_tecnico_segun_estado
    CHECK (estado = 'reportada' OR tecnico_id IS NOT NULL),
  CONSTRAINT incidencias_resolucion_segun_estado
    CHECK ((estado = 'resuelta') = (fecha_resolucion IS NOT NULL)),
  CONSTRAINT incidencias_fechas_coherentes
    CHECK (fecha_actualizacion >= fecha_creacion
           AND (fecha_resolucion IS NULL OR fecha_resolucion >= fecha_creacion))
);

CREATE INDEX IF NOT EXISTS incidencias_estado_idx          ON public.incidencias (estado);
CREATE INDEX IF NOT EXISTS incidencias_prioridad_idx       ON public.incidencias (prioridad);
CREATE INDEX IF NOT EXISTS incidencias_categoria_idx       ON public.incidencias (categoria);
CREATE INDEX IF NOT EXISTS incidencias_reportante_idx      ON public.incidencias (reportante_id, fecha_creacion DESC);
CREATE INDEX IF NOT EXISTS incidencias_tecnico_idx         ON public.incidencias (tecnico_id) WHERE tecnico_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS incidencias_fecha_creacion_idx  ON public.incidencias (fecha_creacion DESC);
CREATE INDEX IF NOT EXISTS incidencias_estado_prioridad_idx ON public.incidencias (estado, prioridad);

-- fecha_actualizacion se mantiene sola en cada UPDATE
CREATE OR REPLACE FUNCTION public.fn_incidencias_set_fecha_actualizacion()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.fecha_actualizacion := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_incidencias_fecha_actualizacion ON public.incidencias;
CREATE TRIGGER trg_incidencias_fecha_actualizacion
  BEFORE UPDATE ON public.incidencias
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_incidencias_set_fecha_actualizacion();

-- -----------------------------------------------------------------------------
-- 4. historial_estados
--    estado_anterior = NULL en el registro inicial (creación de la incidencia,
--    con usuario_id = reportante). Los cambios posteriores los registra un admin.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.historial_estados (
  id               uuid        NOT NULL DEFAULT gen_random_uuid(),
  incidencia_id    uuid        NOT NULL,
  estado_anterior  text        NULL,
  estado_nuevo     text        NOT NULL,
  usuario_id       uuid        NOT NULL,
  fecha_cambio     timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT historial_estados_pkey PRIMARY KEY (id),

  -- Si se borra la incidencia, se borra su historial.
  CONSTRAINT historial_incidencia_fk FOREIGN KEY (incidencia_id)
    REFERENCES public.incidencias (id) ON UPDATE CASCADE ON DELETE CASCADE,

  CONSTRAINT historial_usuario_fk FOREIGN KEY (usuario_id)
    REFERENCES public.usuarios (id) ON UPDATE CASCADE ON DELETE RESTRICT,

  CONSTRAINT historial_estado_anterior_valido CHECK (
    estado_anterior IS NULL
    OR estado_anterior IN ('reportada', 'asignada', 'en_proceso', 'resuelta')
  ),
  CONSTRAINT historial_estado_nuevo_valido CHECK (
    estado_nuevo IN ('reportada', 'asignada', 'en_proceso', 'resuelta')
  ),
  CONSTRAINT historial_estado_distinto CHECK (
    estado_anterior IS DISTINCT FROM estado_nuevo
  )
);

CREATE INDEX IF NOT EXISTS historial_incidencia_fecha_idx
  ON public.historial_estados (incidencia_id, fecha_cambio);
CREATE INDEX IF NOT EXISTS historial_usuario_idx
  ON public.historial_estados (usuario_id);

-- Solo un administrador puede registrar un cambio de estado (estado_anterior no nulo).
-- El registro inicial (estado_anterior NULL) lo puede crear el reportante.
CREATE OR REPLACE FUNCTION public.fn_historial_validar_usuario()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.estado_anterior IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.usuarios u
                     WHERE u.id = NEW.usuario_id AND u.rol = 'admin') THEN
    RAISE EXCEPTION 'Solo un usuario administrador puede registrar cambios de estado (usuario_id = %)', NEW.usuario_id
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_historial_validar_usuario ON public.historial_estados;
CREATE TRIGGER trg_historial_validar_usuario
  BEFORE INSERT OR UPDATE ON public.historial_estados
  FOR EACH ROW
  EXECUTE FUNCTION public.fn_historial_validar_usuario();

-- -----------------------------------------------------------------------------
-- 5. Seguridad en Supabase
--    Supabase expone las tablas de "public" por la API REST (PostgREST) con la
--    clave anon. Como la auth la hace el backend, se bloquea ese acceso:
--    RLS activado SIN políticas + permisos revocados a anon/authenticated.
--    El backend debe usar DATABASE_URL (rol postgres) o la service_role key,
--    que ignoran RLS. NUNCA exponer esas credenciales al frontend.
-- -----------------------------------------------------------------------------
ALTER TABLE public.usuarios          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tecnicos          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incidencias       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historial_estados ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format(
        'REVOKE ALL ON public.usuarios, public.tecnicos, public.incidencias, public.historial_estados FROM %I', r);
    END IF;
  END LOOP;
END
$$;

COMMIT;

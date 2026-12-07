'use strict';

/**
 * Ziven Incident — seed.js
 *
 * Inserta datos de prueba: 1 admin, 4 reportantes, 8 técnicos, 12 incidencias
 * y su historial de estados.
 *
 * Reproducible e idempotente:
 *  - Técnicos, incidencias e historial usan UUID fijos + ON CONFLICT DO NOTHING.
 *  - Usuarios se identifican por email (único); si ya existen no se vuelven a crear
 *    ni se re-hashea su contraseña.
 *  - Todo corre en una transacción: o se inserta todo o nada.
 *
 * Uso:
 *   node seed.js              -> solo datos (el esquema ya debe existir)
 *   node seed.js --schema     -> aplica schema.sql y luego los datos
 *   node seed.js --force      -> permite ejecutar con NODE_ENV=production
 */

require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const bcrypt = require('bcryptjs');

// -----------------------------------------------------------------------------
// Configuración
// -----------------------------------------------------------------------------
function requerida(nombre) {
  const valor = process.env[nombre];
  if (!valor || !valor.trim()) {
    throw new Error(`Falta la variable de entorno ${nombre} (revisa tu archivo .env)`);
  }
  return valor.trim();
}

function cargarConfig() {
  const rounds = Number.parseInt(process.env.BCRYPT_ROUNDS || '12', 10);
  if (!Number.isInteger(rounds) || rounds < 10 || rounds > 15) {
    throw new Error('BCRYPT_ROUNDS debe ser un entero entre 10 y 15');
  }

  const passwordAdmin = requerida('SEED_ADMIN_PASSWORD');
  const passwordReportantes = requerida('SEED_REPORTANTE_PASSWORD');
  for (const [nombre, valor] of [
    ['SEED_ADMIN_PASSWORD', passwordAdmin],
    ['SEED_REPORTANTE_PASSWORD', passwordReportantes],
  ]) {
    if (valor.length < 8) throw new Error(`${nombre} debe tener al menos 8 caracteres`);
  }

  return {
    databaseUrl: requerida('DATABASE_URL'),
    ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
    rounds,
    admin: {
      nombre: (process.env.SEED_ADMIN_NOMBRE || 'Administrador Ziven').trim(),
      email: (process.env.SEED_ADMIN_EMAIL || 'admin@ziven.test').trim().toLowerCase(),
      password: passwordAdmin,
    },
    passwordReportantes,
  };
}

// -----------------------------------------------------------------------------
// Utilidades
// -----------------------------------------------------------------------------
/** UUID válido y determinista: prefijo de 1 dígito hex + número secuencial. */
const uid = (prefijo, n) =>
  `${prefijo}0000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const tecnicoId = (n) => uid('1', n);
const incidenciaId = (n) => uid('2', n);
const historialId = (incidencia, paso) => uid('3', incidencia * 100 + paso);

const sumarHoras = (iso, horas) =>
  new Date(new Date(iso).getTime() + horas * 3600 * 1000).toISOString();

// -----------------------------------------------------------------------------
// Datos de prueba
// -----------------------------------------------------------------------------
const REPORTANTES = [
  { nombre: 'Ana Torres', email: 'ana.torres@ziven.test' },
  { nombre: 'Luis Gómez', email: 'luis.gomez@ziven.test' },
  { nombre: 'Camila Vargas', email: 'camila.vargas@ziven.test' },
  { nombre: 'Pedro Núñez', email: 'pedro.nunez@ziven.test' },
];

// Ocho técnicos ficticios (n = 1..8). Sin cuenta ni contraseña.
const TECNICOS = [
  { n: 1, nombre: 'Carlos Mendoza', especialidad: 'Electricidad y cableado eléctrico', disponible: true },
  { n: 2, nombre: 'Lucía Fernández', especialidad: 'Redes y conectividad', disponible: true },
  { n: 3, nombre: 'Jorge Ramírez', especialidad: 'Equipos audiovisuales y proyección', disponible: true },
  { n: 4, nombre: 'Marta Salazar', especialidad: 'Infraestructura y albañilería', disponible: true },
  { n: 5, nombre: 'Diego Quispe', especialidad: 'Carpintería y mobiliario', disponible: true },
  { n: 6, nombre: 'Valeria Rojas', especialidad: 'Soporte de Wi-Fi y servidores', disponible: true },
  { n: 7, nombre: 'Andrés Villca', especialidad: 'Climatización y ventilación', disponible: true },
  { n: 8, nombre: 'Patricia Choque', especialidad: 'Mantenimiento general', disponible: false },
];

/**
 * flujo: transiciones posteriores a "reportada", como [estado_nuevo, horas desde la creación].
 * reportante: índice en REPORTANTES. tecnico: n de TECNICOS o null.
 */
const INCIDENCIAS = [
  {
    n: 1, titulo: 'Proyector del aula no enciende',
    descripcion: 'El proyector del aula 204 no enciende y la luz de estado parpadea en rojo. Hay clase a primera hora.',
    ubicacion: 'Edificio A - Aula 204', categoria: 'equipos_audiovisuales', prioridad: 'alta',
    reportante: 0, tecnico: 3, creada: '2026-11-03T09:15:00Z',
    flujo: [['asignada', 2], ['en_proceso', 26], ['resuelta', 50]],
  },
  {
    n: 2, titulo: 'Wi-Fi intermitente en la biblioteca',
    descripcion: 'La red inalámbrica se cae cada pocos minutos en la sala de lectura del segundo piso.',
    ubicacion: 'Biblioteca central - Piso 2', categoria: 'redes_internet', prioridad: 'alta',
    reportante: 1, tecnico: 2, creada: '2026-11-10T14:30:00Z',
    flujo: [['asignada', 1], ['en_proceso', 5]],
  },
  {
    n: 3, titulo: 'Luminarias fundidas en el pasillo',
    descripcion: 'Tres luminarias del pasillo principal están fundidas y la zona queda casi a oscuras por la tarde.',
    ubicacion: 'Edificio B - Pasillo planta baja', categoria: 'electricidad', prioridad: 'media',
    reportante: 2, tecnico: 1, creada: '2026-11-17T11:00:00Z',
    flujo: [['asignada', 3]],
  },
  {
    n: 4, titulo: 'Silla rota en aula de clases',
    descripcion: 'Una silla del fondo del aula tiene la pata suelta y no es seguro sentarse en ella.',
    ubicacion: 'Edificio C - Aula 105', categoria: 'mobiliario', prioridad: 'baja',
    reportante: 3, tecnico: null, creada: '2026-11-24T16:45:00Z',
    flujo: [],
  },
  {
    n: 5, titulo: 'Gotera en el techo del laboratorio',
    descripcion: 'Cae agua del techo sobre las mesas de trabajo cuando llueve. Hay riesgo para los equipos.',
    ubicacion: 'Edificio D - Laboratorio de química', categoria: 'infraestructura', prioridad: 'alta',
    reportante: 0, tecnico: 4, creada: '2026-11-26T08:20:00Z',
    flujo: [['asignada', 2], ['en_proceso', 20]],
  },
  {
    n: 6, titulo: 'Toma de corriente con chispas',
    descripcion: 'El tomacorriente junto a la pizarra suelta chispas al conectar equipos. Se dejó señalizado.',
    ubicacion: 'Edificio A - Aula 108', categoria: 'electricidad', prioridad: 'alta',
    reportante: 1, tecnico: 1, creada: '2026-11-05T10:05:00Z',
    flujo: [['asignada', 1], ['en_proceso', 4], ['resuelta', 9]],
  },
  {
    n: 7, titulo: 'Pantalla interactiva sin señal HDMI',
    descripcion: 'La pantalla interactiva no detecta la señal HDMI del computador del docente.',
    ubicacion: 'Edificio B - Aula 301', categoria: 'equipos_audiovisuales', prioridad: 'media',
    reportante: 2, tecnico: 3, creada: '2026-11-12T13:40:00Z',
    flujo: [['asignada', 4], ['en_proceso', 24], ['resuelta', 27]],
  },
  {
    n: 8, titulo: 'Sin internet en laboratorio de cómputo',
    descripcion: 'Ninguno de los 25 equipos del laboratorio tiene acceso a internet desde esta mañana.',
    ubicacion: 'Edificio E - Laboratorio de cómputo 2', categoria: 'redes_internet', prioridad: 'alta',
    reportante: 3, tecnico: 6, creada: '2026-11-19T07:50:00Z',
    flujo: [['asignada', 1], ['en_proceso', 3], ['resuelta', 8]],
  },
  {
    n: 9, titulo: 'Puerta del aula no cierra bien',
    descripcion: 'La puerta del aula queda entreabierta porque la cerradura y las bisagras están desalineadas.',
    ubicacion: 'Edificio C - Aula 210', categoria: 'infraestructura', prioridad: 'media',
    reportante: 0, tecnico: 4, creada: '2026-12-01T15:10:00Z',
    flujo: [['asignada', 6]],
  },
  {
    n: 10, titulo: 'Mesas inestables en la cafetería',
    descripcion: 'Varias mesas de la cafetería cojean y se mueven al apoyarse en ellas.',
    ubicacion: 'Cafetería universitaria', categoria: 'mobiliario', prioridad: 'baja',
    reportante: 1, tecnico: 5, creada: '2026-11-08T12:00:00Z',
    flujo: [['asignada', 8], ['en_proceso', 30], ['resuelta', 72]],
  },
  {
    n: 11, titulo: 'Aire acondicionado ruidoso en sala de profesores',
    descripcion: 'El aire acondicionado hace un zumbido fuerte y constante que dificulta trabajar en la sala.',
    ubicacion: 'Edificio A - Sala de profesores', categoria: 'otros', prioridad: 'media',
    reportante: 2, tecnico: null, creada: '2026-12-04T09:30:00Z',
    flujo: [],
  },
  {
    n: 12, titulo: 'Falta señalización de salidas de emergencia',
    descripcion: 'En el segundo piso no hay carteles visibles que indiquen las salidas de emergencia.',
    ubicacion: 'Edificio D - Piso 2', categoria: 'otros', prioridad: 'baja',
    reportante: 3, tecnico: 7, creada: '2026-12-02T10:25:00Z',
    flujo: [['asignada', 5], ['en_proceso', 29]],
  },
];

// -----------------------------------------------------------------------------
// Inserciones
// -----------------------------------------------------------------------------
async function asegurarUsuario(client, { nombre, email, rol, password }, rounds) {
  const existente = await client.query('SELECT id FROM usuarios WHERE email = $1', [email]);
  if (existente.rowCount > 0) return { id: existente.rows[0].id, creado: false };

  const hash = await bcrypt.hash(password, rounds);
  const insertado = await client.query(
    `INSERT INTO usuarios (nombre, email, password_hash, rol)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [nombre, email, hash, rol]
  );
  if (insertado.rowCount > 0) return { id: insertado.rows[0].id, creado: true };

  // Otro proceso lo creó entre la consulta y el insert
  const reintento = await client.query('SELECT id FROM usuarios WHERE email = $1', [email]);
  return { id: reintento.rows[0].id, creado: false };
}

async function sembrar(client, config) {
  const resumen = { usuarios: 0, tecnicos: 0, incidencias: 0, historial: 0 };

  // 1. Usuarios
  const admin = await asegurarUsuario(
    client,
    { ...config.admin, rol: 'admin' },
    config.rounds
  );
  if (admin.creado) resumen.usuarios++;

  const reportanteIds = [];
  for (const r of REPORTANTES) {
    const u = await asegurarUsuario(
      client,
      { ...r, rol: 'reportante', password: config.passwordReportantes },
      config.rounds
    );
    reportanteIds.push(u.id);
    if (u.creado) resumen.usuarios++;
  }

  // 2. Técnicos
  for (const t of TECNICOS) {
    const res = await client.query(
      `INSERT INTO tecnicos (id, nombre, especialidad, disponible)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO NOTHING`,
      [tecnicoId(t.n), t.nombre, t.especialidad, t.disponible]
    );
    resumen.tecnicos += res.rowCount;
  }

  // 3. Incidencias + historial
  for (const inc of INCIDENCIAS) {
    const reportanteId = reportanteIds[inc.reportante];

    const pasos = [
      { anterior: null, nuevo: 'reportada', cuando: inc.creada, usuarioId: reportanteId },
    ];
    let previo = 'reportada';
    for (const [estado, horas] of inc.flujo) {
      pasos.push({
        anterior: previo,
        nuevo: estado,
        cuando: sumarHoras(inc.creada, horas),
        usuarioId: admin.id,
      });
      previo = estado;
    }

    const ultimo = pasos[pasos.length - 1];
    const fechaResolucion = ultimo.nuevo === 'resuelta' ? ultimo.cuando : null;

    const resInc = await client.query(
      `INSERT INTO incidencias
         (id, titulo, descripcion, ubicacion, categoria, prioridad, estado,
          reportante_id, tecnico_id, fecha_creacion, fecha_actualizacion, fecha_resolucion)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       ON CONFLICT (id) DO NOTHING`,
      [
        incidenciaId(inc.n), inc.titulo, inc.descripcion, inc.ubicacion,
        inc.categoria, inc.prioridad, ultimo.nuevo,
        reportanteId, inc.tecnico ? tecnicoId(inc.tecnico) : null,
        inc.creada, ultimo.cuando, fechaResolucion,
      ]
    );
    resumen.incidencias += resInc.rowCount;

    for (let i = 0; i < pasos.length; i++) {
      const p = pasos[i];
      const resH = await client.query(
        `INSERT INTO historial_estados
           (id, incidencia_id, estado_anterior, estado_nuevo, usuario_id, fecha_cambio)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO NOTHING`,
        [historialId(inc.n, i + 1), incidenciaId(inc.n), p.anterior, p.nuevo, p.usuarioId, p.cuando]
      );
      resumen.historial += resH.rowCount;
    }
  }

  return resumen;
}

// -----------------------------------------------------------------------------
// Principal
// -----------------------------------------------------------------------------
async function main() {
  const args = process.argv.slice(2);

  if (process.env.NODE_ENV === 'production' && !args.includes('--force')) {
    throw new Error('NODE_ENV=production: el seed inserta datos de prueba. Usa --force si es intencional.');
  }

  const config = cargarConfig();
  const client = new Client({ connectionString: config.databaseUrl, ssl: config.ssl });
  await client.connect();

  try {
    if (args.includes('--schema')) {
      const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
      await client.query(sql);
      console.log('✔ Esquema aplicado (schema.sql)');
    }

    await client.query('BEGIN');
    const resumen = await sembrar(client, config);
    await client.query('COMMIT');

    console.log('✔ Seed completado. Registros nuevos insertados en esta ejecución:');
    console.log(`  usuarios: ${resumen.usuarios} | tecnicos: ${resumen.tecnicos} | ` +
                `incidencias: ${resumen.incidencias} | historial: ${resumen.historial}`);
    if (Object.values(resumen).every((v) => v === 0)) {
      console.log('  (todo existía ya: no se duplicó nada)');
    }

    const totales = await client.query(`
      SELECT (SELECT count(*) FROM usuarios)          AS usuarios,
             (SELECT count(*) FROM tecnicos)          AS tecnicos,
             (SELECT count(*) FROM incidencias)       AS incidencias,
             (SELECT count(*) FROM historial_estados) AS historial`);
    console.log('  Totales en base de datos:', totales.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error('✖ Error en el seed:', err.message);
  process.exit(1);
});

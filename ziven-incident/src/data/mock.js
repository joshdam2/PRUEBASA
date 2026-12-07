import { daysAgo } from '../utils/dates';

export const CATEGORIES = [
  'Infraestructura',
  'Equipos',
  'Red e Internet',
  'Limpieza',
  'Seguridad',
  'Mobiliario',
];

export const PRIORITIES = ['Baja', 'Media', 'Alta'];

export const STATUSES = ['Reportada', 'Asignada', 'En proceso', 'Resuelta'];

/* Los técnicos son solo registros de información: no tienen cuenta ni login. */
export const TECHNICIANS = [
  { id: 't1', nombre: 'Carlos Mendoza', especialidad: 'Redes' },
  { id: 't2', nombre: 'Lucía Fernández', especialidad: 'Infraestructura' },
  { id: 't3', nombre: 'Andrés Quispe', especialidad: 'Equipos' },
  { id: 't4', nombre: 'Rosa Choque', especialidad: 'Mobiliario y limpieza' },
];

const REPORTER = 'estudiante@ziven.edu';

export const INITIAL_INCIDENTS = [
  {
    id: 'INC-006',
    titulo: 'Proyector sin señal en el aula 204',
    descripcion: 'El proyector enciende pero no detecta la entrada HDMI. Se probó con dos laptops distintas.',
    ubicacion: 'Bloque B · Aula 204',
    categoria: 'Equipos',
    prioridad: 'Media',
    estado: 'Reportada',
    tecnicoId: null,
    reportante: REPORTER,
    fecha: daysAgo(0),
  },
  {
    id: 'INC-005',
    titulo: 'Wi-Fi intermitente en la biblioteca',
    descripcion: 'La red se cae cada pocos minutos en el segundo piso, sobre todo cerca de la sala de lectura.',
    ubicacion: 'Biblioteca central · Piso 2',
    categoria: 'Red e Internet',
    prioridad: 'Alta',
    estado: 'Asignada',
    tecnicoId: 't1',
    reportante: REPORTER,
    fecha: daysAgo(1),
  },
  {
    id: 'INC-004',
    titulo: 'Gotera en el pasillo del laboratorio',
    descripcion: 'Se acumula agua en el piso cuando llueve; hay riesgo de resbalones.',
    ubicacion: 'Laboratorio de Química',
    categoria: 'Infraestructura',
    prioridad: 'Alta',
    estado: 'En proceso',
    tecnicoId: 't2',
    reportante: REPORTER,
    fecha: daysAgo(2),
  },
  {
    id: 'INC-003',
    titulo: 'Sillas rotas en el auditorio',
    descripcion: 'Tres sillas de la fila central tienen el respaldo suelto.',
    ubicacion: 'Auditorio principal',
    categoria: 'Mobiliario',
    prioridad: 'Baja',
    estado: 'Resuelta',
    tecnicoId: 't4',
    reportante: REPORTER,
    fecha: daysAgo(4),
  },
  {
    id: 'INC-002',
    titulo: 'Luz del estacionamiento apagada',
    descripcion: 'Dos luminarias del sector norte no encienden desde la semana pasada.',
    ubicacion: 'Estacionamiento norte',
    categoria: 'Seguridad',
    prioridad: 'Media',
    estado: 'Asignada',
    tecnicoId: 't2',
    reportante: 'docente@ziven.edu',
    fecha: daysAgo(5),
  },
  {
    id: 'INC-001',
    titulo: 'Computadoras lentas en el laboratorio 3',
    descripcion: 'Varias máquinas tardan más de cinco minutos en iniciar sesión.',
    ubicacion: 'Laboratorio de Cómputo 3',
    categoria: 'Equipos',
    prioridad: 'Media',
    estado: 'Resuelta',
    tecnicoId: 't3',
    reportante: 'docente@ziven.edu',
    fecha: daysAgo(6),
  },
];

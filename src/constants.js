// Ajusta estos valores a los que acepte tu backend.
export const CATEGORIAS = ['infraestructura', 'equipos', 'red', 'software', 'seguridad', 'otro'];
export const PRIORIDADES = ['baja', 'media', 'alta', 'critica'];
export const ESTADOS = ['pendiente', 'asignada', 'en_proceso', 'resuelta', 'cerrada'];
export const ESTADO_LABEL = { pendiente: 'Pendiente', asignada: 'Asignada', en_proceso: 'En proceso', resuelta: 'Resuelta', cerrada: 'Cerrada' };
// Flujo permitido (solo guía de UI: el backend es quien valida la transición).
export const SIGUIENTE_ESTADO = { pendiente: 'asignada', asignada: 'en_proceso', en_proceso: 'resuelta', resuelta: 'cerrada' };
export const ACCION_LABEL = { asignada: 'Marcar como asignada', en_proceso: 'Iniciar trabajo', resuelta: 'Marcar como resuelta', cerrada: 'Confirmar resolución' };
export const ROLES = { REPORTANTE: 'reportante', ADMIN: 'admin' };
export const HOME_POR_ROL = { reportante: '/panel', admin: '/admin' };
export const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ');

import { ESTADO_LABEL, cap } from '../constants.js';
export const StatusBadge = ({ estado }) => <span className={`badge estado-${estado}`}>{ESTADO_LABEL[estado] || cap(estado)}</span>;
export const PriorityBadge = ({ prioridad }) => <span className={`badge prio-${prioridad}`}>{cap(prioridad)}</span>;

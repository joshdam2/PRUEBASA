import StatusBadge from '../ui/StatusBadge';
import PriorityTag from '../ui/PriorityTag';
import { formatDate } from '../../utils/dates';

/** Fila compacta del listado general (admin). */
export default function IncidentRow({ incident, technician, selected, onSelect }) {
  return (
    <li>
      <button
        type="button"
        className={`row ${selected ? 'is-selected' : ''}`}
        aria-pressed={selected}
        onClick={() => onSelect(incident.id)}
      >
        <span className="row__title">{incident.titulo}</span>
        <StatusBadge status={incident.estado} />
        <span className="row__sub">
          <span>{incident.id}</span>
          <span>{incident.categoria}</span>
          <PriorityTag level={incident.prioridad} />
          <span>{formatDate(incident.fecha)}</span>
          <span>{technician ? technician.nombre : 'Sin técnico'}</span>
        </span>
      </button>
    </li>
  );
}

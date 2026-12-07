import StatusBadge from '../ui/StatusBadge';
import PriorityTag from '../ui/PriorityTag';
import StatusStepper from './StatusStepper';
import { formatDate } from '../../utils/dates';

function Meta({ label, children }) {
  return (
    <div>
      <span className="meta__label">{label}</span>
      <span className="meta__value">{children}</span>
    </div>
  );
}

/** Tarjeta de la vista del reportante. */
export default function IncidentCard({ incident, technician }) {
  const { id, titulo, ubicacion, categoria, prioridad, fecha, estado } = incident;

  return (
    <article className="card">
      <div className="card__top">
        <div>
          <p className="card__id">{id}</p>
          <h3 className="card__title">{titulo}</h3>
        </div>
        <StatusBadge status={estado} />
      </div>

      <div className="card__meta">
        <Meta label="Ubicación">{ubicacion}</Meta>
        <Meta label="Categoría">{categoria}</Meta>
        <Meta label="Prioridad">
          <PriorityTag level={prioridad} />
        </Meta>
        <Meta label="Fecha">{formatDate(fecha)}</Meta>
        <Meta label="Técnico asignado">
          {technician ? technician.nombre : <span className="muted">Sin asignar</span>}
        </Meta>
      </div>

      <StatusStepper current={estado} />
    </article>
  );
}

import Field from '../ui/Field';
import StatusBadge from '../ui/StatusBadge';
import PriorityTag from '../ui/PriorityTag';
import StatusStepper from './StatusStepper';
import { TECHNICIANS } from '../../data/mock';
import { formatDate } from '../../utils/dates';

function Meta({ label, children }) {
  return (
    <div>
      <span className="meta__label">{label}</span>
      <span className="meta__value">{children}</span>
    </div>
  );
}

/**
 * Detalle de una incidencia + asignación de técnico + control de estado.
 * Regla: sin técnico asignado, la incidencia permanece "Reportada".
 */
export default function IncidentDetail({ incident, onAssign, onStatusChange }) {
  if (!incident) {
    return <div className="empty">Selecciona una incidencia para ver su detalle.</div>;
  }

  const technician = TECHNICIANS.find((t) => t.id === incident.tecnicoId);

  return (
    <aside className="detail" aria-label={`Detalle de ${incident.id}`}>
      <div>
        <div className="card__top">
          <p className="card__id">{incident.id}</p>
          <StatusBadge status={incident.estado} />
        </div>
        <h2 style={{ fontSize: '1.6rem', marginTop: '0.3rem' }}>{incident.titulo}</h2>
        <p className="detail__desc muted" style={{ marginTop: '0.7rem' }}>
          {incident.descripcion}
        </p>
      </div>

      <div className="card__meta">
        <Meta label="Ubicación">{incident.ubicacion}</Meta>
        <Meta label="Categoría">{incident.categoria}</Meta>
        <Meta label="Prioridad">
          <PriorityTag level={incident.prioridad} />
        </Meta>
        <Meta label="Fecha">{formatDate(incident.fecha)}</Meta>
        <Meta label="Reportada por">{incident.reportante}</Meta>
      </div>

      <div className="detail__section">
        <h3 style={{ fontSize: '1.05rem' }}>Técnico</h3>
        <Field
          as="select"
          label="Asignar técnico"
          value={incident.tecnicoId ?? ''}
          onChange={(e) => onAssign(incident.id, e.target.value || null)}
        >
          <option value="">Sin asignar</option>
          {TECHNICIANS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nombre} · {t.especialidad}
            </option>
          ))}
        </Field>
        {technician && (
          <p className="muted" style={{ fontSize: '0.82rem' }}>
            Registro informativo: {technician.especialidad}. Los técnicos no tienen cuenta en el sistema.
          </p>
        )}
      </div>

      <div className="detail__section">
        <h3 style={{ fontSize: '1.05rem' }}>Estado</h3>
        <StatusStepper
          current={incident.estado}
          locked={!incident.tecnicoId}
          onChange={(status) => onStatusChange(incident.id, status)}
        />
        {!incident.tecnicoId && (
          <p className="muted" style={{ fontSize: '0.8rem' }}>
            Asigna un técnico para avanzar el estado.
          </p>
        )}
      </div>
    </aside>
  );
}

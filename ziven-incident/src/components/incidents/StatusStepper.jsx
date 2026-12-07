import { STATUSES } from '../../data/mock';

/**
 * Línea de progreso de los cuatro estados.
 * - Sin `onChange`: solo lectura (tarjetas del reportante).
 * - Con `onChange`: controles para el admin. `lockedFrom` bloquea los estados
 *   posteriores a Reportada (p. ej. mientras no haya técnico asignado).
 */
export default function StatusStepper({ current, onChange, locked = false }) {
  const currentIdx = STATUSES.indexOf(current);
  const interactive = typeof onChange === 'function';

  return (
    <ol className={`stepper ${interactive ? 'stepper--interactive' : ''}`} aria-label="Progreso de la incidencia">
      {STATUSES.map((status, idx) => {
        const cls = [
          'stepper__step',
          idx < currentIdx && 'is-done',
          idx === currentIdx && 'is-current',
        ]
          .filter(Boolean)
          .join(' ');

        const content = (
          <>
            <span className="stepper__bar" />
            {status}
          </>
        );

        return (
          <li key={status} style={{ display: 'contents' }}>
            {interactive ? (
              <button
                type="button"
                className={cls}
                disabled={locked && idx > 0}
                aria-current={idx === currentIdx ? 'step' : undefined}
                onClick={() => onChange(status)}
              >
                {content}
              </button>
            ) : (
              <span className={cls} aria-current={idx === currentIdx ? 'step' : undefined}>
                {content}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

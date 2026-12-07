import Field from '../ui/Field';
import Button from '../ui/Button';
import { CATEGORIES, PRIORITIES, STATUSES } from '../../data/mock';

/** Filtros del administrador: categoría, prioridad y estado. */
export default function IncidentFilters({ filters, onChange, onReset }) {
  const set = (name) => (e) => onChange({ ...filters, [name]: e.target.value });
  const active = Object.values(filters).some(Boolean);

  return (
    <div className="filters" role="search">
      <Field as="select" label="Categoría" value={filters.categoria} onChange={set('categoria')}>
        <option value="">Todas</option>
        {CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </Field>
      <Field as="select" label="Prioridad" value={filters.prioridad} onChange={set('prioridad')}>
        <option value="">Todas</option>
        {PRIORITIES.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </Field>
      <Field as="select" label="Estado" value={filters.estado} onChange={set('estado')}>
        <option value="">Todos</option>
        {STATUSES.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </Field>
      {active && (
        <Button variant="ghost" onClick={onReset}>
          Limpiar
        </Button>
      )}
    </div>
  );
}

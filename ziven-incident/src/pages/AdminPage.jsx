import { useMemo, useState } from 'react';
import StatCard from '../components/ui/StatCard';
import IncidentFilters from '../components/incidents/IncidentFilters';
import IncidentRow from '../components/incidents/IncidentRow';
import IncidentDetail from '../components/incidents/IncidentDetail';
import { STATUSES, TECHNICIANS } from '../data/mock';

const NO_FILTERS = { categoria: '', prioridad: '', estado: '' };

export default function AdminPage({ incidents, onAssign, onStatusChange }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [selectedId, setSelectedId] = useState(incidents[0]?.id ?? null);

  const counts = useMemo(
    () => STATUSES.reduce((acc, s) => ({ ...acc, [s]: incidents.filter((i) => i.estado === s).length }), {}),
    [incidents]
  );

  const filtered = useMemo(
    () =>
      incidents.filter(
        (i) =>
          (!filters.categoria || i.categoria === filters.categoria) &&
          (!filters.prioridad || i.prioridad === filters.prioridad) &&
          (!filters.estado || i.estado === filters.estado)
      ),
    [incidents, filters]
  );

  const selected = incidents.find((i) => i.id === selectedId) ?? null;

  return (
    <main className="container admin">
      <header className="admin__head">
        <div>
          <p className="eyebrow">Panel de administración</p>
          <h1 className="admin__title" style={{ marginTop: '0.6rem' }}>
            Incidencias del campus
          </h1>
        </div>
      </header>

      <section className="stats" aria-label="Resumen">
        <StatCard label="Total" value={incidents.length} highlight />
        <StatCard label="Reportadas" value={counts['Reportada']} status="Reportada" />
        <StatCard label="Asignadas" value={counts['Asignada']} status="Asignada" />
        <StatCard label="En proceso" value={counts['En proceso']} status="En proceso" />
        <StatCard label="Resueltas" value={counts['Resuelta']} status="Resuelta" />
      </section>

      <div className="admin__grid">
        <section className="admin__list" aria-labelledby="listado">
          <div className="section-head">
            <h2 id="listado" style={{ fontSize: '1.6rem' }}>
              Listado general
            </h2>
            <span className="muted">{filtered.length} resultados</span>
          </div>

          <IncidentFilters filters={filters} onChange={setFilters} onReset={() => setFilters(NO_FILTERS)} />

          {filtered.length === 0 ? (
            <div className="empty">Ninguna incidencia coincide con los filtros.</div>
          ) : (
            <ul className="rows">
              {filtered.map((incident) => (
                <IncidentRow
                  key={incident.id}
                  incident={incident}
                  technician={TECHNICIANS.find((t) => t.id === incident.tecnicoId)}
                  selected={incident.id === selectedId}
                  onSelect={setSelectedId}
                />
              ))}
            </ul>
          )}
        </section>

        <div className="admin__detail">
          <IncidentDetail incident={selected} onAssign={onAssign} onStatusChange={onStatusChange} />
        </div>
      </div>
    </main>
  );
}

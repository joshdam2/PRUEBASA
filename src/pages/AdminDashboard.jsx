import { useState, useMemo } from 'react';
import { useFetch } from '../hooks/useFetch.js';
import { getIncidencias, getEstadisticas } from '../api/services.js';
import IncidentList from '../components/IncidentList.jsx';
import { Loading, ErrorBox } from '../components/Feedback.jsx';
import { ESTADOS, ESTADO_LABEL, PRIORIDADES, CATEGORIAS, cap } from '../constants.js';

const Select = ({ label, value, onChange, options, fmt = cap }) => (
  <label>{label}
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Todos</option>
      {options.map((o) => <option key={o} value={o}>{fmt(o)}</option>)}
    </select>
  </label>
);

export default function AdminDashboard() {
  const lista = useFetch(getIncidencias, []);
  const stats = useFetch(getEstadisticas, []);
  const [f, setF] = useState({ estado: '', prioridad: '', categoria: '' });

  const filtradas = useMemo(
    () => (lista.data || []).filter((i) => Object.entries(f).every(([k, v]) => !v || i[k] === v)),
    [lista.data, f]
  );

  return (
    <>
      <h1>Panel administrativo</h1>
      <section><h2>Estadísticas</h2>
        <ErrorBox message={stats.error} onRetry={stats.reload} />
        {stats.loading ? <Loading /> : stats.data && (
          // Se muestran los pares clave/valor numéricos que devuelva la API, sin suponer su estructura.
          <div className="stats">
            {Object.entries(stats.data).filter(([, v]) => ['number', 'string'].includes(typeof v)).map(([k, v]) => (
              <div className="card stat" key={k}><strong>{v}</strong><span>{cap(k)}</span></div>
            ))}
          </div>
        )}
      </section>
      <section><h2>Incidencias</h2>
        <div className="row filters">
          <Select label="Estado" value={f.estado} onChange={(v) => setF({ ...f, estado: v })} options={ESTADOS} fmt={(e) => ESTADO_LABEL[e]} />
          <Select label="Prioridad" value={f.prioridad} onChange={(v) => setF({ ...f, prioridad: v })} options={PRIORIDADES} />
          <Select label="Categoría" value={f.categoria} onChange={(v) => setF({ ...f, categoria: v })} options={CATEGORIAS} />
        </div>
        <ErrorBox message={lista.error} onRetry={lista.reload} />
        {lista.loading ? <Loading /> : !lista.error && <IncidentList incidencias={filtradas} showReporter />}
      </section>
    </>
  );
}

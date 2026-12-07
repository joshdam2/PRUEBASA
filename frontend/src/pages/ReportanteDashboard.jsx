import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { getMisIncidencias, crearIncidencia } from '../api/services.js';
import IncidentForm from '../components/IncidentForm.jsx';
import IncidentList from '../components/IncidentList.jsx';
import { Loading, ErrorBox } from '../components/Feedback.jsx';

const esHoy = (f) => f && new Date(f).toDateString() === new Date().toDateString();

export default function ReportanteDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(getMisIncidencias, []);
  // El contador diario se calcula con los datos recibidos (campo `createdAt` o `fecha_creacion`).
  const hoy = (data || []).filter((i) => esHoy(i.createdAt || i.fecha_creacion)).length;

  return (
    <>
      <h1>Hola, {user.nombre}</h1>
      <p className="muted">Incidencias reportadas hoy: <strong>{loading ? '…' : hoy}</strong></p>
      <section className="card"><h2>Nueva incidencia</h2>
        <IncidentForm onSubmit={async (d) => { await crearIncidencia(d); await reload(); }} />
      </section>
      <section><h2>Mis incidencias</h2>
        <ErrorBox message={error} onRetry={reload} />
        {loading ? <Loading /> : !error && <IncidentList incidencias={data} />}
      </section>
    </>
  );
}
